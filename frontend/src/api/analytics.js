import API from './axios';

// Batch 0 (Frontend Wiring Plan) — backs Batch 6 (BusinessHub.jsx and its
// components/business/* sections, OrderAnalyticsSection.jsx,
// CustomerAnalyticsSection.jsx) and the dashboard-level analytics widgets
// assembled in Batch 7. Mirrors backend Batch 7 (Business Analytics).
//
// `params` on the date-scoped endpoints should carry the range straight
// through to the backend's aggregation query (e.g. { startDate, endDate })
// rather than fetching everything and filtering client-side.

export const fetchSalesAnalytics = async (params = {}) => {
  const { data } = await API.get('/farmers/analytics/sales', { params });
  return data;
};

export const fetchProductAnalytics = async (params = {}) => {
  const { data } = await API.get('/farmers/analytics/products', { params });
  return data; // top/bottom performers by revenue and units sold
};

export const fetchCustomerAnalytics = async (params = {}) => {
  const { data } = await API.get('/farmers/analytics/customers', { params });
  return data; // repeat-buyer counts, order volume by buyer
};

export const fetchAnalyticsOverview = async () => {
  const { data } = await API.get('/farmers/analytics/overview');
  return data; // combined summary for the dashboard KPI strip
};
