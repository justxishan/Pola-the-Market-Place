const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// BUG FIX: current OWASP guidance (2026) recommends a bcrypt cost factor of
// 12+ given modern hardware — this was hardcoded to 10 everywhere it was used.
const BCRYPT_SALT_ROUNDS = 12;

exports.hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(BCRYPT_SALT_ROUNDS);
  return bcrypt.hash(password, salt);
};

exports.comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

// Auth Redesign Batch B1. `roleName` is nullable now — a brand-new
// OTP/Google account (User.roleId: null, see models/User.js) needs a valid
// session token before it has picked a role, so it can reach ROLE-01 while
// authenticated. jwt.sign already serializes `roleName: null` with no code
// change required; the default param below just makes that contract
// explicit for any caller that omits the second argument entirely, rather
// than leaving it implicit. authMiddleware.protect (unchanged this batch)
// already treats a falsy req.roleName as "not authorized" via authorize(),
// which is exactly the behavior a no-role-yet account should get outside
// the identity/role-selection endpoints B3 adds.
exports.generateToken = (id, roleName = null) => {
  // Explicit `algorithm` here matches the explicit `algorithms` allowlist
  // added to jwt.verify() in authMiddleware.protect — belt-and-suspenders
  // against algorithm confusion, and keeps both sides of the JWT contract
  // stated in one obvious place instead of relying on the jsonwebtoken
  // library default staying HS256 forever.
  return jwt.sign({ id, roleName }, process.env.JWT_SECRET, {
    expiresIn: '7d',
    algorithm: 'HS256'
  });
};
