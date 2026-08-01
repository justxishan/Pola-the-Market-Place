const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      // Parses and strips unknown fields automatically if strict
      schema.parse(req.body);
      next();
    } catch (error) {
      return res.status(400).json({
        message: 'Data validation failed',
        errors: error.errors.map(err => ({ field: err.path[0], message: err.message }))
      });
    }
  };
};

module.exports = validateRequest;