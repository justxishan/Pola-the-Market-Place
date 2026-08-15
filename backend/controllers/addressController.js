const addressService = require('../services/addressService');

const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Server error', error: error.message });
};

// @route GET /api/customer/addresses (Customer)
exports.listAddresses = async (req, res) => {
  try {
    const addresses = await addressService.listAddresses(req.user._id);
    res.json(addresses);
  } catch (error) { handleError(res, error); }
};

// @route POST /api/customer/addresses (Customer)
exports.createAddress = async (req, res) => {
  try {
    const address = await addressService.createAddress(req.user._id, req.body);
    res.status(201).json({ message: 'Address added', address });
  } catch (error) { handleError(res, error); }
};

// @route PUT /api/customer/addresses/:id (Customer, owner only)
exports.updateAddress = async (req, res) => {
  try {
    const address = await addressService.updateAddress(req.user._id, req.params.id, req.body);
    res.json({ message: 'Address updated', address });
  } catch (error) { handleError(res, error); }
};

// @route DELETE /api/customer/addresses/:id (Customer, owner only)
exports.deleteAddress = async (req, res) => {
  try {
    await addressService.deleteAddress(req.user._id, req.params.id);
    res.json({ message: 'Address removed' });
  } catch (error) { handleError(res, error); }
};
