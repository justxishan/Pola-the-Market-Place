const Notification = require('../models/Notification');

const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };

// Internal producer, not HTTP-facing — called by other services (currently
// only orderService's placeOrder/cancelOrder) whenever something worth
// notifying a user about happens. Per parent roadmap §4.5, promo/chat/system
// notification producers arrive with their own owning features later; this
// phase only wires up 'order' type notifications.
exports.createNotification = async (userId, { type, title, message, relatedOrderId }) => {
  return Notification.create({ userId, type, title, message, relatedOrderId });
};

// Paginated same as reviewService.getProductReviews / productService.listProducts.
// unreadCount is computed independently of the paginated `items`/`total` pair
// so the bell's badge is always correct even when the caller only fetched a
// short recent-notifications page.
exports.listNotifications = async (userId, { unreadOnly, page = 1, limit = 20 } = {}) => {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Number(limit) || 20);
  const skip = (pageNum - 1) * limitNum;

  const filter = { userId };
  if (unreadOnly === 'true' || unreadOnly === true) filter.isRead = false;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId, isRead: false })
  ]);

  return { items, total, unreadCount, page: pageNum, pages: Math.ceil(total / limitNum) };
};

// Scoped to { _id: notificationId, userId } — BOLA-safe, same pattern as
// every other "touch one of mine" endpoint in this codebase.
exports.markRead = async (userId, notificationId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { isRead: true },
    { new: true }
  );
  if (!notification) throw notFound('Notification not found');
  return notification;
};

exports.markAllRead = async (userId) => {
  await Notification.updateMany({ userId, isRead: false }, { isRead: true });
  return { updated: true };
};
