// Auth Redesign Batch B4. First service function for the Customer role's
// own onboarding section (CUS-11, "how you'll pay") — customerRoutes.js
// previously only ever delegated to addressController/wishlistController,
// so this is a genuinely new file rather than an addition to an existing one.
const Customer = require('../models/Customer');
const { notFound } = require('../utils/httpErrors');

// @route PATCH /api/customer/me/payment-preference (Customer)
// No payment-processor integration — this is a preference field, not a
// card-capture endpoint, per §19's free-tier-only constraint. { method: 'COD' }
// or { method: 'BANK_TRANSFER', reference: {...} }.
exports.updatePaymentPreference = async (userId, { method, reference }) => {
  const customer = await Customer.findOneAndUpdate(
    { userId },
    { paymentPreference: { method, reference: method === 'BANK_TRANSFER' ? reference : undefined } },
    { new: true, runValidators: true }
  );
  if (!customer) throw notFound('Customer profile not found');
  return customer;
};

// @route PATCH /api/customer/me (CUS-01..03 — personalization cards).
// Same partial-update shape as authService.completeIdentity: each
// onboarding card autosaves one field at a time, so only assign whatever
// this particular call actually included — never overwrite the other two
// fields back to undefined.
exports.updatePreferences = async (userId, updates) => {
  const allowed = {};
  if (updates.buysFor !== undefined) allowed.buysFor = updates.buysFor;
  if (updates.householdSize !== undefined) allowed.householdSize = updates.householdSize;
  if (updates.deliveryDays !== undefined) allowed.deliveryDays = updates.deliveryDays;

  const customer = await Customer.findOneAndUpdate(
    { userId },
    { $set: allowed },
    { new: true, runValidators: true }
  );
  if (!customer) throw notFound('Customer profile not found');
  return customer;
};
