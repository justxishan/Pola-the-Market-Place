
const deliveryService = require('../services/deliveryService');
const handleError = require('../utils/handleError');

// @route GET /api/delivery/me (DeliveryPartner)
exports.getMyProfile = async (req, res) => {
  try {
    const partner = await deliveryService.getMyProfile(req.user._id);
    res.json(partner);
  } catch (error) { handleError(res, error); }
};

// @route PUT /api/delivery/me (DeliveryPartner) — completes the profile after light registration
exports.completeProfile = async (req, res) => {
  try {
    const partner = await deliveryService.completeProfile(req.user._id, req.body);
    res.json({ message: 'Profile completed', partner });
  } catch (error) { handleError(res, error); }
};
