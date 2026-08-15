const notificationService = require('../services/notificationService');

const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Server error', error: error.message });
};

// @route GET /api/notifications (any authenticated role)
// Query: ?unreadOnly=true&page=1&limit=20
exports.getNotifications = async (req, res) => {
  try {
    const result = await notificationService.listNotifications(req.user._id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/notifications/:id/read (owner only)
exports.markRead = async (req, res) => {
  try {
    const notification = await notificationService.markRead(req.user._id, req.params.id);
    res.json({ message: 'Marked as read', notification });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/notifications/read-all (any authenticated role)
exports.markAllRead = async (req, res) => {
  try {
    await notificationService.markAllRead(req.user._id);
    res.json({ message: 'All notifications marked as read' });
  } catch (error) { handleError(res, error); }
};
