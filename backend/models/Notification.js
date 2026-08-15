const mongoose = require('mongoose');

// Phase 1 / Step 7 (Notifications). Keyed on userId (not customerId) on
// purpose — this model is shared infrastructure Phases 2-4 will reuse for
// farmer/delivery/admin notifications, not a Customer-only sub-resource
// (see pola-phase1-customer-portal.md §7).
const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['order', 'promo', 'chat', 'system'], required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  relatedOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  isRead: { type: Boolean, default: false, index: true }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
