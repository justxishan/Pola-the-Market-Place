const mongoose = require('mongoose');

// Phase 1 / Step 5 (Wishlist). Own collection (customerId + productId) rather
// than an array field on Customer, mirroring the Address pattern from Step 4 —
// independent documents are simpler to query/toggle than maintaining a
// growing array on the customer doc.
const wishlistSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
  productId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true }
}, { timestamps: true });

// One entry per customer per product — also makes "add" naturally
// idempotent at the DB layer (see wishlistService.addToWishlist).
wishlistSchema.index({ customerId: 1, productId: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
