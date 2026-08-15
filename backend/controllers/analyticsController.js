const analyticsService = require('../services/analyticsService');

const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Server error', error: error.message });
};

// @route GET /api/farmers/analytics/sales (Farmer)
// Query: ?from=&to= (ISO date strings, both optional)
exports.getSalesAnalytics = async (req, res) => {
  try {
    const result = await analyticsService.getSalesAnalytics(req.user._id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/farmers/analytics/products (Farmer)
// Query: ?from=&to=&limit=
exports.getProductAnalytics = async (req, res) => {
  try {
    const result = await analyticsService.getProductAnalytics(req.user._id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/farmers/analytics/customers (Farmer)
// Query: ?from=&to=
exports.getCustomerAnalytics = async (req, res) => {
  try {
    const result = await analyticsService.getCustomerAnalytics(req.user._id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @route GET /api/farmers/analytics/overview (Farmer)
exports.getOverview = async (req, res) => {
  try {
    const result = await analyticsService.getOverview(req.user._id);
    res.json(result);
  } catch (error) { handleError(res, error); }
};
