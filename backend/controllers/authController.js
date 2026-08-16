
const authService = require('../services/authService');
const handleError = require('../utils/handleError');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);

    res.status(201).json({
      message: 'Registration successful',
      ...result
    });
  } catch (error) { handleError(res, error); }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUser(email, password);

    res.json({
      message: 'Login successful',
      ...result
    });
  } catch (error) { handleError(res, error); }
};

// @desc    Request a password-reset OTP for the given email
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
  try {
    const result = await authService.forgotPassword(req.body.email);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @desc    Complete a password reset using the OTP sent by forgot-password
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const result = await authService.resetPassword(email, otp, newPassword);
    res.json(result);
  } catch (error) { handleError(res, error); }
};
