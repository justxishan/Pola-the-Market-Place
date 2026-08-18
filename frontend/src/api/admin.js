import API from './axios';

// Admin Portal Batch 5 (Farmer Verification). Mirrors delivery.js's shape/
// conventions: list endpoints return the raw paginated `data`, mutation
// endpoints unwrap `.farmer`. Grows in later batches (users, marketplace,
// order oversight, analytics/system).

export const getPendingFarmers = async (params) => {
  const { data } = await API.get('/admin/farmers/pending', { params });
  return data; // { items, total, page, pages } — see adminService.getPendingFarmers
};

export const getFarmerVerificationDetail = async (id) => {
  const { data } = await API.get(`/admin/farmers/${id}`);
  return data;
};

export const approveFarmer = async (id) => {
  const { data } = await API.patch(`/admin/farmers/${id}/approve`);
  return data.farmer;
};

export const rejectFarmer = async (id, reason) => {
  const { data } = await API.patch(`/admin/farmers/${id}/reject`, { reason });
  return data.farmer;
};

// Admin Portal Batch 6 (User Management).

export const listUsers = async (params) => {
  const { data } = await API.get('/admin/users', { params });
  return data; // { items, total, page, pages } — see adminService.listUsers
};

export const getUserDetail = async (id) => {
  const { data } = await API.get(`/admin/users/${id}`);
  return data;
};

export const setUserStatus = async (id, status) => {
  const { data } = await API.patch(`/admin/users/${id}/status`, { status });
  return data.user;
};

export const createAdmin = async (adminData) => {
  const { data } = await API.post('/admin/users', adminData);
  return data; // { user, admin } — see adminService.createAdmin
};

// Admin Portal Batch 7 (Marketplace Management — Categories + Product Oversight).

export const listCategories = async () => {
  const { data } = await API.get('/admin/categories');
  return data; // array of categories, each with a computed productCount — see adminService.listCategories
};

export const createCategory = async (categoryData) => {
  const { data } = await API.post('/admin/categories', categoryData);
  return data.category;
};

export const updateCategory = async (id, categoryData) => {
  const { data } = await API.put(`/admin/categories/${id}`, categoryData);
  return data.category;
};

export const deleteCategory = async (id) => {
  await API.delete(`/admin/categories/${id}`);
};

export const listAllProducts = async (params) => {
  const { data } = await API.get('/admin/products', { params });
  return data; // { items, total, page, pages } — see adminService.listAllProducts
};

export const removeProduct = async (id, reason) => {
  const { data } = await API.patch(`/admin/products/${id}/remove`, { reason });
  return data.product;
};

export const restoreProduct = async (id) => {
  const { data } = await API.patch(`/admin/products/${id}/restore`);
  return data.product;
};

// Admin Portal Batch 8 (Order Oversight — Disputes).

export const listOrders = async (params) => {
  const { data } = await API.get('/admin/orders', { params });
  return data; // { items, total, page, pages } — items include a computed displayStatus, see adminService.listOrders
};

export const listDisputes = async (params) => {
  const { data } = await API.get('/admin/disputes', { params });
  return data; // { items, total, page, pages } — see adminService.listDisputes
};

export const getDisputeDetail = async (id) => {
  const { data } = await API.get(`/admin/disputes/${id}`);
  return data;
};

export const resolveDispute = async (id, resolutionData) => {
  const { data } = await API.patch(`/admin/disputes/${id}/resolve`, resolutionData);
  return data.dispute;
};

// Admin Portal Batch 9 Part 1 (Platform Analytics). All GET, query-filtered
// (?from=&to=&limit=) — mirrors farmers/analytics.js's shape, just platform-
// wide instead of per-farmer. Every endpoint returns its result array/object
// directly (no wrapper key), same as adminService.listCategories.

export const fetchAdminAnalyticsOverview = async () => {
  const { data } = await API.get('/admin/analytics/overview');
  return data; // { revenueThisMonth, momGrowthPct, totalCustomers, totalFarmers }
};

export const fetchAdminRevenueTrend = async (params) => {
  const { data } = await API.get('/admin/analytics/sales', { params });
  return data; // [{ month: 'YYYY-MM', revenue, orderCount }]
};

export const fetchAdminUserGrowth = async (params) => {
  const { data } = await API.get('/admin/analytics/users', { params });
  return data; // [{ month: 'YYYY-MM', customers, farmers }] — cumulative
};

export const fetchAdminCategoryBreakdown = async (params) => {
  const { data } = await API.get('/admin/analytics/categories', { params });
  return data; // [{ category, revenue }]
};

export const fetchAdminRegionBreakdown = async (params) => {
  const { data } = await API.get('/admin/analytics/regions', { params });
  return data; // [{ region, orders }]
};

export const fetchAdminTopFarmers = async (params) => {
  const { data } = await API.get('/admin/analytics/top-farmers', { params });
  return data; // [{ farmerId, name, farm, sales, orders, rating }]
};

export const fetchAdminTopProducts = async (params) => {
  const { data } = await API.get('/admin/analytics/top-products', { params });
  return data; // [{ productId, name, unitsSold, revenue }]
};

export const fetchAdminRetentionCohorts = async () => {
  const { data } = await API.get('/admin/analytics/retention');
  return data; // [{ cohort, cohortSize, month1, month2, month3 }]
};

// Admin Portal Batch 9 Part 2 (System Administration — Settings, Audit
// Log, Broadcast Notifications).

export const getSettings = async () => {
  const { data } = await API.get('/admin/settings');
  return data; // array of { _id, key, value, description } — see adminService.getSettings
};

export const updateSetting = async (key, value) => {
  const { data } = await API.patch('/admin/settings', { key, value });
  return data.setting;
};

export const getAuditLog = async (params) => {
  const { data } = await API.get('/admin/audit-log', { params });
  return data; // { items, total, page, pages } — items have actorUserId populated, see adminService.getAuditLog
};

export const broadcastNotification = async (broadcastData) => {
  const { data } = await API.post('/admin/notifications/broadcast', broadcastData);
  return data; // { message, audience, title, message, recipientCount }
};