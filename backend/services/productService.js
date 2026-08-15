const Product = require('../models/Product');
const Farmer = require('../models/Farmer');
const OrderItem = require('../models/OrderItem');
const InventoryLog = require('../models/InventoryLog');
const notificationService = require('./notificationService');
const { deleteUploadedFile } = require('../middlewares/upload');

const badRequest = (msg) => { const e = new Error(msg); e.statusCode = 400; return e; };
const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };

// BUG FIX: escapes regex special characters so a client-supplied search
// string can never be interpreted as regex syntax. Without this,
// `productName: { $regex: search, ... }` took the raw query string
// straight into MongoDB's regex engine — a crafted input (e.g. deeply
// nested groups like `(a+)+$`) can cause catastrophic backtracking (ReDoS),
// and unescaped metacharacters can also produce unexpected/incorrect matches.
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Batch 3 / item 7 (optional). Fires a best-effort low-stock alert to the
// farmer the moment a change pushes quantityAvailable AT OR BELOW
// lowStockThreshold. Gated on the crossing (previousQuantity was still
// above threshold) rather than "is currently low", so a farmer isn't
// re-notified on every subsequent order against a product that's already
// low — only the transition matters.
async function maybeNotifyLowStock(farmerUserId, product, previousQuantity) {
  if (previousQuantity > product.lowStockThreshold && product.quantityAvailable <= product.lowStockThreshold) {
    // BUG FIX: this used to fire notificationService.createNotification()
    // without awaiting it (just a bare .catch on the promise). Because the
    // enclosing function is itself only awaited for its own synchronous
    // body, callers like adjustStock's `await maybeNotifyLowStock(...)`
    // returned before the Notification document actually finished writing
    // to Mongo — a real race, not test flakiness (see
    // productService.inventory.test.js's low-stock crossing test).
    // Awaiting the write here, inside a try/catch, keeps this best-effort
    // (a failed notification still never fails the stock adjustment) while
    // guaranteeing the write has actually landed before this resolves —
    // same shape as orderService's notifyCustomer helper.
    try {
      await notificationService.createNotification(farmerUserId, {
        type: 'system',
        title: 'Low Stock Alert',
        message: `${product.productName} has dropped to ${product.quantityAvailable} ${product.unit}, at or below your threshold of ${product.lowStockThreshold}.`
      });
    } catch (err) {
      console.error('Failed to create low-stock notification:', err.message);
    }
  }
}
exports.maybeNotifyLowStock = maybeNotifyLowStock;

exports.createProduct = async (userId, data) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');
  return Product.create({ ...data, farmerId: farmer._id });
};

exports.listProducts = async ({ category, search, page = 1, limit = 20 }) => {
  const filter = { status: 'Active' };
  if (category) filter.categoryId = category;
  if (search) filter.productName = { $regex: escapeRegex(search), $options: 'i' };

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Number(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('categoryId', 'categoryName')
      .populate({
        path: 'farmerId',
        select: 'farmName',
        populate: { path: 'userId', select: 'firstName lastName' }
      })
      .skip(skip).limit(limitNum).sort({ createdAt: -1 }),
    Product.countDocuments(filter)
  ]);

  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

exports.getProduct = async (id) => {
  const product = await Product.findById(id).populate('categoryId').populate({
    path: 'farmerId',
    populate: { path: 'userId', select: 'firstName lastName' }
  });
  if (!product) throw notFound('Product not found');
  return product;
};

exports.updateProduct = async (userId, productId, data) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');

  const product = await Product.findOneAndUpdate(
    { _id: productId, farmerId: farmer._id },
    data,
    { new: true, runValidators: true }
  );
  if (!product) throw notFound('Product not found or not yours');
  return product;
};

exports.listMyProducts = async (userId) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');
  return Product.find({ farmerId: farmer._id }).populate('categoryId', 'categoryName').sort({ createdAt: -1 });
};

// Phase 2 / Step 2.2 (Product delete).
// Decision (roadmap §2.2): soft-delete if the product has ever been ordered
// (an OrderItem snapshots productName/unitPrice at order time, but still
// holds a live `productId` reference — deleting the Product document out
// from under it would make that reference dangle), hard-delete otherwise.
// Ownership is enforced the same BOLA-safe way as updateProduct: the query
// scopes to { _id: productId, farmerId: farmer._id } so a farmer can never
// delete (or discover the existence of) another farmer's product by
// guessing an id.
exports.deleteProduct = async (userId, productId) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');

  const product = await Product.findOne({ _id: productId, farmerId: farmer._id });
  if (!product) throw notFound('Product not found or not yours');

  const hasOrderHistory = await OrderItem.exists({ productId: product._id });

  if (hasOrderHistory) {
    product.status = 'Inactive';
    await product.save();
    return { hardDeleted: false, product };
  }

  await Product.deleteOne({ _id: product._id });
  return { hardDeleted: true, product: null };
};

