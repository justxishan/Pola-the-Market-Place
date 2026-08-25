
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/deliveryController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const {
  deliveryProfileSchema,
  availabilityUpdateSchema,
  vehicleDetailsSchema,
  bankAccountSchema
} = require('../validators/profileValidator');
const requireCompleteProfile = require('../middlewares/requireCompleteProfile');
const { uploadVerificationDocument } = require('../middlewares/upload');

router.get('/me', protect, authorize('DeliveryPartner'), ctrl.getMyProfile);
router.put('/me', protect, authorize('DeliveryPartner'), validateRequest(deliveryProfileSchema), ctrl.completeProfile);

// Auth Redesign Batch B4 — section-based profile completion, same relationship
// to the PUT above as farmerRoutes.js's own B4 additions.
router.patch('/me/vehicle-details', protect, authorize('DeliveryPartner'), validateRequest(vehicleDetailsSchema), ctrl.updateVehicleDetails);
router.patch('/me/bank-account', protect, authorize('DeliveryPartner'), validateRequest(bankAccountSchema), ctrl.updateBankAccount);

// Delivery Portal Batch 1 — Assignment Foundation + Pool/Queue.
// requireCompleteProfile only gates the mutating accept action, matching
// the farmer precedent (only createProduct is gated, not GET reads) — a
// partner can browse the pool/their queue before finishing their profile,
// but can't actually take responsibility for a delivery until they have.
router.get('/pool', protect, authorize('DeliveryPartner'), ctrl.getAvailablePool);
router.get('/assigned', protect, authorize('DeliveryPartner'), ctrl.getAssignedDeliveries);
router.get('/assigned/:id', protect, authorize('DeliveryPartner'), ctrl.getDeliveryById);
router.patch('/assigned/:id/accept', protect, authorize('DeliveryPartner'), requireCompleteProfile, ctrl.acceptAssignment);
router.patch('/assigned/:id/reject', protect, authorize('DeliveryPartner'), ctrl.rejectAssignment);

// Delivery Portal Batch 2 — In-Transit Execution (Pickup -> Delivered, Issues).
// No requireCompleteProfile gate here — same reasoning as reject above: once
// a partner already holds an assignment (only possible via the gated accept
// step), every further step in executing it stays ungated.
router.patch('/assigned/:id/pickup', protect, authorize('DeliveryPartner'), ctrl.markPickedUp);
router.patch('/assigned/:id/in-transit', protect, authorize('DeliveryPartner'), ctrl.markInTransit);
router.patch('/assigned/:id/confirm', protect, authorize('DeliveryPartner'), ctrl.confirmDelivery);
router.post('/assigned/:id/issues', protect, authorize('DeliveryPartner'), ctrl.reportIssue);
router.get('/issues', protect, authorize('DeliveryPartner'), ctrl.getMyIssues);

// Delivery Portal Batch 3 — History, Ratings, Profile, Notifications.
// No requireCompleteProfile gate on any of these — same reasoning as the
// Batch 2 execution steps: a partner needs to be able to see their own
// history and manage their own availability/documents regardless of
// whether they've finished the profile-completion step yet.
router.get('/history', protect, authorize('DeliveryPartner'), ctrl.getDeliveryHistory);
router.patch('/me/availability', protect, authorize('DeliveryPartner'), validateRequest(availabilityUpdateSchema), ctrl.updateAvailability);
router.post('/me/documents', protect, authorize('DeliveryPartner'), uploadVerificationDocument.single('document'), ctrl.uploadIdentityDocument);

module.exports = router;
