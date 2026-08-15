import API from './axios';

export const fetchCategories = async () => {
  const { data } = await API.get('/categories');
  return data;
};

export const fetchProducts = async (params = {}) => {
  const { data } = await API.get('/products', { params });
  return data; // { items, total, page, pages }
};

export const fetchMyProducts = async () => {
  const { data } = await API.get('/products/mine');
  return data;
};

export const createProduct = async (payload) => {
  const { data } = await API.post('/products', payload);
  return data.product;
};

export const updateProduct = async (id, payload) => {
  const { data } = await API.put(`/products/${id}`, payload);
  return data.product;
};

// Phase 2 / Step 2.2: backend decides soft- vs hard-delete based on whether
// the product has order history. `hardDeleted` tells the caller whether the
// listing is gone entirely or just deactivated (so it can update local state
// accordingly instead of guessing).
export const deleteProduct = async (id) => {
  const { data } = await API.delete(`/products/${id}`);
  return data; // { message, hardDeleted, product }
};

export const placeOrder = async (payload) => {
  const { data } = await API.post('/orders', payload);
  return data.order;
};

export const fetchMyOrders = async () => {
  const { data } = await API.get('/orders/mine');
  return data;
};

// Phase 1 / Step 1: needed by OrderTracking so a customer's order status
// survives a refresh instead of only living in CartContext's session state.
export const fetchOrderById = async (id) => {
  const { data } = await API.get(`/orders/${id}`);
  return data;
};

// Phase 1 / Step 2: cancel one of the customer's own orders. `reason` is
// optional server-side but CancelOrderModal.jsx always sends one.
export const cancelOrder = async (id, reason) => {
  const { data } = await API.patch(`/orders/${id}/cancel`, { reason });
  return data.order;
};

// Phase 1 / Step 6 (Reviews): paginated public reviews for a product's page.
export const fetchProductReviews = async (productId, params = {}) => {
  const { data } = await API.get(`/products/${productId}/reviews`, { params });
  return data; // { items, total, page, pages }
};

// Phase 1 / Step 6: requires a delivered order containing this product —
// backend throws 400 if the customer isn't eligible yet, 409 if they've
// already reviewed it.
export const createReview = async (productId, payload) => {
  const { data } = await API.post(`/products/${productId}/reviews`, payload);
  return data.review;
};
