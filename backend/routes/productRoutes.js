const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/productController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const requireCompleteProfile = require('../middlewares/requireCompleteProfile');
const validateRequest = require('../middlewares/validateRequest');
const { createProductSchema, updateProductSchema } = require('../validators/productValidator');

// NOTE: '/mine' must be registered before '/:id' or Express will treat "mine" as an id
router.get('/', ctrl.listProducts);
router.get('/mine', protect, authorize('Farmer'), ctrl.listMyProducts);
router.get('/:id', ctrl.getProduct);
// Creating a listing is a "special function" — gated behind a completed farm profile.
router.post('/', protect, authorize('Farmer'), requireCompleteProfile, validateRequest(createProductSchema), ctrl.createProduct);
router.put('/:id', protect, authorize('Farmer'), validateRequest(updateProductSchema), ctrl.updateProduct);

module.exports = router;
