const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/deliveryController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { deliveryProfileSchema } = require('../validators/profileValidator');

router.get('/me', protect, authorize('DeliveryPartner'), ctrl.getMyProfile);
router.put('/me', protect, authorize('DeliveryPartner'), validateRequest(deliveryProfileSchema), ctrl.completeProfile);

module.exports = router;
