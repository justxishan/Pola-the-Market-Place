const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verifies JWT, loads the user, attaches req.user + req.roleName
exports.protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      // BUG FIX: pin the allowed algorithm explicitly. Without an
      // `algorithms` allowlist, jwt.verify() will accept a token signed
      // with ANY algorithm (including 'none' on older jsonwebtoken
      // versions, or an attacker-supplied alg swapped in), which is the
      // classic JWT "algorithm confusion" attack. generateToken() in
      // authUtils.js always signs with HS256, so that's the only one we
      // should ever accept here.
      decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch (err) {
      const msg = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
      return res.status(401).json({ message: msg });
    }

    const user = await User.findById(decoded.id).populate('roleId');
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }
    // BUG FIX: User.status's actual enum is ['Pending', 'Active', 'Suspended']
    // (see models/User.js). The old check compared against 'Inactive' and
    // 'Banned', neither of which exist on the schema, so this branch could
    // never fire — meanwhile 'Suspended', the one status that should
    // actually block login, was never checked at all.
    if (user.status === 'Suspended') {
      return res.status(403).json({ message: 'Your account has been suspended. Please contact support.' });
    }

    req.user = user;
    req.roleName = decoded.roleName;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Auth check failed', error: error.message });
  }
};

// Usage: router.post('/products', protect, authorize('Farmer'), ctrl.createProduct)
exports.authorize = (...roles) => (req, res, next) => {
  if (!req.roleName) {
    return res.status(401).json({ message: 'Not authorized' });
  }
  if (!roles.includes(req.roleName)) {
    return res.status(403).json({ message: `Role '${req.roleName}' is not permitted to do this` });
  }
  next();
};
