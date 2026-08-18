const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/orderController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { placeOrderSchema, cancelOrderSchema, deliveryRatingSchema } = require('../validators/orderValidator');

// NOTE: '/mine' must be registered before '/:id' or Express will treat "mine" as an id
router.post('/', protect, authorize('Customer'), validateRequest(placeOrderSchema), ctrl.placeOrder);
router.get('/mine', protect, authorize('Customer'), ctrl.getMyOrders);
router.get('/:id', protect, authorize('Customer'), ctrl.getOrderById);
router.patch('/:id/cancel', protect, authorize('Customer'), validateRequest(cancelOrderSchema), ctrl.cancelOrder);
// Delivery Portal Batch 3 — customer-submitted delivery rating.
router.post('/:id/delivery-rating', protect, authorize('Customer'), validateRequest(deliveryRatingSchema), ctrl.submitDeliveryRating);

module.exports = router;