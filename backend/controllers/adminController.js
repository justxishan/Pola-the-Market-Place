const adminService = require('../services/adminService');
const adminAnalyticsService = require('../services/adminAnalyticsService');
const handleError = require('../utils/handleError');

// ---------------------------------------------------------------------------
// Admin Portal Batch 5 — Farmer Verification
// ---------------------------------------------------------------------------

// @route GET /api/admin/farmers/pending (Admin)
exports.getPendingFarmers = async (req, res) => {
  try {
    const result = await adminService.getPendingFarmers(req.user._id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/farmers/:id (Admin)
exports.getFarmerVerificationDetail = async (req, res) => {
  try {
    const farmer = await adminService.getFarmerVerificationDetail(req.user._id, req.params.id);
    res.json(farmer);
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/admin/farmers/:id/approve (Admin)
exports.approveFarmer = async (req, res) => {
  try {
    const farmer = await adminService.approveFarmer(req.user._id, req.params.id);
    res.json({ message: 'Farmer approved', farmer });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/admin/farmers/:id/reject (Admin)
exports.rejectFarmer = async (req, res) => {
  try {
    const farmer = await adminService.rejectFarmer(req.user._id, req.params.id, req.body.reason);
    res.json({ message: 'Farmer rejected', farmer });
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Admin Portal Batch 6 — User Management
// ---------------------------------------------------------------------------

// @route GET /api/admin/users (Admin)
exports.listUsers = async (req, res) => {
  try {
    const result = await adminService.listUsers(req.user._id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/users/:id (Admin)
exports.getUserDetail = async (req, res) => {
  try {
    const user = await adminService.getUserDetail(req.user._id, req.params.id);
    res.json(user);
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/admin/users/:id/status (Admin)
exports.setUserStatus = async (req, res) => {
  try {
    const user = await adminService.setUserStatus(req.user._id, req.params.id, req.body.status);
    res.json({ message: `User status updated to ${req.body.status}`, user });
  } catch (error) { handleError(res, error); }
};

// @route POST /api/admin/users (Admin)
exports.createAdmin = async (req, res) => {
  try {
    const result = await adminService.createAdmin(req.user._id, req.body);
    res.status(201).json({ message: 'Admin created', ...result });
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Admin Portal Batch 7 — Marketplace Management (Categories + Product Oversight)
// ---------------------------------------------------------------------------

// @route GET /api/admin/categories (Admin)
exports.listCategories = async (req, res) => {
  try {
    const categories = await adminService.listCategories(req.user._id);
    res.json(categories);
  } catch (error) { handleError(res, error); }
};

// @route POST /api/admin/categories (Admin)
exports.createCategory = async (req, res) => {
  try {
    const category = await adminService.createCategory(req.user._id, req.body);
    res.status(201).json({ message: 'Category created', category });
  } catch (error) { handleError(res, error); }
};

// @route PUT /api/admin/categories/:id (Admin)
exports.updateCategory = async (req, res) => {
  try {
    const category = await adminService.updateCategory(req.user._id, req.params.id, req.body);
    res.json({ message: 'Category updated', category });
  } catch (error) { handleError(res, error); }
};

// @route DELETE /api/admin/categories/:id (Admin)
exports.deleteCategory = async (req, res) => {
  try {
    await adminService.deleteCategory(req.user._id, req.params.id);
    res.json({ message: 'Category deleted' });
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/products (Admin)
exports.listAllProducts = async (req, res) => {
  try {
    const result = await adminService.listAllProducts(req.user._id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/admin/products/:id/remove (Admin)
exports.removeProduct = async (req, res) => {
  try {
    const product = await adminService.removeProduct(req.user._id, req.params.id, req.body.reason);
    res.json({ message: 'Product removed', product });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/admin/products/:id/restore (Admin)
exports.restoreProduct = async (req, res) => {
  try {
    const product = await adminService.restoreProduct(req.user._id, req.params.id);
    res.json({ message: 'Product restored', product });
  } catch (error) { handleError(res, error); }
};
// ---------------------------------------------------------------------------
// Admin Portal Batch 8 — Order Oversight (Disputes)
// ---------------------------------------------------------------------------

// @route GET /api/admin/orders (Admin)
exports.listOrders = async (req, res) => {
  try {
    const result = await adminService.listOrders(req.user._id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/disputes (Admin)
exports.listDisputes = async (req, res) => {
  try {
    const result = await adminService.listDisputes(req.user._id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/disputes/:id (Admin)
exports.getDisputeDetail = async (req, res) => {
  try {
    const dispute = await adminService.getDisputeDetail(req.user._id, req.params.id);
    res.json(dispute);
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/admin/disputes/:id/resolve (Admin)
exports.resolveDispute = async (req, res) => {
  try {
    const dispute = await adminService.resolveDispute(req.user._id, req.params.id, req.body);
    res.json({ message: 'Dispute resolved', dispute });
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Admin Portal Batch 9 (Part 1) — Platform Analytics
// All GET, query-param filtered (?from=&to=&limit=), same as Farmer Batch 7's
// analyticsCtrl — no validateRequest needed, req.query passes straight
// through to adminAnalyticsService.
// ---------------------------------------------------------------------------

// @route GET /api/admin/analytics/overview (Admin)
exports.getAnalyticsOverview = async (req, res) => {
  try {
    const result = await adminAnalyticsService.getOverview();
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/analytics/sales (Admin)
// Query: ?from=&to= (ISO date strings, both optional)
exports.getAdminSalesAnalytics = async (req, res) => {
  try {
    const result = await adminAnalyticsService.getRevenueTrend(req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/analytics/users (Admin)
// Query: ?from=&to=
exports.getAdminUserAnalytics = async (req, res) => {
  try {
    const result = await adminAnalyticsService.getUserGrowthTrend(req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/analytics/categories (Admin)
// Query: ?from=&to=
exports.getAdminCategoryAnalytics = async (req, res) => {
  try {
    const result = await adminAnalyticsService.getCategoryBreakdown(req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/analytics/regions (Admin)
// Query: ?from=&to=
exports.getAdminRegionAnalytics = async (req, res) => {
  try {
    const result = await adminAnalyticsService.getRegionBreakdown(req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/analytics/top-farmers (Admin)
// Query: ?from=&to=&limit=
exports.getAdminTopFarmers = async (req, res) => {
  try {
    const result = await adminAnalyticsService.getTopFarmers(req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/analytics/top-products (Admin)
// Query: ?from=&to=&limit=
exports.getAdminTopProducts = async (req, res) => {
  try {
    const result = await adminAnalyticsService.getTopProducts(req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/analytics/retention (Admin)
exports.getAdminRetentionAnalytics = async (req, res) => {
  try {
    const result = await adminAnalyticsService.getRetentionCohorts();
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Admin Portal Batch 9 (Part 2) — System Administration
// (Settings, Audit Log, Broadcast Notifications)
// ---------------------------------------------------------------------------

// @route GET /api/admin/settings (Admin)
exports.getSettings = async (req, res) => {
  try {
    const settings = await adminService.getSettings(req.user._id);
    res.json(settings);
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/admin/settings (Admin)
exports.updateSetting = async (req, res) => {
  try {
    const setting = await adminService.updateSetting(req.user._id, req.body);
    res.json({ message: 'Setting updated', setting });
  } catch (error) { handleError(res, error); }
};

// @route GET /api/admin/audit-log (Admin)
exports.getAuditLog = async (req, res) => {
  try {
    const result = await adminService.getAuditLog(req.user._id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route POST /api/admin/notifications/broadcast (Admin)
exports.broadcastNotification = async (req, res) => {
  try {
    const result = await adminService.broadcastNotification(req.user._id, req.body);
    res.status(201).json({ message: 'Notification broadcast', ...result });
  } catch (error) { handleError(res, error); }
};