const mongoose = require('mongoose');

// Batch 6 — Customer Messaging.
// `senderId` is the sender's User id (not Customer/Farmer id) — matches
// how req.user._id is available directly off the auth middleware without
// an extra profile lookup, and keeps this model usable by both sides of
// the conversation with one shared shape. `senderRole` disambiguates which
// side sent it (needed for markConversationRead: a farmer only marks the
// *customer's* messages as read, never their own).
const messageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderRole: { type: String, enum: ['Customer', 'Farmer'], required: true },
  body: { type: String, required: true, trim: true, maxlength: 2000 },
  readAt: { type: Date }
}, { timestamps: true });

// Thread reads are always "this conversation, oldest first" (or paginated
// slices of it) — matches getConversationMessages' query shape.
messageSchema.index({ conversationId: 1, createdAt: 1 });

module.exports = mongoose.model('Message', messageSchema);
