const Farmer = require('../models/Farmer');

const notFound = (msg) => { const e = new Error(msg); e.statusCode = 404; return e; };

exports.getMyProfile = async (userId) => {
  const farmer = await Farmer.findOne({ userId });
  if (!farmer) throw notFound('Farmer profile not found');
  return farmer;
};

// PUT /api/farmers/me — the "fill in the rest" step after a light registration.
// Validated by farmerProfileSchema, which requires every field, so a
// successful call here always means the profile is genuinely complete.
exports.completeProfile = async (userId, data) => {
  const farmer = await Farmer.findOneAndUpdate(
    { userId },
    { ...data, profileComplete: true },
    { new: true, runValidators: true, upsert: false }
  );
  if (!farmer) throw notFound('Farmer profile not found');
  return farmer;
};
