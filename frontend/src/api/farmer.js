import API from './axios';

// Batch 0 (Frontend Wiring Plan) — backs Batch 3 (product image upload,
// verification document upload). Mirrors backend Batch 4 (File Uploads).

// Bug-fix pass (see NOTES.md) — missing before this fix. delivery.js has
// the equivalent (getMyProfile); this one was never added even though the
// backend route (GET /api/farmers/me) already existed. Powers
// DashboardHome's "finish your profile" banner.
export const fetchMyProfile = async () => {
  const { data } = await API.get('/farmers/me');
  return data; // { ...farmer, farmDetailsComplete, verificationSubmitted, bankAccountComplete, profileComplete }
};

export const fetchVerificationStatus = async () => {
  const { data } = await API.get('/farmers/verification-status');
  return data; // { verificationStatus, verificationDocuments }
};

// Auth Redesign Batch F7 — backs FRM-05..11. Pairs with B4's
// PATCH /api/farmers/me/farm-details, saved once at the end of the farm
// details card sequence, independently of verification and bank-account.
export const updateFarmDetails = async (payload) => {
  const { data } = await API.patch('/farmers/me/farm-details', payload);
  return data.farmer;
};

// Auth Redesign Batch F7 — backs FRM-13/14. Pairs with B4's
// PATCH /api/farmers/me/verification. The document itself (FRM-15) goes
// through uploadVerificationDocument below, not through this call.
export const updateVerification = async (payload) => {
  const { data } = await API.patch('/farmers/me/verification', payload);
  return data.farmer;
};

// Auth Redesign Batch F7 — backs FRM-17..20. Pairs with B4's
// PATCH /api/farmers/me/bank-account.
export const updateBankAccount = async (payload) => {
  const { data } = await API.patch('/farmers/me/bank-account', payload);
  return data.farmer;
};

// Auth Redesign Batch F7 — backs FRM-15. B4 leaves this route as-is
// (already independent): POST /api/farmers/me/documents, multipart.
export const uploadVerificationDocument = async (file) => {
  const formData = new FormData();
  formData.append('document', file);

  const { data } = await API.post('/farmers/me/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.farmer;
};