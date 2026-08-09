const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      // Parses and strips unknown fields automatically if strict
      schema.parse(req.body);
      next();
    } catch (error) {
      // Zod v3 exposes ZodError.errors; Zod v4 renamed it to ZodError.issues.
      // Support both so this doesn't silently break on a version bump again.
      const issues = error.issues || error.errors || [];
      return res.status(400).json({
        message: 'Data validation failed',
        errors: issues.map(err => ({ field: err.path[0], message: err.message }))
      });
    }
  };
};

module.exports = validateRequest;
