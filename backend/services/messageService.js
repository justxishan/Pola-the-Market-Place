const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Farmer = require('../models/Farmer');
const notificationService = require('./notificationService');

const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };

const getFarmerOrThrow = async (userId) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');
  return farmer;
};

// Scoped to { _id: conversationId, farmerId } — BOLA-safe, same pattern as
// every other "touch one of mine" lookup in this codebase (productService
// .updateProduct, reviewService.respondToReview, etc). Returns the
// conversation itself (with customer populated) since every caller below
// needs it for something further.
const getOwnedConversation = async (farmerId, conversationId) => {
  const conversation = await Conversation.findOne({ _id: conversationId, farmerId }).populate({
    path: 'customerId',
    populate: { path: 'userId', select: 'firstName lastName' }
  });
  if (!conversation) throw notFound('Conversation not found');
  return conversation;
};

// @route GET /api/farmers/conversations (Farmer)
// List, sorted by lastMessageAt (batch plan item 2) — most recently
// active thread first.
exports.getFarmerConversations = async (userId) => {
  const farmer = await getFarmerOrThrow(userId);

  return Conversation.find({ farmerId: farmer._id })
    .sort({ lastMessageAt: -1 })
    .populate({
      path: 'customerId',
      populate: { path: 'userId', select: 'firstName lastName' }
    })
    .populate('productId', 'productName');
};

// @route GET /api/farmers/conversations/:id/messages (Farmer, owner only)
// Paginated thread (batch plan item 3), oldest first — matches how a chat
// thread reads top-to-bottom. Same limit-capped pagination pattern as
// reviewService.getProductReviews / productService.listProducts.
exports.getConversationMessages = async (userId, conversationId, { page = 1, limit = 30 } = {}) => {
  const farmer = await getFarmerOrThrow(userId);
  await getOwnedConversation(farmer._id, conversationId);

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Number(limit) || 30);
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limitNum),
    Message.countDocuments({ conversationId })
  ]);

  return { items, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

// @route POST /api/farmers/conversations/:id/messages (Farmer, owner only)
// Sends a message, bumps lastMessageAt, and fires a best-effort
// notification to the customer (batch plan item 4) — same
// fire-and-forget/outside-any-transaction pattern as orderService's
// notifications, since a notification failure shouldn't fail the send.
exports.sendMessage = async (userId, conversationId, body) => {
  const farmer = await getFarmerOrThrow(userId);
  const conversation = await getOwnedConversation(farmer._id, conversationId);

  const message = await Message.create({
    conversationId: conversation._id,
    senderId: userId,
    senderRole: 'Farmer',
    body
  });

  conversation.lastMessageAt = message.createdAt;
  await conversation.save();

  const customerUserId = conversation.customerId?.userId?._id || conversation.customerId?.userId;
  if (customerUserId) {
    notificationService.createNotification(customerUserId, {
      type: 'chat',
      title: 'New message',
      message: body.length > 140 ? `${body.slice(0, 140)}…` : body
    }).catch((err) => console.error('Failed to create message notification:', err.message));
  }

  return message;
};

// @route PATCH /api/farmers/conversations/:id/read (Farmer, owner only)
// Marks the customer's messages in this conversation as read by the
// farmer — never the farmer's own messages (batch plan item 5).
exports.markConversationRead = async (userId, conversationId) => {
  const farmer = await getFarmerOrThrow(userId);
  await getOwnedConversation(farmer._id, conversationId);

  await Message.updateMany(
    { conversationId, senderRole: 'Customer', readAt: null },
    { readAt: new Date() }
  );

  return { updated: true };
};
