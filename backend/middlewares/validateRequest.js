const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      // BUG FIX: schema.parse() returns a NEW, sanitized object — it does
      // NOT mutate req.body in place. The old code called schema.parse()
      // and threw the result away, which silently defeated:
      //   1. Every Zod transform (.trim(), .toLowerCase(), .default(...)),
      //      so e.g. emails weren't actually normalized before hitting the
      //      DB, letting "Test@x.com" and "test@x.com" both register.
      //   2. Unknown-key stripping on every non-`.strict()` schema, so any
      //      extra field a client sent (e.g. verificationStatus, status,
      //      averageRating) passed straight through untouched to whatever
      //      handler spread req.body into a Mongo write — a mass-assignment
      //      hole on every "update my profile" endpoint that isn't
      //      explicitly allow-listing fields downstream.
      // Reassigning the parsed result back onto req.body fixes both.
      req.body = schema.parse(req.body);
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
