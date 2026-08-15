const mongoose = require('mongoose');

// Batch 3 / item 1. An append-only audit trail of every change to a
// product's quantityAvailable — written by productService.adjustStock
// (reason 'manual'/'spoilage') and by orderService's placeOrder/cancelOrder/
// rejectOrder (reason 'order'/'cancellation'). This is what
// InventorySyncLedger.jsx's audit table needs to stop being mock data
// (see getInventoryLogs in services/inventoryService.js).
const inventoryLogSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true, index: true },
  // Signed delta actually applied to quantityAvailable (positive = restock,
  // negative = deduction) — not the raw request payload, so an
  // absolute-set adjustment (adjustStock's `quantity` mode) still logs a
  // meaningful, directionally-correct number.
  change: { type: Number, required: true },
  reason: { type: String, enum: ['manual', 'order', 'cancellation', 'spoilage'], required: true },
  resultingQuantity: { type: Number, required: true, min: 0 }
}, { timestamps: true });

// Supports both the low-stock/audit listing (farmerId + recency) and
// per-product history lookups.
inventoryLogSchema.index({ farmerId: 1, createdAt: -1 });

module.exports = mongoose.model('InventoryLog', inventoryLogSchema);
