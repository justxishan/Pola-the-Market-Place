
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/productController');
const reviewCtrl = require('../controllers/reviewController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const requireCompleteProfile = require('../middlewares/requireCompleteProfile');
const validateRequest = require('../middlewares/validateRequest');
const { uploadProductImage } = require('../middlewares/upload');
const { createProductSchema, updateProductSchema, deleteImageSchema, reorderImagesSchema } = require('../validators/productValidator');
const { createReviewSchema, respondToReviewSchema } = require('../validators/reviewValidator');

// NOTE: '/mine' must be registered before '/:id' or Express will treat "mine" as an id
router.get('/', ctrl.listProducts);
router.get('/mine', protect, authorize('Farmer'), ctrl.listMyProducts);
router.get('/:id', ctrl.getProduct);
// Creating a listing is a "special function" — gated behind a completed farm profile.
router.post('/', protect, authorize('Farmer'), requireCompleteProfile, validateRequest(createProductSchema), ctrl.createProduct);
router.put('/:id', protect, authorize('Farmer'), validateRequest(updateProductSchema), ctrl.updateProduct);
// Phase 2 / Step 2.2 (Product delete). No body, so no validator — ownership
// and the soft/hard-delete decision are enforced in productService.
router.delete('/:id', protect, authorize('Farmer'), ctrl.deleteProduct);

// Phase 1 / Step 6 (Reviews). GET is public (same as product reads);
// POST requires proof of purchase, enforced in reviewService.
router.get('/:id/reviews', reviewCtrl.getProductReviews);
router.post('/:id/reviews', protect, authorize('Customer'), validateRequest(createReviewSchema), reviewCtrl.createReview);

// Batch 5 — Review responses. Farmer-owned (verified in reviewService
// .respondToReview: the review's product must belong to this farmer),
// one response per review. Lives under the same product/review path as
// the review it replies to rather than under farmerRoutes.js, since it's
// scoped by :id (product) + :reviewId, not just "this farmer".
router.post('/:id/reviews/:reviewId/response', protect, authorize('Farmer'), validateRequest(respondToReviewSchema), reviewCtrl.respondToReview);

// Batch 4 — Product image uploads. multipart/form-data, field name 'image'
// (not JSON, so no validateRequest on the add route — express.json() never
// touches a multipart body anyway). Ownership is enforced in
// productService the same BOLA-safe way as updateProduct/deleteProduct —
// the upload middleware itself doesn't know who owns the product, only the
// service layer's { _id, farmerId } scoped query does.
router.post('/:id/images', protect, authorize('Farmer'), uploadProductImage.single('image'), ctrl.addProductImage);
router.put('/:id/images/reorder', protect, authorize('Farmer'), validateRequest(reorderImagesSchema), ctrl.reorderProductImages);
router.delete('/:id/images', protect, authorize('Farmer'), validateRequest(deleteImageSchema), ctrl.deleteProductImage);

module.exports = router;
