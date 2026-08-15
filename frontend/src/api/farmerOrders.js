import API from './axios';

// Batch 0 (Frontend Wiring Plan) — backs Batch 1 (OrderPipeline.jsx).
// Mirrors backend Batch 2 (Farmer Order Lifecycle Management).
//
// Response shapes below follow the same convention already used in
// products.js (list endpoints return raw `data`; single-order mutation
// endpoints return `data.order`, matching cancelOrder's pattern). If the
// actual controllers wrap differently, adjust the `.order` unwrap in one
// place here rather than in every calling component.

export const getFarmerOrders = async (params = {}) => {
  const { data } = await API.get('/farmers/orders', { params });
  return data; // shape depends on orderController.getFarmerOrders — array or { items, total, page, pages }
};

export const getFarmerOrderById = async (id) => {
  const { data } = await API.get(`/farmers/orders/${id}`);
  return data.order || data;
};

export const confirmOrder = async (id) => {
  const { data } = await API.patch(`/farmers/orders/${id}/confirm`);
  return data.order;
};

// `reason` is required by the backend's orderValidator schema for reject.
export const rejectOrder = async (id, reason) => {
  const { data } = await API.patch(`/farmers/orders/${id}/reject`, { reason });
  return data.order;
};

export const prepareOrder = async (id) => {
  const { data } = await API.patch(`/farmers/orders/${id}/prepare`);
  return data.order;
};

export const dispatchOrder = async (id) => {
  const { data } = await API.patch(`/farmers/orders/${id}/dispatch`);
  return data.order;
};
