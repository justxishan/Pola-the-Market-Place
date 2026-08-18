const mongoose = require('mongoose');

// Admin Portal Batch 8 — Order Oversight (Disputes).
//
// ADR — thread shape: an embedded array on Dispute itself, not a reuse of
// the Conversation/Message pattern from Farmer Batch 6. Two reasons:
//   1. DisputeThreadView (frontend) is read-only display with no message
//      composer in the UI today — there's no "admin replies inline" flow
//      to wire up, so pulling in a full multi-participant threaded
//      messaging system would be built and never exercised.
//   2. Conversation's participant model doesn't support a third Admin
//      party without changes to that schema too.
// If/when an admin needs to actually reply inside a dispute thread, that's
// the moment to reconsider reusing Conversation/Message — noting the
// trade-off here so a later batch doesn't have to rediscover it.
//
// ADR — refunds: a refund is modeled as an OUTCOME of resolving a dispute
// (refundAmount > 0), not a separate Refund collection — simpler for an
// MVP. The frontend's RefundQueueTable/RefundDetailDrawer filter this same
// collection for resolved disputes where a refund was granted, rather than
// hitting a dedicated refunds endpoint.
//
// Dispute creation (a customer filing a dispute) is out of scope for this
// batch — same as SelfPickup's customer-side choice was left for later in
// the Delivery portal's schema ADR (see Order.js). This model and Batch 8's
// endpoints only cover an admin reviewing/resolving disputes that already
// exist; disputes are created directly (e.g. by a future customer-support
// endpoint, or seeded for testing) via `Dispute.create(...)`.
const disputeThreadEntrySchema = new mongoose.Schema({
  senderUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName: { type: String, required: true },
  role: { type: String, enum: ['Customer', 'Farmer', 'Admin'], required: true },
  message: { type: String, required: true },
  sentAt: { type: Date, default: Date.now }
}, { _id: false });

const disputeSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true, index: true },
  reason: { type: String, required: true },
  status: {
    type: String,
    enum: ['Open', 'UnderReview', 'Resolved', 'Rejected'],
    default: 'Open',
    index: true
  },
  resolution: { type: String, default: null },
  refundAmount: { type: Number, min: 0, default: 0 },
  thread: [disputeThreadEntrySchema]
}, { timestamps: true });

module.exports = mongoose.model('Dispute', disputeSchema);
