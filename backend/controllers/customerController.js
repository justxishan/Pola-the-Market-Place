// Auth Redesign Batch B4. New file — see customerService.js's own comment
// on why this role didn't already have a controller of its own.
const customerService = require('../services/customerService');
const handleError = require('../utils/handleError');

// @route PATCH /api/customer/me/payment-preference (Customer)
exports.updatePaymentPreference = async (req, res) => {
  try {
    const customer = await customerService.updatePaymentPreference(req.user._id, req.body);
    res.json({ message: 'Payment preference saved', customer });
  } catch (error) { handleError(res, error); }
};

// @route PATCH /api/customer/me (CUS-01..03 personalization cards)
exports.updatePreferences = async (req, res) => {
  try {
    const customer = await customerService.updatePreferences(req.user._id, req.body);
    res.json({ message: 'Preferences saved', customer });
  } catch (error) { handleError(res, error); }
};
