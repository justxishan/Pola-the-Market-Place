
const Farmer = require('../models/Farmer');
const { deleteUploadedFile } = require('../middlewares/upload');
const { notFound } = require('../utils/httpErrors');
const { getFarmerOrThrow } = require('../utils/ownership');

exports.getMyProfile = (userId) => getFarmerOrThrow(userId);

// PUT /api/farmers/me — the "fill in the rest" step after a light registration.
// Validated by farmerProfileSchema, which requires every field, so a
// successful call here always means the profile is genuinely complete.
exports.completeProfile = async (userId, data) => {
  const farmer = await Farmer.findOneAndUpdate(
    { userId },
    { ...data, profileComplete: true },
    { new: true, runValidators: true, upsert: false }
  );
  if (!farmer) throw notFound('Farmer profile not found');
  return farmer;
};

// ---------------------------------------------------------------------------
// Auth Redesign Batch B4 — Section-based profile completion
// ---------------------------------------------------------------------------
// Replaces the one atomic PUT /me (still kept, unchanged, above) with three
// independently-saveable/skippable sections. profileComplete stays a
// derived convenience flag: it flips true once all three sections are done,
// but is never reset back to false by these functions (`||`, not `=`) so an
// already-complete legacy farmer (profileComplete: true from the old PUT,
// with the three new flags left at their false default) can't be
// accidentally un-completed just by touching one section later.
const recomputeProfileComplete = (farmer) => {
  const allSectionsDone = farmer.farmDetailsComplete && farmer.verificationSubmitted && farmer.bankAccountComplete;
  if (!farmer.profileComplete && allSectionsDone) {
    farmer.profileComplete = true;
    return farmer.save();
  }
  return farmer;
};

// @route PATCH /api/farmers/me/farm-details (Farmer)
exports.updateFarmDetails = async (userId, data) => {
  const farmer = await Farmer.findOneAndUpdate(
    { userId },
    { ...data, farmDetailsComplete: true },
    { new: true, runValidators: true }
  );
  if (!farmer) throw notFound('Farmer profile not found');
  return recomputeProfileComplete(farmer);
};

// @route PATCH /api/farmers/me/verification (Farmer)
// Only the two plain-text fields — document upload is its own existing
// route (POST /api/farmers/me/documents) and stays independent of this flag.
exports.updateVerification = async (userId, data) => {
  const farmer = await Farmer.findOneAndUpdate(
    { userId },
    { ...data, verificationSubmitted: true },
    { new: true, runValidators: true }
  );
  if (!farmer) throw notFound('Farmer profile not found');
  return recomputeProfileComplete(farmer);
};

// @route PATCH /api/farmers/me/bank-account (Farmer)
exports.updateBankAccount = async (userId, bankAccount) => {
  const farmer = await Farmer.findOneAndUpdate(
    { userId },
    { bankAccount, bankAccountComplete: true },
    { new: true, runValidators: true }
  );
  if (!farmer) throw notFound('Farmer profile not found');
  return recomputeProfileComplete(farmer);
};

// ---------------------------------------------------------------------------
// Batch 4 — Verification document uploads
// ---------------------------------------------------------------------------

// @route POST /api/farmers/me/documents (Farmer)
// The controller has already saved the file to disk and built its public
// URL — this just appends it to the farmer's verificationDocuments list.
// Approve/reject of the documents themselves is out of scope (no Admin
// backend exists yet — see Batch 5, item 4).
exports.addVerificationDocument = async (userId, documentUrl) => {
  const farmer = await Farmer.findOneAndUpdate(
    { userId },
    { $push: { verificationDocuments: documentUrl } },
    { new: true, runValidators: true }
  );
  if (!farmer) throw notFound('Farmer profile not found');
  return farmer;
};

// @route DELETE /api/farmers/me/documents (Farmer)
// Lets a farmer pull a wrongly-uploaded document back out before an admin
// ever reviews it. Removes the URL from the array and best-effort deletes
// the underlying file from disk.
exports.removeVerificationDocument = async (userId, documentUrl) => {
  const farmer = await Farmer.findOneAndUpdate(
    { userId },
    { $pull: { verificationDocuments: documentUrl } },
    { new: true }
  );
  if (!farmer) throw notFound('Farmer profile not found');

  deleteUploadedFile(documentUrl);
  return farmer;
};

// ---------------------------------------------------------------------------
// Batch 5 — Verification status endpoint
// ---------------------------------------------------------------------------

// @route GET /api/farmers/verification-status (Farmer)
// Exposes verificationStatus (Pending/Approved/Rejected) plus the
// documents already on file, so the farmer can see where their
// application stands.
//
// Admin Portal Batch 5: now also surfaces verificationRejectionReason —
// adminService.rejectFarmer is the first (and only) thing that ever sets
// it, so this field was always null before this batch existed.
exports.getVerificationStatus = async (userId) => {
  const farmer = await getFarmerOrThrow(userId, 'verificationStatus verificationDocuments verificationRejectionReason');
  return {
    verificationStatus: farmer.verificationStatus,
    verificationDocuments: farmer.verificationDocuments,
    verificationRejectionReason: farmer.verificationRejectionReason
  };
};
