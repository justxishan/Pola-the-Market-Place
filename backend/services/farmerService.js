
const Farmer = require('../models/Farmer');
const { deleteUploadedFile } = require('../middlewares/upload');

const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };

exports.getMyProfile = async (userId) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');
  return farmer;
};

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
// application stands. There's no rejection-reason field on Farmer yet —
// no Admin backend exists to set one — so this only surfaces what
// actually exists on the model today.
exports.getVerificationStatus = async (userId) => {
  const farmer = await Farmer.findOne({ userId }, 'verificationStatus verificationDocuments');
  if (!farmer) throw notFound('Farmer profile not found');
  return {
    verificationStatus: farmer.verificationStatus,
    verificationDocuments: farmer.verificationDocuments
  };
};
