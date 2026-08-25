const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/addressController');
const wishlistCtrl = require('../controllers/wishlistController');
const customerCtrl = require('../controllers/customerController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { createAddressSchema, updateAddressSchema } = require('../validators/addressValidator');
const { paymentPreferenceSchema, customerPreferencesSchema } = require('../validators/profileValidator');

// Phase 1 / Step 4 (Addresses). Named customerRoutes (not addressRoutes)
// since this is where future customer-account endpoints (profile update,
// etc.) will live too — addresses is just the first sub-resource under it.
router.get('/addresses', protect, authorize('Customer'), ctrl.listAddresses);
router.post('/addresses', protect, authorize('Customer'), validateRequest(createAddressSchema), ctrl.createAddress);
router.put('/addresses/:id', protect, authorize('Customer'), validateRequest(updateAddressSchema), ctrl.updateAddress);
router.delete('/addresses/:id', protect, authorize('Customer'), ctrl.deleteAddress);

// Phase 1 / Step 5 (Wishlist). No request body on any of these — productId
// is a route param, so there's nothing to validate with a Zod schema
// (unlike addresses/orders).
router.get('/wishlist', protect, authorize('Customer'), wishlistCtrl.getWishlist);
router.post('/wishlist/:productId', protect, authorize('Customer'), wishlistCtrl.addToWishlist);
router.delete('/wishlist/:productId', protect, authorize('Customer'), wishlistCtrl.removeFromWishlist);

// Auth Redesign Batch B4 (CUS-11 — "how you'll pay"). This is the first
// endpoint on this router that isn't addresses/wishlist, hence the new
// customerController.js/customerService.js pair rather than folding it
// into addressController.js.
router.patch('/me/payment-preference', protect, authorize('Customer'), validateRequest(paymentPreferenceSchema), customerCtrl.updatePaymentPreference);

// Auth Redesign Batch F6 (CUS-01..03 — personalization cards). Each card
// autosaves one field, so the schema accepts any subset of the three.
router.patch('/me', protect, authorize('Customer'), validateRequest(customerPreferencesSchema), customerCtrl.updatePreferences);

module.exports = router;
