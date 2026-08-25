const express = require('express');
const router = express.Router();
const {
  loginUser,
  requestOtp, verifyOtp, googleAuth,
  completeIdentity, selectRole, getMe
} = require('../controllers/authController');
const validateRequest = require('../middlewares/validateRequest');
const { protect } = require('../middlewares/authMiddleware');
const {
  loginSchema,
  requestOtpSchema, verifyOtpSchema, googleAuthSchema,
  completeIdentitySchema, selectRoleSchema
} = require('../validators/authValidator');

// Validation middleware runs BEFORE the controller
// Auth Redesign Batch F9 — POST /register, /forgot-password, and
// /reset-password were retired here (their only frontend callers —
// CustomerLogin/CustomerRegister/SupplyLogin/SupplyRegister/ForgotPassword/
// ResetPassword — were deleted in this same batch). POST /login stays:
// AdminLogin.jsx authenticates through this same endpoint and Admin is
// explicitly out of scope for this whole roadmap (ground rule #2), so this
// route — and authService.loginUser below — can't be removed without
// breaking Admin sign-in.
//
// No IP-based rate limiting on any route in this file — authLimiter was
// removed project-wide (see server.js). No IP gets blocked here anymore.
router.post('/login', validateRequest(loginSchema), loginUser);

// Auth Redesign Batch B2 — passwordless front door (AUTH-01/02/03).
router.post('/request-otp', validateRequest(requestOtpSchema), requestOtp);
router.post('/verify-otp', validateRequest(verifyOtpSchema), verifyOtp);
router.post('/google', validateRequest(googleAuthSchema), googleAuth);

// Auth Redesign Batch B3 — identity completion & role selection (ID-01..03,
// ROLE-01). `protect` only, deliberately no `authorize`: an authenticated
// account with no identity/role yet must still be able to reach these —
// authorize() would reject its null req.roleName before it ever gets one.
router.patch('/me', protect, validateRequest(completeIdentitySchema), completeIdentity);
router.post('/select-role', protect, validateRequest(selectRoleSchema), selectRole);
router.get('/me', protect, getMe);

module.exports = router;
