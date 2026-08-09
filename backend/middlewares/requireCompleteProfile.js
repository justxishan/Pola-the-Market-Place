const Farmer = require('../models/Farmer');
const DeliveryPartner = require('../models/DeliveryPartner');

// Usage: router.post('/products', protect, authorize('Farmer'), requireCompleteProfile, ctrl.createProduct)
// Relies on req.user and req.roleName being set by `protect`, so it must be
// placed after protect (and after authorize, though order between those two
// doesn't matter).
module.exports = async (req, res, next) => {
  try {
    let profile = null;

    if (req.roleName === 'Farmer') {
      profile = await Farmer.findOne({ userId: req.user._id });
    } else if (req.roleName === 'DeliveryPartner') {
      profile = await DeliveryPartner.findOne({ userId: req.user._id });
    } else {
      // This gate doesn't apply to other roles — let them through.
      return next();
    }

    if (!profile) {
      return res.status(404).json({ message: `${req.roleName} profile not found` });
    }

    if (profile.profileComplete === false) {
      return res.status(403).json({
        message: 'Please complete your profile before doing this — fill in your farm/vehicle and payout details first.',
        code: 'PROFILE_INCOMPLETE'
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: 'Profile check failed', error: error.message });
  }
};
