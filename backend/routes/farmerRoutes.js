
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/farmerController');
const orderCtrl = require('../controllers/orderController');
const productCtrl = require('../controllers/productController');
const messageCtrl = require('../controllers/messageController');
const analyticsCtrl = require('../controllers/analyticsController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { uploadVerificationDocument } = require('../middlewares/upload');
const {
  farmerProfileSchema,
  deleteDocumentSchema,
  farmDetailsSchema,
  farmVerificationSchema,
  bankAccountSchema
} = require('../validators/profileValidator');
const { rejectOrderSchema } = require('../validators/orderValidator');
const { adjustStockSchema } = require('../validators/productValidator');
const { sendMessageSchema } = require('../validators/messageValidator');

router.get('/me', protect, authorize('Farmer'), ctrl.getMyProfile);
router.put('/me', protect, authorize('Farmer'), validateRequest(farmerProfileSchema), ctrl.completeProfile);

// Batch 5 — Verification status. Registered near '/me' since it's the same
// "about my own farmer profile" family of reads; no :id segment involved
// so ordering relative to the other routes below doesn't matter.
router.get('/verification-status', protect, authorize('Farmer'), ctrl.getVerificationStatus);

// Auth Redesign Batch B4 — section-based profile completion. Replaces the
// single atomic PUT '/me' above with independently-saveable/skippable
// sections; PUT '/me' stays registered, unchanged, until F9's cutover.
router.patch('/me/farm-details', protect, authorize('Farmer'), validateRequest(farmDetailsSchema), ctrl.updateFarmDetails);
router.patch('/me/verification', protect, authorize('Farmer'), validateRequest(farmVerificationSchema), ctrl.updateVerification);
router.patch('/me/bank-account', protect, authorize('Farmer'), validateRequest(bankAccountSchema), ctrl.updateBankAccount);

// Batch 2 — Farmer-facing order lifecycle.
// NOTE: '/orders' must be registered before '/orders/:id' or Express will
// treat "orders" itself as attempted matching against ':id' first — same
// reasoning as the '/mine' vs '/:id' ordering in orderRoutes.js.
router.get('/orders', protect, authorize('Farmer'), orderCtrl.getFarmerOrders);
router.get('/orders/:id', protect, authorize('Farmer'), orderCtrl.getFarmerOrderById);
router.patch('/orders/:id/confirm', protect, authorize('Farmer'), orderCtrl.confirmOrder);
router.patch('/orders/:id/reject', protect, authorize('Farmer'), validateRequest(rejectOrderSchema), orderCtrl.rejectOrder);
router.patch('/orders/:id/prepare', protect, authorize('Farmer'), orderCtrl.prepareOrder);
router.patch('/orders/:id/dispatch', protect, authorize('Farmer'), orderCtrl.dispatchOrder);

// Batch 3 — Inventory management.
// Manual stock adjustment lives under /products/:id/stock rather than
// productRoutes.js (which is mounted at /api/products, public-readable) —
// this whole router is already Farmer-gated, so it's the more natural home
// for a farmer-only write endpoint. '/inventory/low-stock' before any
// param route isn't a concern here since neither low-stock nor logs takes
// an :id segment.
router.patch('/products/:id/stock', protect, authorize('Farmer'), validateRequest(adjustStockSchema), productCtrl.adjustStock);
router.get('/inventory/low-stock', protect, authorize('Farmer'), productCtrl.getLowStockProducts);
router.get('/inventory/logs', protect, authorize('Farmer'), productCtrl.getInventoryLogs);

// Batch 4 — Verification document uploads. multipart/form-data, field name
// 'document'. Deliberately NOT behind requireCompleteProfile — uploading
// proof documents is part of how a farmer gets verified in the first
// place, not a "special function" that should be gated on already being
// verified/complete.
router.post('/me/documents', protect, authorize('Farmer'), uploadVerificationDocument.single('document'), ctrl.uploadVerificationDocument);
router.delete('/me/documents', protect, authorize('Farmer'), validateRequest(deleteDocumentSchema), ctrl.deleteVerificationDocument);

// Batch 6 — Customer messaging. Farmer-facing half only (see
// models/Conversation.js — starting a new conversation is a customer-portal
// concern, out of scope here). Routes live on this already Farmer-gated
// router rather than a standalone messageRoutes.js mounted in server.js,
// matching how Batches 2/3 folded their farmer-only endpoints into this
// same file instead of spinning up a new router per batch. '/conversations'
// takes no :id, and ':id/messages' / ':id/read' are unambiguous sub-paths,
// so there's no route-ordering hazard like the '/orders' vs '/orders/:id'
// case above.
router.get('/conversations', protect, authorize('Farmer'), messageCtrl.getFarmerConversations);
router.get('/conversations/:id/messages', protect, authorize('Farmer'), messageCtrl.getConversationMessages);
router.post('/conversations/:id/messages', protect, authorize('Farmer'), validateRequest(sendMessageSchema), messageCtrl.sendMessage);
router.patch('/conversations/:id/read', protect, authorize('Farmer'), messageCtrl.markConversationRead);

// Batch 7 — Business analytics. GET-only, query-param filtered (?from=&to=),
// so no validateRequest — same as inventory/logs and product reviews, which
// also take req.query straight through without a Zod schema. No :id
// segment on any of these, so no route-ordering hazard.
router.get('/analytics/overview', protect, authorize('Farmer'), analyticsCtrl.getOverview);
router.get('/analytics/sales', protect, authorize('Farmer'), analyticsCtrl.getSalesAnalytics);
router.get('/analytics/products', protect, authorize('Farmer'), analyticsCtrl.getProductAnalytics);
router.get('/analytics/customers', protect, authorize('Farmer'), analyticsCtrl.getCustomerAnalytics);

module.exports = router;