// ---------------------------------------------------------------------------
// Batch 3 — Inventory management
// ---------------------------------------------------------------------------

// @route PATCH /api/farmers/products/:id/stock (Farmer, owner only)
// Two adjustment modes, matching item 2 of the batch plan:
//   - relative: { delta: <signed number> } — e.g. -50 to deduct 50 units
//   - absolute: { quantity: <number> } — sets quantityAvailable directly
// Exactly one of the two must be provided (enforced by
// productValidator.adjustStockSchema before this is ever called).
// Ownership scoped the same BOLA-safe way as updateProduct. Writes one
// InventoryLog entry per call, keyed on the ACTUAL applied change (so an
// absolute `quantity` that happens to equal the current stock still logs a
// change of 0 rather than being silently skipped — the entry itself is the
// audit record that the adjustment was requested).
exports.adjustStock = async (userId, productId, { delta, quantity, reason = 'manual' }) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');

  const product = await Product.findOne({ _id: productId, farmerId: farmer._id });
  if (!product) throw notFound('Product not found or not yours');

  const previousQuantity = product.quantityAvailable;
  const nextQuantity = typeof quantity === 'number' ? quantity : previousQuantity + delta;

  if (nextQuantity < 0) throw badRequest('Resulting stock cannot be negative');

  product.quantityAvailable = nextQuantity;
  await product.save();

  const log = await InventoryLog.create({
    productId: product._id,
    farmerId: farmer._id,
    change: nextQuantity - previousQuantity,
    reason,
    resultingQuantity: nextQuantity
  });

  await maybeNotifyLowStock(userId, product, previousQuantity);

  return { product, log };
};

// @route GET /api/farmers/inventory/low-stock (Farmer)
exports.getLowStockProducts = async (userId) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');

  return Product.find({
    farmerId: farmer._id,
    $expr: { $lte: ['$quantityAvailable', '$lowStockThreshold'] }
  }).sort({ quantityAvailable: 1 });
};

// @route GET /api/farmers/inventory/logs (Farmer)
// Paginated audit trail, filterable by product/date/reason — what
// InventorySyncLedger.jsx's audit table needs to stop being mock data.
exports.getInventoryLogs = async (userId, { productId, reason, from, to, page = 1, limit = 20 } = {}) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');

  const filter = { farmerId: farmer._id };
  if (productId) filter.productId = productId;
  if (reason) filter.reason = reason;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Number(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    InventoryLog.find(filter)
      .populate('productId', 'productName unit')
      .sort({ createdAt: -1 })
      .skip(skip).limit(limitNum),
    InventoryLog.countDocuments(filter)
  ]);

  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

// ---------------------------------------------------------------------------
// Batch 4 — Product image uploads
// ---------------------------------------------------------------------------

// @route POST /api/products/:id/images (Farmer, owner only)
// The controller has already saved the file to disk (via the multer
// middleware) and built its public URL by the time this runs — this just
// records that URL on the product, scoped the same BOLA-safe way as
// updateProduct/adjustStock so a farmer can't attach an image to (or even
// discover the existence of) another farmer's product.
exports.addProductImage = async (userId, productId, imageUrl) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');

  const product = await Product.findOneAndUpdate(
    { _id: productId, farmerId: farmer._id },
    { $push: { images: imageUrl } },
    { new: true, runValidators: true }
  );
  if (!product) throw notFound('Product not found or not yours');
  return product;
};

// @route DELETE /api/products/:id/images (Farmer, owner only)
// Removes the URL from the product's images array AND best-effort deletes
// the underlying file from disk (a no-op if the URL points somewhere
// outside our own /uploads/ tree, e.g. an external URL typed directly into
// createProduct).
exports.deleteProductImage = async (userId, productId, imageUrl) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');

  const product = await Product.findOneAndUpdate(
    { _id: productId, farmerId: farmer._id },
    { $pull: { images: imageUrl } },
    { new: true }
  );
  if (!product) throw notFound('Product not found or not yours');

  deleteUploadedFile(imageUrl);
  return product;
};

// @route PUT /api/products/:id/images/reorder (Farmer, owner only)
// Reordering must not silently drop or invent images — the submitted list
// has to be exactly the product's current image set, just reshuffled.
// Rejecting anything else (400) guards against a stale client payload
// wiping out images that were added by a concurrent upload, or a client
// bug smuggling an unrelated URL onto the product without going through
// the actual upload endpoint.
exports.reorderProductImages = async (userId, productId, images) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');

  const product = await Product.findOne({ _id: productId, farmerId: farmer._id });
  if (!product) throw notFound('Product not found or not yours');

  const current = [...product.images].sort();
  const submitted = [...images].sort();
  const isExactPermutation = current.length === submitted.length
    && current.every((url, i) => url === submitted[i]);

  if (!isExactPermutation) {
    throw badRequest('Submitted images must match the product\'s current image set exactly (reorder only, not add or remove)');
  }

  product.images = images;
  await product.save();
  return product;
};
