const productService = require('../services/productService');
const { PRODUCT_IMAGE_URL_PREFIX, deleteUploadedFile } = require('../middlewares/upload');

const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Server error', error: error.message });
};

// @route POST /api/products (Farmer)
exports.createProduct = async (req, res) => {
  try {
    const product = await productService.createProduct(req.user._id, req.body);
    res.status(201).json({ message: 'Product created', product });
  } catch (error) { handleError(res, error); }
};

// @route GET /api/products (Public)
exports.listProducts = async (req, res) => {
  try {
    const result = await productService.listProducts(req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/products/:id (Public)
exports.getProduct = async (req, res) => {
  try {
    const product = await productService.getProduct(req.params.id);
    res.json(product);
  } catch (error) { handleError(res, error); }
};

// @route PUT /api/products/:id (Farmer, owner only)
exports.updateProduct = async (req, res) => {
  try {
    const product = await productService.updateProduct(req.user._id, req.params.id, req.body);
    res.json({ message: 'Product updated', product });
  } catch (error) { handleError(res, error); }
};

// @route DELETE /api/products/:id (Farmer, owner only)
// Phase 2 / Step 2.2. `hardDeleted` tells the frontend whether the listing
// is gone entirely or just deactivated (has past order history) — it uses
// that to either drop the row or show it as Inactive instead of guessing.
exports.deleteProduct = async (req, res) => {
  try {
    const result = await productService.deleteProduct(req.user._id, req.params.id);
    res.json({
      message: result.hardDeleted
        ? 'Product deleted'
        : 'Product has past orders, so it was deactivated instead of deleted',
      hardDeleted: result.hardDeleted,
      product: result.product
    });
  } catch (error) { handleError(res, error); }
};

// @route GET /api/products/mine (Farmer)
exports.listMyProducts = async (req, res) => {
  try {
    const products = await productService.listMyProducts(req.user._id);
    res.json(products);
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Batch 3 — Inventory management
// ---------------------------------------------------------------------------

// @route PATCH /api/farmers/products/:id/stock (Farmer, owner only)
exports.adjustStock = async (req, res) => {
  try {
    const { product, log } = await productService.adjustStock(req.user._id, req.params.id, req.body);
    res.json({ message: 'Stock updated', product, log });
  } catch (error) { handleError(res, error); }
};

// @route GET /api/farmers/inventory/low-stock (Farmer)
exports.getLowStockProducts = async (req, res) => {
  try {
    const products = await productService.getLowStockProducts(req.user._id);
    res.json(products);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/farmers/inventory/logs (Farmer)
exports.getInventoryLogs = async (req, res) => {
  try {
    const result = await productService.getInventoryLogs(req.user._id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Batch 4 — Product image uploads
// ---------------------------------------------------------------------------

// @route POST /api/products/:id/images (Farmer, owner only)
// multer (uploadProductImage.single('image'), mounted in productRoutes.js)
// has already run by the time this fires — req.file is the saved-to-disk
// file. If the DB update fails after that (e.g. product not owned by this
// farmer), clean up the now-orphaned file instead of leaving it on disk.
exports.addProductImage = async (req, res) => {
  try {
    if (!req.file) throw Object.assign(new Error('No image file provided'), { statusCode: 400 });
    const imageUrl = `${PRODUCT_IMAGE_URL_PREFIX}/${req.file.filename}`;
    const product = await productService.addProductImage(req.user._id, req.params.id, imageUrl);
    res.status(201).json({ message: 'Image added', product });
  } catch (error) {
    if (req.file) deleteUploadedFile(`${PRODUCT_IMAGE_URL_PREFIX}/${req.file.filename}`);
    handleError(res, error);
  }
};

// @route DELETE /api/products/:id/images (Farmer, owner only)
// Body: { imageUrl }
exports.deleteProductImage = async (req, res) => {
  try {
    const product = await productService.deleteProductImage(req.user._id, req.params.id, req.body.imageUrl);
    res.json({ message: 'Image removed', product });
  } catch (error) { handleError(res, error); }
};

// @route PUT /api/products/:id/images/reorder (Farmer, owner only)
// Body: { images: [<url>, ...] } — must be a permutation of the product's
// current image set (enforced in productService.reorderProductImages).
exports.reorderProductImages = async (req, res) => {
  try {
    const product = await productService.reorderProductImages(req.user._id, req.params.id, req.body.images);
    res.json({ message: 'Images reordered', product });
  } catch (error) { handleError(res, error); }
};
