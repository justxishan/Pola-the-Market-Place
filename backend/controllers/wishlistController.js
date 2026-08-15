const wishlistService = require('../services/wishlistService');

const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Server error', error: error.message });
};

// @route GET /api/customer/wishlist (Customer)
exports.getWishlist = async (req, res) => {
  try {
    const products = await wishlistService.listWishlist(req.user._id);
    res.json(products);
  } catch (error) { handleError(res, error); }
};

// @route POST /api/customer/wishlist/:productId (Customer)
exports.addToWishlist = async (req, res) => {
  try {
    await wishlistService.addToWishlist(req.user._id, req.params.productId);
    res.status(200).json({ message: 'Added to wishlist' });
  } catch (error) { handleError(res, error); }
};

// @route DELETE /api/customer/wishlist/:productId (Customer)
exports.removeFromWishlist = async (req, res) => {
  try {
    await wishlistService.removeFromWishlist(req.user._id, req.params.productId);
    res.json({ message: 'Removed from wishlist' });
  } catch (error) { handleError(res, error); }
};
