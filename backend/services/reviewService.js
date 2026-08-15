const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Product = require('../models/Product');
const Review = require('../models/Review');

const badRequest = (msg) => { const e = new Error(msg); e.statusCode = 400; return e; };
const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };
const conflict = (msg) => { const e = new Error(msg); e.statusCode = 409; return e; };

const getCustomerOrThrow = async (userId) => {
  const customer = await Customer.findOne({ userId });
  if (!customer) throw notFound('Customer profile not found');
  return customer;
};

// Phase 1 / Step 6 (Reviews). Proof-of-purchase: the customer must have a
// Delivered order containing this product (parent roadmap decision — see
// pola-phase1-customer-portal.md §3, "Decision needed"). The unique index on
// Review (productId + customerId) is the DB-level backstop against a second
// review from the same customer; we catch the duplicate-key error below and
// surface it as 409 rather than a raw 500.
exports.createReview = async (userId, productId, { rating, comment }) => {
  const customer = await getCustomerOrThrow(userId);

  const deliveredOrders = await Order.find(
    { customerId: customer._id, orderStatus: 'Delivered' },
    '_id'
  );
  const deliveredOrderIds = deliveredOrders.map((o) => o._id);

  const purchasedItem = await OrderItem.findOne({
    orderId: { $in: deliveredOrderIds },
    productId
  });
  if (!purchasedItem) {
    throw badRequest('You can only review products from orders that have been delivered to you');
  }

  try {
    return await Review.create({
      productId,
      customerId: customer._id,
      orderId: purchasedItem.orderId,
      rating,
      comment
    });
  } catch (error) {
    if (error.code === 11000) throw conflict('You have already reviewed this product');
    throw error;
  }
};

// Public, paginated — reuses the same limit-capped pagination pattern as
// productService.listProducts. Shapes the populated Review doc into the
// { id, productId, customerName, rating, comment, createdAt, farmerResponse }
// shape ReviewList.jsx already expects from reviewsMockData.js.
exports.getProductReviews = async (productId, { page = 1, limit = 20 } = {}) => {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Number(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  const [docs, total] = await Promise.all([
    Review.find({ productId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate({
        path: 'customerId',
        populate: { path: 'userId', select: 'firstName lastName' }
      }),
    Review.countDocuments({ productId })
  ]);

  const items = docs.map((r) => ({
    id: r._id,
    productId: r.productId,
    customerName: [r.customerId?.userId?.firstName, r.customerId?.userId?.lastName]
      .filter(Boolean)
      .join(' ') || 'Pola Customer',
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt,
    // Batch 5 / item 3. null (not an empty object) when the farmer hasn't
    // responded yet, so the frontend can do a simple truthiness check.
    farmerResponse: r.farmerResponse?.comment
      ? { comment: r.farmerResponse.comment, respondedAt: r.farmerResponse.respondedAt }
      : null
  }));

  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

// ---------------------------------------------------------------------------
// Batch 5 — Review responses
// ---------------------------------------------------------------------------

// @route POST /api/products/:id/reviews/:reviewId/response (Farmer, owner only)
// Ownership is enforced the same BOLA-safe way as productService's
// farmer-owned endpoints: we look up the product scoped to
// { _id: productId, farmerId: farmer._id } rather than trusting the URL, so
// a farmer can neither respond to nor discover the existence of a review on
// another farmer's product. `reviewId` is additionally scoped to
// `productId` so a stray reviewId for a different product 404s instead of
// leaking a response onto the wrong review.
exports.respondToReview = async (userId, productId, reviewId, comment) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');

  const product = await Product.findOne({ _id: productId, farmerId: farmer._id });
  if (!product) throw notFound('Product not found or not yours');

  const review = await Review.findOne({ _id: reviewId, productId: product._id });
  if (!review) throw notFound('Review not found');

  // One response per review (batch plan item 2) — a farmer can't overwrite
  // an existing reply through this endpoint.
  if (review.farmerResponse?.comment) {
    throw conflict('You have already responded to this review');
  }

  review.farmerResponse = { comment, respondedAt: new Date() };
  await review.save();
  return review;
};
