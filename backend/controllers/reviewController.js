
const reviewService = require('../services/reviewService');

const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Server error', error: error.message });
};

// @route POST /api/products/:id/reviews (Customer)
exports.createReview = async (req, res) => {
  try {
    const review = await reviewService.createReview(req.user._id, req.params.id, req.body);
    res.status(201).json({ message: 'Review posted', review });
  } catch (error) { handleError(res, error); }
};

// @route GET /api/products/:id/reviews (Public)
exports.getProductReviews = async (req, res) => {
  try {
    const result = await reviewService.getProductReviews(req.params.id, req.query);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// ---------------------------------------------------------------------------
// Batch 5 — Review responses
// ---------------------------------------------------------------------------

// @route POST /api/products/:id/reviews/:reviewId/response (Farmer, owner only)
exports.respondToReview = async (req, res) => {
  try {
    const review = await reviewService.respondToReview(req.user._id, req.params.id, req.params.reviewId, req.body.comment);
    res.status(201).json({ message: 'Response posted', review });
  } catch (error) { handleError(res, error); }
};
