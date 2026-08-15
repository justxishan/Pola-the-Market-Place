
const mongoose = require('mongoose');
const Product = require('./Product');

// Phase 1 / Step 6 (Reviews). Requires proof of purchase — orderId is the
// Delivered order this review is tied to (see reviewService.createReview) —
// and one review per customer per product, enforced at the DB level by the
// unique index below.
const reviewSchema = new mongoose.Schema({
  productId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
  orderId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  rating:     { type: Number, required: true, min: 1, max: 5 },
  comment:    { type: String, trim: true, maxlength: 1000 },
  // Batch 5 / item 1. The farmer's reply to this review — set once via
  // POST /api/products/:id/reviews/:reviewId/response (reviewService
  // .respondToReview). Embedded rather than a separate collection since
  // it's a 1:1, farmer-owned, low-write field that's always read alongside
  // the review itself (see getProductReviews).
  farmerResponse: {
    comment:     { type: String, trim: true, maxlength: 1000 },
    respondedAt: { type: Date }
  }
}, { timestamps: true });

reviewSchema.index({ productId: 1, customerId: 1 }, { unique: true }); // one review per customer per product

// Keeps Product.averageRating/reviewCount always in sync with the Review
// collection — simplest approach at this scale (see
// pola-phase1-customer-portal.md §3). Runs after every create; there's no
// edit/delete path yet, so this is the only place a recompute is needed.
async function recomputeProductRating(productId) {
  const [stats] = await mongoose.model('Review').aggregate([
    { $match: { productId } },
    { $group: { _id: '$productId', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  await Product.findByIdAndUpdate(productId, {
    averageRating: stats ? stats.avg : 0,
    reviewCount: stats ? stats.count : 0
  });
}

reviewSchema.post('save', function (doc) {
  // Fire-and-forget: a rating recompute failure shouldn't fail the review
  // write itself, just log so it can be investigated / re-run.
  recomputeProductRating(doc.productId).catch((err) => {
    console.error('Failed to recompute product rating:', err);
  });
});

module.exports = mongoose.model('Review', reviewSchema);
