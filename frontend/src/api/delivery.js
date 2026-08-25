import API from './axios';

// Delivery Portal Batch 1 (Assignment Foundation + Pool/Queue). Mirrors
// farmerOrders.js's shape/conventions: list endpoints return raw `data`,
// mutation endpoints unwrap `.order`.

export const getDeliveryPool = async () => {
  const { data } = await API.get('/delivery/pool');
  return data;
};

export const getAssignedDeliveries = async () => {
  const { data } = await API.get('/delivery/assigned');
  return data;
};

export const getDeliveryById = async (id) => {
  const { data } = await API.get(`/delivery/assigned/${id}`);
  return data;
};

export const acceptAssignment = async (id) => {
  const { data } = await API.patch(`/delivery/assigned/${id}/accept`);
  return data.order;
};

export const rejectAssignment = async (id) => {
  const { data } = await API.patch(`/delivery/assigned/${id}/reject`);
  return data.order;
};

// Delivery Portal Batch 2 (In-Transit Execution — Pickup -> Delivered, Issues).

export const markPickedUp = async (id) => {
  const { data } = await API.patch(`/delivery/assigned/${id}/pickup`);
  return data.order;
};

export const markInTransit = async (id) => {
  const { data } = await API.patch(`/delivery/assigned/${id}/in-transit`);
  return data.order;
};

export const confirmDelivery = async (id) => {
  const { data } = await API.patch(`/delivery/assigned/${id}/confirm`);
  return data.order;
};

export const reportIssue = async (id, { type, description }) => {
  const { data } = await API.post(`/delivery/assigned/${id}/issues`, { type, description });
  return data.issue;
};

export const getMyIssues = async () => {
  const { data } = await API.get('/delivery/issues');
  return data;
};

// Delivery Portal Batch 3 (History, Ratings, Profile, Notifications).

export const getMyProfile = async () => {
  const { data } = await API.get('/delivery/me');
  return data;
};

// Auth Redesign Batch F9 note: once F8/B4 are confirmed covering everything
// this used to, this atomic PUT retires in favor of updateVehicleDetails +
// updateBankAccount below — left in place until then, per the roadmap's
// "leave old functions even if unused until F9 confirms" rule.
export const completeProfile = async (payload) => {
  const { data } = await API.put('/delivery/me', payload);
  return data.partner;
};

export const getDeliveryHistory = async (params) => {
  const { data } = await API.get('/delivery/history', { params });
  return data;
};

export const updateAvailability = async (availabilityStatus) => {
  const { data } = await API.patch('/delivery/me/availability', { availabilityStatus });
  return data.partner;
};

// Auth Redesign Batch F8 — backs DEL-04..11. Pairs with B4's
// PATCH /api/delivery/me/vehicle-details, saved once at the end of the
// vehicle & license card sequence, independently of bank-account.
export const updateVehicleDetails = async (payload) => {
  const { data } = await API.patch('/delivery/me/vehicle-details', payload);
  return data.partner;
};

// Auth Redesign Batch F8 — backs DEL-13. Pairs with B4's
// PATCH /api/delivery/me/bank-account. Same shape as farmer.js's
// updateBankAccount, mirrored per-role per B4's split.
export const updateBankAccount = async (payload) => {
  const { data } = await API.patch('/delivery/me/bank-account', payload);
  return data.partner;
};

// Multipart — same shape as api/uploads.js's uploadVerificationDocument,
// just targeting the delivery-partner document endpoint. Backs DEL-12.
export const uploadLicenseDocument = async (file) => {
  const formData = new FormData();
  formData.append('document', file);

  const { data } = await API.post('/delivery/me/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.partner;
};
