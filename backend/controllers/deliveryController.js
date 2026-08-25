
const deliveryService = require('../services/deliveryService');
const handleError = require('../utils/handleError');
const { DOCUMENT_URL_PREFIX, deleteUploadedFile } = require('../middlewares/upload');

// @route GET /api/delivery/me (DeliveryPartner)
exports.getMyProfile = async (req, res) => {
  try {
    const partner = await deliveryService.getMyProfile(req.user._id);
    res.json(partner);
  } catch (error) { handleError(res, error); }
};

// @route PUT /api/delivery/me (DeliveryPartner) — completes the profile after light registration
exports.completeProfile = async (req, res) => {
  try {
    const partner = await deliveryService.completeProfile(req.user._id, req.body);
    res.json({ message: 'Profile completed', partner });
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Auth Redesign Batch B4 — Section-based profile completion
// ---------------------------------------------------------------------------

// @route PATCH /api/delivery/me/vehicle-details (DeliveryPartner)
exports.updateVehicleDetails = async (req, res) => {
  try {
    const partner = await deliveryService.updateVehicleDetails(req.user._id, req.body);
    res.json({ message: 'Vehicle details saved', partner });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/delivery/me/bank-account (DeliveryPartner)
exports.updateBankAccount = async (req, res) => {
  try {
    const partner = await deliveryService.updateBankAccount(req.user._id, req.body);
    res.json({ message: 'Bank account saved', partner });
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Delivery Portal Batch 1 — Assignment Foundation + Pool/Queue
// ---------------------------------------------------------------------------

// @route GET /api/delivery/pool (DeliveryPartner)
exports.getAvailablePool = async (req, res) => {
  try {
    const orders = await deliveryService.getAvailablePool(req.user._id);
    res.json(orders);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/delivery/assigned (DeliveryPartner)
exports.getAssignedDeliveries = async (req, res) => {
  try {
    const orders = await deliveryService.getAssignedDeliveries(req.user._id);
    res.json(orders);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/delivery/assigned/:id (DeliveryPartner, owner only)
exports.getDeliveryById = async (req, res) => {
  try {
    const order = await deliveryService.getDeliveryById(req.user._id, req.params.id);
    res.json(order);
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/delivery/assigned/:id/accept (DeliveryPartner)
exports.acceptAssignment = async (req, res) => {
  try {
    const order = await deliveryService.acceptAssignment(req.user._id, req.params.id);
    res.json({ message: 'Delivery accepted', order });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/delivery/assigned/:id/reject (DeliveryPartner)
exports.rejectAssignment = async (req, res) => {
  try {
    const order = await deliveryService.rejectAssignment(req.user._id, req.params.id);
    res.json({ message: 'Delivery returned to the pool', order });
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Delivery Portal Batch 2 — In-Transit Execution (Pickup -> Delivered, Issues)
// ---------------------------------------------------------------------------

// @route PATCH /api/delivery/assigned/:id/pickup (DeliveryPartner, owner only)
exports.markPickedUp = async (req, res) => {
  try {
    const order = await deliveryService.markPickedUp(req.user._id, req.params.id);
    res.json({ message: 'Delivery marked as picked up', order });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/delivery/assigned/:id/in-transit (DeliveryPartner, owner only)
exports.markInTransit = async (req, res) => {
  try {
    const order = await deliveryService.markInTransit(req.user._id, req.params.id);
    res.json({ message: 'Delivery marked as in transit', order });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/delivery/assigned/:id/confirm (DeliveryPartner, owner only)
exports.confirmDelivery = async (req, res) => {
  try {
    const order = await deliveryService.confirmDelivery(req.user._id, req.params.id);
    res.json({ message: 'Delivery confirmed', order });
  } catch (error) { handleError(res, error); }
};

// @route POST /api/delivery/assigned/:id/issues (DeliveryPartner, owner only)
exports.reportIssue = async (req, res) => {
  try {
    const issue = await deliveryService.reportIssue(req.user._id, req.params.id, req.body);
    res.status(201).json({ message: 'Issue reported', issue });
  } catch (error) { handleError(res, error); }
};

// @route GET /api/delivery/issues (DeliveryPartner)
exports.getMyIssues = async (req, res) => {
  try {
    const issues = await deliveryService.getMyIssues(req.user._id);
    res.json(issues);
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Delivery Portal Batch 3 — History, Ratings, Profile, Notifications
// ---------------------------------------------------------------------------

// @route GET /api/delivery/history (DeliveryPartner)
exports.getDeliveryHistory = async (req, res) => {
  try {
    const history = await deliveryService.getDeliveryHistory(req.user._id, req.query);
    res.json(history);
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/delivery/me/availability (DeliveryPartner)
exports.updateAvailability = async (req, res) => {
  try {
    const partner = await deliveryService.updateAvailability(req.user._id, req.body.availabilityStatus);
    res.json({ message: 'Availability updated', partner });
  } catch (error) { handleError(res, error); }
};

// @route POST /api/delivery/me/documents (DeliveryPartner)
// multer (uploadVerificationDocument.single('document'), mounted in
// deliveryRoutes.js) has already saved the file by the time this fires —
// mirrors farmerController.uploadVerificationDocument exactly, including
// the orphaned-file cleanup on a downstream DB failure.
exports.uploadIdentityDocument = async (req, res) => {
  try {
    if (!req.file) throw Object.assign(new Error('No document file provided'), { statusCode: 400 });
    const documentUrl = `${DOCUMENT_URL_PREFIX}/${req.file.filename}`;
    const partner = await deliveryService.addIdentityDocument(req.user._id, documentUrl);
    res.status(201).json({ message: 'Document uploaded', partner });
  } catch (error) {
    if (req.file) deleteUploadedFile(`${DOCUMENT_URL_PREFIX}/${req.file.filename}`);
    handleError(res, error);
  }
};
