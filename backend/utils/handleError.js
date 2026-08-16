// Cleanup Phase 1. Every controller's HTTP error response, in one place —
// was previously the identical 3-line block redefined locally in 10
// controller files, plus inlined by hand 4 more times inside
// authController.js's individual handlers.
const handleError = (res, error) => {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({ message: error.message || 'Server error', error: error.message });
};

module.exports = handleError;
