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

exports.generateToken = (id, roleName) => {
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
