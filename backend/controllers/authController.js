const authService = require('../services/authService');
const handleError = require('../utils/handleError');

// Auth Redesign Batch F9 — registerUser, forgotPassword, and resetPassword
// controller functions were retired here (their only frontend callers were
// deleted in this same batch). loginUser stays: AdminLogin.jsx still signs
// in through POST /api/auth/login, and Admin is out of scope for this whole
// roadmap (ground rule #2). Note that authService.registerUser itself (the
// function, not this HTTP wrapper) also stays — adminService.createAdmin
// calls it directly to create additional admin accounts.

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

// Auth Redesign Batch B2 — passwordless front door.

// @desc    Request a passwordless sign-in OTP for the given email
// @route   POST /api/auth/request-otp
// @access  Public
exports.requestOtp = async (req, res) => {
  try {
    const result = await authService.requestLoginOtp(req.body.email);
    res.json(result);
  } catch (error) { handleError(res, error); }
};

// @desc    Verify a passwordless sign-in OTP and issue a session
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const result = await authService.verifyLoginOtp(email, otp);
    res.json({ message: 'Sign-in successful', ...result });
  } catch (error) { handleError(res, error); }
};

// @desc    Sign in (or sign up) using a Google ID token
// @route   POST /api/auth/google
// @access  Public
exports.googleAuth = async (req, res) => {
  try {
    const result = await authService.authenticateWithGoogle(req.body.googleToken);
    res.json({ message: 'Sign-in successful', ...result });
  } catch (error) { handleError(res, error); }
};

// Auth Redesign Batch B3 — identity completion & role selection. Every
// handler below sits behind `protect` only (no `authorize`) in
// authRoutes.js — an authenticated-but-incomplete account (no identity,
// no role yet) has to be able to call these.

// @desc    Complete name/phone/terms for the authenticated account
// @route   PATCH /api/auth/me
// @access  Private
exports.completeIdentity = async (req, res) => {
  try {
    const result = await authService.completeIdentity(req.user._id, req.body);
    res.json({ message: 'Identity updated', ...result });
  } catch (error) { handleError(res, error); }
};

// @desc    Select a role and create its sub-profile
// @route   POST /api/auth/select-role
// @access  Private
exports.selectRole = async (req, res) => {
  try {
    const result = await authService.selectRole(req.user._id, req.body.roleName);
    res.json({ message: 'Role selected', ...result });
  } catch (error) { handleError(res, error); }
};

// @desc    Get the current session's resume state
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const result = await authService.getSessionState(req.user._id);
    res.json(result);
  } catch (error) { handleError(res, error); }
};
