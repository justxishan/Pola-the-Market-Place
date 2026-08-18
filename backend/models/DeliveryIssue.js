const mongoose = require('mongoose');

// Delivery Portal Batch 2 — In-Transit Execution (Pickup -> Delivered, Issues).
// The ER model has no dedicated Issue entity before this batch — Dispute
// only links Customer/Farmer/Order, not DeliveryPartner, so it doesn't fit
// (see the comment above the now-retired `issueReports` mock in
// frontend/src/data/deliveryMockData.js).
//
// `type` is a plain String rather than a hard enum: it mirrors the
// frontend's `issueTypes` list (deliveryMockData.js) exactly, and keeping
// it free-form means the two stay in sync without a backend deploy every
// time a new issue category is added on the frontend.
const deliveryIssueSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  deliveryPartnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'DeliveryPartner', required: true, index: true },
  type: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['Open', 'Resolved'], default: 'Open' }
}, { timestamps: true });

// Supports "this partner's issue history" (getIssueHistory, a later batch)
// ordered by recency — same shape as InventoryLog's farmerId+createdAt index.
deliveryIssueSchema.index({ deliveryPartnerId: 1, createdAt: -1 });

module.exports = mongoose.model('DeliveryIssue', deliveryIssueSchema);
