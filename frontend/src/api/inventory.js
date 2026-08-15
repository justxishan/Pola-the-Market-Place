import API from './axios';

// Batch 3 — Inventory management. Farmer-only, mounted under /api/farmers/...
// (not /api/products/...) since farmerRoutes.js is already role-gated — see
// backend/routes/farmerRoutes.js.

// Two adjustment modes, matching the backend: pass EITHER { delta } (signed,
// relative — e.g. -50) OR { quantity } (absolute set), never both.
// Optional `reason` defaults to 'manual' server-side; 'spoilage' is the only
// other value a farmer is allowed to set directly ('order'/'cancellation'
// are written internally by orderService and rejected here by the schema).
export const adjustStock = async (productId, payload) => {
  const { data } = await API.patch(`/farmers/products/${productId}/stock`, payload);
  return data; // { message, product, log }
};

export const fetchLowStock = async () => {
  const { data } = await API.get('/farmers/inventory/low-stock');
  return data; // Product[] where quantityAvailable <= lowStockThreshold
};

export const fetchInventoryLogs = async (params = {}) => {
  const { data } = await API.get('/farmers/inventory/logs', { params });
  return data; // { items, total, page, pages }
};
