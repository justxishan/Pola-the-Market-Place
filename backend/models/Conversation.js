const mongoose = require('mongoose');

// Batch 6 — Customer Messaging.
// A thread between one customer and one farmer, optionally scoped to a
// product or order that started the conversation (e.g. "message the
// farmer about this listing" or "ask about my order"). `lastMessageAt` is
// denormalized onto the conversation (rather than always deriving it from
// the latest Message) so the farmer's conversation list
// (messageService.getFarmerConversations) can sort with a single indexed
// query instead of an aggregation/lookup per row.
//
// Creating a conversation is out of scope for this batch — this repo's
// farmer backend only ever reads/writes conversations that already exist
// (a customer-facing "start a conversation" endpoint is a Phase F/customer-
// portal concern, not part of the Farmer Portal Backend plan this batch
// belongs to).
const conversationSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true, index: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  lastMessageAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Farmer's conversation list is always "mine, most recently active first".
conversationSchema.index({ farmerId: 1, lastMessageAt: -1 });
conversationSchema.index({ customerId: 1, lastMessageAt: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
