const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/addressController');
const wishlistCtrl = require('../controllers/wishlistController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { createAddressSchema, updateAddressSchema } = require('../validators/addressValidator');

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

module.exports = router;
