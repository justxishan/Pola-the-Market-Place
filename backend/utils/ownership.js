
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
// Delivery Portal Batch 1: getDeliveryPartnerOrThrow added here, following
// the exact same pattern as Farmer/Customer above — this used to be a
// speculative fourth copy (per the note this file carried before), but the
// Delivery backend needs it now.
//
// Admin Portal Batch 5: getAdminOrThrow added the same way — every
// adminService function that needs the calling admin's own Admin document
// (e.g. to stamp createdBy on a future createAdmin) goes through this
// instead of a local Admin.findOne({ userId }) inline check.
const Farmer = require('../models/Farmer');
const Customer = require('../models/Customer');
const DeliveryPartner = require('../models/DeliveryPartner');
const Admin = require('../models/Admin');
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

const getDeliveryPartnerOrThrow = async (userId, projection) => {
  const partner = await DeliveryPartner.findOne({ userId }, projection);
  if (!partner) throw notFound('Delivery partner profile not found');
  return partner;
};

const getAdminOrThrow = async (userId, projection) => {
  const admin = await Admin.findOne({ userId }, projection);
  if (!admin) throw notFound('Admin profile not found');
  return admin;
};

module.exports = { getFarmerOrThrow, getCustomerOrThrow, getDeliveryPartnerOrThrow, getAdminOrThrow };
