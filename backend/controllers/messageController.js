const messageService = require('../services/messageService');

const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Server error', error: error.message });
};

// @route GET /api/farmers/conversations (Farmer)
exports.getFarmerConversations = async (req, res) => {
  try {
    const conversations = await messageService.getFarmerConversations(req.user._id);
    res.json(conversations);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/farmers/conversations/:id/messages (Farmer, owner only)
exports.getConversationMessages = async (req, res) => {
  try {
    const result = await messageService.getConversationMessages(req.user._id, req.params.id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route POST /api/farmers/conversations/:id/messages (Farmer, owner only)
exports.sendMessage = async (req, res) => {
  try {
    const message = await messageService.sendMessage(req.user._id, req.params.id, req.body.body);
    res.status(201).json({ message: 'Message sent', data: message });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/farmers/conversations/:id/read (Farmer, owner only)
exports.markConversationRead = async (req, res) => {
  try {
    await messageService.markConversationRead(req.user._id, req.params.id);
    res.json({ message: 'Conversation marked as read' });
  } catch (error) { handleError(res, error); }
};
