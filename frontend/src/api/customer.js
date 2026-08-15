import API from './axios';

// Phase 1 / Step 4 (Addresses).
export const fetchAddresses = async () => {
  const { data } = await API.get('/customer/addresses');
  return data;
};

export const createAddress = async (payload) => {
  const { data } = await API.post('/customer/addresses', payload);
  return data.address;
};

export const updateAddress = async (id, payload) => {
  const { data } = await API.put(`/customer/addresses/${id}`, payload);
  return data.address;
};

export const deleteAddress = async (id) => {
  await API.delete(`/customer/addresses/${id}`);
};

// Phase 1 / Step 5 (Wishlist).
export const fetchWishlist = async () => {
  const { data } = await API.get('/customer/wishlist');
  return data; // array of populated Product docs
};

export const addToWishlist = async (productId) => {
  await API.post(`/customer/wishlist/${productId}`);
};

export const removeFromWishlist = async (productId) => {
  await API.delete(`/customer/wishlist/${productId}`);
};

// Phase 1 / Step 7 (Notifications). Mounted at /api/notifications, not
// /api/customer — the backend model/routes are shared across all portals —
// but grouped here since this is the customer-facing API surface file.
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
