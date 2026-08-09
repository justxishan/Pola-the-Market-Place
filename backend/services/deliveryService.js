const DeliveryPartner = require('../models/DeliveryPartner');

const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };

exports.getMyProfile = async (userId) => {
  const partner = await DeliveryPartner.findOne({ userId });
  if (!partner) throw notFound('Delivery partner profile not found');
  return partner;
};

// PUT /api/delivery/me — the "fill in the rest" step after a light registration.
exports.completeProfile = async (userId, data) => {
  const partner = await DeliveryPartner.findOneAndUpdate(
    { userId },
    { ...data, profileComplete: true },
    { new: true, runValidators: true, upsert: false }
  );
  if (!partner) throw notFound('Delivery partner profile not found');
  return partner;
};
