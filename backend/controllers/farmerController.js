const farmerService = require('../services/farmerService');

const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Server error', error: error.message });
};

// @route GET /api/farmers/me (Farmer)
exports.getMyProfile = async (req, res) => {
  try {
    const farmer = await farmerService.getMyProfile(req.user._id);
    res.json(farmer);
  } catch (error) { handleError(res, error); }
};

// @route PUT /api/farmers/me (Farmer) — completes the profile after light registration
exports.completeProfile = async (req, res) => {
  try {
    const farmer = await farmerService.completeProfile(req.user._id, req.body);
    res.json({ message: 'Profile completed', farmer });
  } catch (error) { handleError(res, error); }
};
