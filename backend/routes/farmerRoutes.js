const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/farmerController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { farmerProfileSchema } = require('../validators/profileValidator');

router.get('/me', protect, authorize('Farmer'), ctrl.getMyProfile);
router.put('/me', protect, authorize('Farmer'), validateRequest(farmerProfileSchema), ctrl.completeProfile);

module.exports = router;
