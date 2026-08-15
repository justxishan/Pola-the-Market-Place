const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/notificationController');
const { protect } = require('../middlewares/authMiddleware');

// Phase 1 / Step 7 (Notifications). No authorize() role gate, unlike
// customerRoutes.js — this model is shared across all portals/roles, and
// every query below is scoped to req.user._id regardless of which role
// that user has.
router.get('/', protect, ctrl.getNotifications);
router.patch('/read-all', protect, ctrl.markAllRead);
router.patch('/:id/read', protect, ctrl.markRead);

module.exports = router;
