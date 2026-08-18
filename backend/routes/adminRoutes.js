const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const {
  rejectFarmerSchema, setUserStatusSchema, createAdminSchema,
  categorySchema, updateCategorySchema, removeProductSchema,
  resolveDisputeSchema,
  updateSettingSchema, broadcastNotificationSchema
} = require('../validators/adminValidator');

// Admin Portal Batch 5 — Farmer Verification.
// Mounted at /api/admin in server.js. Every route below is Admin-only —
// AdminLogin.jsx needs no route here of its own since it already calls the
// existing role-agnostic POST /api/auth/login.
router.get('/farmers/pending', protect, authorize('Admin'), ctrl.getPendingFarmers);
router.get('/farmers/:id', protect, authorize('Admin'), ctrl.getFarmerVerificationDetail);
router.patch('/farmers/:id/approve', protect, authorize('Admin'), ctrl.approveFarmer);
router.patch('/farmers/:id/reject', protect, authorize('Admin'), validateRequest(rejectFarmerSchema), ctrl.rejectFarmer);

// Admin Portal Batch 6 — User Management.
// POST /users comes before GET /users/:id in file order but Express
// matches by method+path, so ordering here doesn't matter — kept together
// for readability, list-then-detail-then-mutations like every other routes file.
router.get('/users', protect, authorize('Admin'), ctrl.listUsers);
router.get('/users/:id', protect, authorize('Admin'), ctrl.getUserDetail);
router.patch('/users/:id/status', protect, authorize('Admin'), validateRequest(setUserStatusSchema), ctrl.setUserStatus);
router.post('/users', protect, authorize('Admin'), validateRequest(createAdminSchema), ctrl.createAdmin);

// Admin Portal Batch 7 — Marketplace Management (Categories + Product Oversight).
// Category is otherwise read-only via the public GET /api/categories
// (categoryRoutes.js) — these are the admin-only write endpoints, plus an
// admin-only GET that also returns each category's live productCount.
router.get('/categories', protect, authorize('Admin'), ctrl.listCategories);
router.post('/categories', protect, authorize('Admin'), validateRequest(categorySchema), ctrl.createCategory);
router.put('/categories/:id', protect, authorize('Admin'), validateRequest(updateCategorySchema), ctrl.updateCategory);
router.delete('/categories/:id', protect, authorize('Admin'), ctrl.deleteCategory);

router.get('/products', protect, authorize('Admin'), ctrl.listAllProducts);
router.patch('/products/:id/remove', protect, authorize('Admin'), validateRequest(removeProductSchema), ctrl.removeProduct);
router.patch('/products/:id/restore', protect, authorize('Admin'), ctrl.restoreProduct);

// Admin Portal Batch 8 — Order Oversight (Disputes).
// /orders here is platform-wide monitoring (unscoped by customer/farmer) —
// separate from the customer-scoped GET /api/orders/mine and the farmer
// portal's own order pipeline. GET before GET /:id ordering doesn't matter
// to Express (matches by method+path), kept in list-then-detail-then-
// mutation order for readability like every other routes file here.
router.get('/orders', protect, authorize('Admin'), ctrl.listOrders);
router.get('/disputes', protect, authorize('Admin'), ctrl.listDisputes);
router.get('/disputes/:id', protect, authorize('Admin'), ctrl.getDisputeDetail);
router.patch('/disputes/:id/resolve', protect, authorize('Admin'), validateRequest(resolveDisputeSchema), ctrl.resolveDispute);

// Admin Portal Batch 9 (Part 1) — Platform Analytics.
// All GET, query-filtered (?from=&to=&limit=) — no validateRequest, same as
// Farmer Batch 7's /analytics/* routes on farmerRoutes.js. No :id segment
// on any of these, so no route-ordering hazard.
router.get('/analytics/overview', protect, authorize('Admin'), ctrl.getAnalyticsOverview);
router.get('/analytics/sales', protect, authorize('Admin'), ctrl.getAdminSalesAnalytics);
router.get('/analytics/users', protect, authorize('Admin'), ctrl.getAdminUserAnalytics);
router.get('/analytics/categories', protect, authorize('Admin'), ctrl.getAdminCategoryAnalytics);
router.get('/analytics/regions', protect, authorize('Admin'), ctrl.getAdminRegionAnalytics);
router.get('/analytics/top-farmers', protect, authorize('Admin'), ctrl.getAdminTopFarmers);
router.get('/analytics/top-products', protect, authorize('Admin'), ctrl.getAdminTopProducts);
router.get('/analytics/retention', protect, authorize('Admin'), ctrl.getAdminRetentionAnalytics);

// Admin Portal Batch 9 (Part 2) — System Administration.
// GET before PATCH ordering doesn't matter to Express here either (no :id
// segment on /settings — it's a flat store, see adminService.updateSetting).
router.get('/settings', protect, authorize('Admin'), ctrl.getSettings);
router.patch('/settings', protect, authorize('Admin'), validateRequest(updateSettingSchema), ctrl.updateSetting);
router.get('/audit-log', protect, authorize('Admin'), ctrl.getAuditLog);
router.post('/notifications/broadcast', protect, authorize('Admin'), validateRequest(broadcastNotificationSchema), ctrl.broadcastNotification);

module.exports = router;