import API from './axios';

// Batch 0 (Frontend Wiring Plan) — backs Batch 4 (FarmVerificationBanner.jsx).
// Mirrors backend Batch 5's verification-status endpoint. Note: CompleteFarmerProfile.jsx
// already calls PUT /api/farmers/me directly via the shared API instance — this file is
// for the read-only status check, not profile editing, so it doesn't duplicate that.

export const fetchVerificationStatus = async () => {
  const { data } = await API.get('/farmers/verification-status');
  return data; // { verificationStatus, verificationDocuments } — see
  // backend farmerService.getVerificationStatus. No rejectionReason field
  // exists on Farmer yet; that would be new functionality for a future
  // Admin-verification batch, not part of this response.
};