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
  // Batch 3 / item 4. Farmer-settable via createProduct/updateProduct
  // (productValidator.js), defaulted so every existing product gets a
  // sensible value without a migration. Read by
  // inventoryService.getLowStockProducts and by productService's
  // low-stock-crossing notification check in adjustStock.
  lowStockThreshold: { type: Number, default: 10, min: 0 },
  status: { type: String, enum: ['Active', 'Inactive', 'OutOfStock'], default: 'Active', index: true },
  // BUG FIX: these two fields were missing entirely. models/Review.js's
  // post('save') hook calls
  //   Product.findByIdAndUpdate(productId, { averageRating, reviewCount })
  // after every new review, but Mongoose schemas run in strict mode by
  // default — for both document writes AND update operations — which
  // silently strips any field an update tries to set that isn't declared
  // on the schema. With these fields undeclared, that update was a no-op:
  // reviews were being saved correctly, but Product.averageRating and
  // Product.reviewCount never actually persisted, so the frontend's
  // `rating: p.averageRating || 0` kept reading `undefined` and falling
  // back to 0 — the exact hardcoded-rating bug this feature was built to
  // fix, just moved one layer down.
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0, min: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
