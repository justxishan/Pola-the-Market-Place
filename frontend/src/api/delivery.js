import API from './axios';

// Delivery Portal Batch 1 (Assignment Foundation + Pool/Queue). Mirrors
// farmerOrders.js's shape/conventions: list endpoints return raw `data`,
// mutation endpoints unwrap `.order`.

export const getDeliveryPool = async () => {
  const { data } = await API.get('/delivery/pool');
  return data; // array — see deliveryService.getAvailablePool
};

export const getAssignedDeliveries = async () => {
  const { data } = await API.get('/delivery/assigned');
  return data; // array — see deliveryService.getAssignedDeliveries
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
  return data; // array — see deliveryService.getMyIssues
};

// Delivery Portal Batch 3 (History, Ratings, Profile, Notifications).

// GET/PUT /api/delivery/me existed before Batch 1 (light-registration +
// profile-complete), but had no frontend wrapper until now — DeliveryProfile.jsx
// is the first consumer.
export const getMyProfile = async () => {
  const { data } = await API.get('/delivery/me');
  return data;
};

export const completeProfile = async (payload) => {
  const { data } = await API.put('/delivery/me', payload);
  return data.partner;
};

export const getDeliveryHistory = async (params) => {
  const { data } = await API.get('/delivery/history', { params });
  return data; // { items, total, page, pages } — see deliveryService.getDeliveryHistory
};

export const updateAvailability = async (availabilityStatus) => {
  const { data } = await API.patch('/delivery/me/availability', { availabilityStatus });
  return data.partner;
};

// Multipart — same shape as api/uploads.js's uploadVerificationDocument,
// just targeting the delivery-partner document endpoint instead of the
// farmer one. Kept here rather than in uploads.js since every other
// delivery-portal call lives in this file.
export const uploadLicenseDocument = async (file) => {
  const formData = new FormData();
  formData.append('document', file);

  const { data } = await API.post('/delivery/me/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.partner;
};