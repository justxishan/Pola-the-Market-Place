const mongoose = require('mongoose');

// Admin Portal Batch 9 (Part 2) — System Administration.
//
// Append-only audit trail of admin-mutating actions — same shape of idea
// as InventoryLog (Farmer Batch 3): a dedicated log collection written
// alongside the action it records, not derived after the fact. Every admin
// action retrofitted in adminService.js (approve/reject farmer, suspend/
// reactivate a user, create an admin, remove a product, resolve a dispute)
// writes one entry here, plus the two System Administration actions native
// to this batch (broadcastNotification, updateSetting).
//
// targetType/targetId are deliberately loose (a plain string + an
// unconstrained ObjectId, not a Mongoose discriminator/ref) — the target
// varies by action (Farmer, User, Admin, Product, Dispute, SystemSetting,
// or no single target at all for a broadcast) and this log only ever needs
// to display what happened, never to populate/join back to the target.
// `details` is a free-form object for whatever extra context a given
// action wants to keep (a rejection reason, a resolution + refund amount,
// a broadcast's audience/title/recipientCount, a setting's old/new value).
//
// NotificationHistoryTable.jsx (frontend) is deliberately NOT backed by a
// separate model — a broadcast's own AuditLog entry (action
// 'BROADCAST_NOTIFICATION') doubles as its notification-history record,
// the same "don't invent a second collection for what one already covers"
// reasoning Batch 8's Dispute.js ADR used for refunds.
const auditLogSchema = new mongoose.Schema({
  actorUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  action: { type: String, required: true, index: true },
  targetType: { type: String, default: null },
  targetId: { type: mongoose.Schema.Types.ObjectId, default: null },
  details: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

// Supports AuditLogTable's default (most-recent-first, unfiltered) read,
// and the action-filtered read NotificationHistoryTable's broadcast view uses.
auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
