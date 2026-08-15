const Customer = require('../models/Customer');
const Wishlist = require('../models/Wishlist');

const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };

const getCustomerOrThrow = async (userId) => {
  const customer = await Customer.findOne({ userId });
  if (!customer) throw notFound('Customer profile not found');
  return customer;
};

// Populated the same way productService.getProduct populates a single
// product, so the frontend can reuse the same normalizeProduct() util that
// already shapes useProducts.js's list — see
// frontend/src/utils/normalizeProduct.js.
exports.listWishlist = async (userId) => {
  const customer = await getCustomerOrThrow(userId);
  const entries = await Wishlist.find({ customerId: customer._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'productId',
      populate: [
        { path: 'categoryId', select: 'categoryName' },
        { path: 'farmerId', select: 'farmName', populate: { path: 'userId', select: 'firstName lastName' } }
      ]
    });

  // A wishlisted product may since have been deleted by its farmer — drop
  // those entries rather than surfacing a null product to the frontend.
  return entries.filter((e) => e.productId).map((e) => e.productId);
};

// Idempotent per the phase plan: adding an already-wishlisted product is a
// 200 no-op, not a 409, since WishlistButton.jsx just toggles.
exports.addToWishlist = async (userId, productId) => {
  const customer = await getCustomerOrThrow(userId);
  await Wishlist.findOneAndUpdate(
    { customerId: customer._id, productId },
    { customerId: customer._id, productId },
    { upsert: true, setDefaultsOnInsert: true }
  );
  return { added: true };
};

exports.removeFromWishlist = async (userId, productId) => {
  const customer = await getCustomerOrThrow(userId);
  await Wishlist.findOneAndDelete({ customerId: customer._id, productId });
  return { removed: true };
};
