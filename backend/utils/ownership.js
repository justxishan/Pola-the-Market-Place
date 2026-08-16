// Cleanup Phase 2. One canonical way to look up the profile that "owns" a
// request and 404 if it doesn't exist. Before this, the same 2-line
// pattern (`Farmer.findOne({ userId }); if (!farmer) throw notFound(...)`)
// was copy-pasted 25 times across the service layer, and the `Customer`
// equivalent another 10 times — some of those copies even redefined their
// own local `getFarmerOrThrow`/`getCustomerOrThrow` wrapper (analyticsService,
// messageService, reviewService, wishlistService) instead of sharing one.
//
// `projection` is passed straight through to `findOne` so callers that only
// need a couple of fields (e.g. farmerService.getVerificationStatus) keep
// doing that — this only removes the duplicated lookup-or-404, not any
// per-caller behavior.
//
// DeliveryPartner intentionally has no helper here yet — the Delivery
// backend isn't built out yet (see deliveryService.js), so a
// `getDeliveryPartnerOrThrow` would be a speculative fourth copy rather than
// a real de-duplication. Add it here first, the same way this file replaced
// the Farmer/Customer copies, once that backend actually needs it.
const Farmer = require('../models/Farmer');
const Customer = require('../models/Customer');
const { notFound } = require('./httpErrors');

const getFarmerOrThrow = async (userId, projection) => {
  const farmer = await Farmer.findOne({ userId }, projection);
  if (!farmer) throw notFound('Farmer profile not found');
  return farmer;
};

const getCustomerOrThrow = async (userId, projection) => {
  const customer = await Customer.findOne({ userId }, projection);
  if (!customer) throw notFound('Customer profile not found');
  return customer;
};

module.exports = { getFarmerOrThrow, getCustomerOrThrow };
