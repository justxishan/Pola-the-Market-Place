import API from './axios';

// Phase 1 / Step 7 (Notifications). Mounted at /api/notifications, not
// /api/customer — the backend model/routes are shared across all portals
// (customer and farmer both hit these same endpoints), which is why this
// lives in its own file instead of the customer- or farmer-specific ones.
export const fetchNotifications = async (params) => {
  const { data } = await API.get('/notifications', { params });
  return data; // { items, total, unreadCount, page, pages }
};

export const markNotificationRead = async (id) => {
  const { data } = await API.patch(`/notifications/${id}/read`);
  return data.notification;
};

export const markAllNotificationsRead = async () => {
  await API.patch('/notifications/read-all');
};
