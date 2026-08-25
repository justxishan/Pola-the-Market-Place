
const farmerService = require('../services/farmerService');
const { DOCUMENT_URL_PREFIX, deleteUploadedFile } = require('../middlewares/upload');
const handleError = require('../utils/handleError');

// @route GET /api/farmers/me (Farmer)
exports.getMyProfile = async (req, res) => {
  try {
    const farmer = await farmerService.getMyProfile(req.user._id);
    res.json(farmer);
  } catch (error) { handleError(res, error); }
};

// @route PUT /api/farmers/me (Farmer) — completes the profile after light registration
exports.completeProfile = async (req, res) => {
  try {
    const farmer = await farmerService.completeProfile(req.user._id, req.body);
    res.json({ message: 'Profile completed', farmer });
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Auth Redesign Batch B4 — Section-based profile completion
// ---------------------------------------------------------------------------

// @route PATCH /api/farmers/me/farm-details (Farmer)
exports.updateFarmDetails = async (req, res) => {
  try {
    const farmer = await farmerService.updateFarmDetails(req.user._id, req.body);
    res.json({ message: 'Farm details saved', farmer });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/farmers/me/verification (Farmer)
exports.updateVerification = async (req, res) => {
  try {
    const farmer = await farmerService.updateVerification(req.user._id, req.body);
    res.json({ message: 'Verification details saved', farmer });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/farmers/me/bank-account (Farmer)
exports.updateBankAccount = async (req, res) => {
  try {
    const farmer = await farmerService.updateBankAccount(req.user._id, req.body);
    res.json({ message: 'Bank account saved', farmer });
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Batch 4 — Verification document uploads
// ---------------------------------------------------------------------------

// @route POST /api/farmers/me/documents (Farmer)
// multer (uploadVerificationDocument.single('document'), mounted in
// farmerRoutes.js) has already saved the file by the time this fires. If
// the DB update fails afterward, clean up the now-orphaned file.
exports.uploadVerificationDocument = async (req, res) => {
  try {
    if (!req.file) throw Object.assign(new Error('No document file provided'), { statusCode: 400 });
    const documentUrl = `${DOCUMENT_URL_PREFIX}/${req.file.filename}`;
    const farmer = await farmerService.addVerificationDocument(req.user._id, documentUrl);
    res.status(201).json({ message: 'Document uploaded', farmer });
  } catch (error) {
    if (req.file) deleteUploadedFile(`${DOCUMENT_URL_PREFIX}/${req.file.filename}`);
    handleError(res, error);
  }
};

// @route DELETE /api/farmers/me/documents (Farmer)
// Body: { documentUrl }
exports.deleteVerificationDocument = async (req, res) => {
  try {
    const farmer = await farmerService.removeVerificationDocument(req.user._id, req.body.documentUrl);
    res.json({ message: 'Document removed', farmer });
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Batch 5 — Verification status endpoint
// ---------------------------------------------------------------------------

// @route GET /api/farmers/verification-status (Farmer)
exports.getVerificationStatus = async (req, res) => {
  try {
    const status = await farmerService.getVerificationStatus(req.user._id);
    res.json(status);
  } catch (error) { handleError(res, error); }
};
