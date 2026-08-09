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
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const msg = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
      return res.status(401).json({ message: msg });
    }

    const user = await User.findById(decoded.id).populate('roleId');
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }
    if (user.status === 'Inactive' || user.status === 'Banned') {
      return res.status(403).json({ message: 'Account is not active' });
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
