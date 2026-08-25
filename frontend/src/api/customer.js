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
  return data;
};

export const addToWishlist = async (productId) => {
  await API.post(`/customer/wishlist/${productId}`);
};

export const removeFromWishlist = async (productId) => {
  await API.delete(`/customer/wishlist/${productId}`);
};

// Auth Redesign Batch F6 — backs CUS-01..03 (personalization cards, cosmetic
// only, never blocks). Pairs with B4's PATCH /api/customer/me.
export const updatePreferences = async (payload) => {
  const { data } = await API.patch('/customer/me', payload);
  return data.customer;
};

// Auth Redesign Batch F6 — backs CUS-11. Preference field only, no
// card-capture — see 02-universal-design-system.md §19 and B4's
// PATCH /api/customer/me/payment-preference.
export const updatePaymentPreference = async (payload) => {
  const { data } = await API.patch('/customer/me/payment-preference', payload);
  return data.customer;
};
