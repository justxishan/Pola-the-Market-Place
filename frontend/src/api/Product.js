const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true, index: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  productName: { type: String, required: true, trim: true },
  description: { type: String },
  unitPrice: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true },
  organic: { type: Boolean, default: false },
  harvestDate: { type: Date },
  expiryDate: { type: Date },
  images: [{ type: String }],
  quantityAvailable: { type: Number, required: true, min: 0, default: 0 },
  status: { type: String, enum: ['Active', 'Inactive', 'OutOfStock'], default: 'Active', index: true },
  // Phase 1 / Step 6 (Reviews). Kept in sync by Review's post-save hook —
  // never written to directly outside of that recompute.
  averageRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
