const Customer = require('../models/Customer');
const Address = require('../models/Address');

const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };

exports.listAddresses = async (userId) => {
  const customer = await Customer.findOne({ userId });
  if (!customer) throw notFound('Customer profile not found');
  return Address.find({ customerId: customer._id }).sort({ createdAt: -1 });
};

exports.createAddress = async (userId, data) => {
  const customer = await Customer.findOne({ userId });
  if (!customer) throw notFound('Customer profile not found');

  if (data.isDefault) {
    await Address.updateMany({ customerId: customer._id }, { isDefault: false });
  } else {
    // A customer's very first address is always the default, regardless of
    // what was submitted — otherwise they'd have a saved address but
    // nothing selected as default at checkout.
    const existingCount = await Address.countDocuments({ customerId: customer._id });
    if (existingCount === 0) data.isDefault = true;
  }

  return Address.create({ ...data, customerId: customer._id });
};

// Scoped to { _id: addressId, customerId: customer._id } — BOLA-safe, same
// pattern as orderService.getOrderById/cancelOrder: a customer can never
// touch another customer's address by guessing an id.
exports.updateAddress = async (userId, addressId, data) => {
  const customer = await Customer.findOne({ userId });
  if (!customer) throw notFound('Customer profile not found');

  if (data.isDefault) {
    await Address.updateMany({ customerId: customer._id }, { isDefault: false });
  }

  const address = await Address.findOneAndUpdate(
    { _id: addressId, customerId: customer._id },
    data,
    { new: true, runValidators: true }
  );
  if (!address) throw notFound('Address not found');
  return address;
};

exports.deleteAddress = async (userId, addressId) => {
  const customer = await Customer.findOne({ userId });
  if (!customer) throw notFound('Customer profile not found');

  const address = await Address.findOneAndDelete({ _id: addressId, customerId: customer._id });
  if (!address) throw notFound('Address not found');

  // If the deleted address was the default, promote the most recently added
  // remaining one — a customer should never be left with saved addresses
  // but no default silently selected.
  if (address.isDefault) {
    const next = await Address.findOne({ customerId: customer._id }).sort({ createdAt: -1 });
    if (next) {
      next.isDefault = true;
      await next.save();
    }
  }

  return { deleted: true };
};
