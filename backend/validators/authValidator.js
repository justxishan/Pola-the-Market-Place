const { z } = require('zod');

// Auth Redesign Batch F9 — registerSchema, forgotPasswordSchema, and
// resetPasswordSchema were retired here, along with addressSchema/
// bankAccountSchema/passwordRegex above them, which existed solely to back
// registerSchema's farmData/deliveryData/password fields and resetPassword-
// Schema's newPassword field respectively. (orderValidator.js and
// profileValidator.js already keep their own independent addressSchema/
// bankAccountSchema copies — nothing else imported these from here.)
// loginSchema stays: AdminLogin.jsx still authenticates through
// POST /api/auth/login, and Admin is out of scope for this whole roadmap
// (ground rule #2).
const loginSchema = z.object({
  email: z.string().email('Invalid email address format').trim().toLowerCase(),
  password: z.string().min(1, 'Password is required')
});

// Auth Redesign Batch B2. .strict() since these are brand-new endpoints
// with no existing looser convention to match, rather than loginSchema's
// older, non-strict one.
const requestOtpSchema = z.object({
  email: z.string().email('Invalid email address format').trim().toLowerCase()
}).strict();

const verifyOtpSchema = z.object({
  email: z.string().email('Invalid email address format').trim().toLowerCase(),
  otp: z.string().regex(/^\d{6}$/, 'OTP must be a 6-digit code')
}).strict();

const googleAuthSchema = z.object({
  googleToken: z.string().min(1, 'Google token is required')
}).strict();

// Auth Redesign Batch B3, revised in F4. Backs PATCH /api/auth/me
// (ID-01/ID-02/ID-03). termsAccepted uses the same z.literal(true) the
// old registration schema used — it's the one mandatory checkbox, not
// skippable, same as at registration.
//
// F4 callout: every field is optional here (rather than all-required, as
// B3 originally shipped it) because OnboardingCardFlow.jsx's autosave
// commits one ID-* field per card, not the whole identity object at once —
// see 04-implementation-roadmap.md's F4 "Done when." A four-required-key
// `.strict()` object rejects a single-field PATCH from ID-01/ID-02 outright,
// which would have made per-card autosave impossible without this change.
// `.strict()` itself is kept, so an unexpected extra key still fails.
const completeIdentitySchema = z.object({
  firstName: z.string().min(2, 'First name is required').trim().optional(),
  lastName: z.string().min(2, 'Last name is required').trim().optional(),
  mobileNumber: z.string().regex(/^\+?[0-9]{7,15}$/, 'Invalid mobile number format').optional(),
  termsAccepted: z.literal(true, { errorMap: () => ({ message: "Terms and conditions must be accepted" }) }).optional()
}).strict().refine((body) => Object.keys(body).length > 0, {
  message: 'At least one field is required'
});

// Auth Redesign Batch B3. Backs POST /api/auth/select-role (ROLE-01).
// 'Admin' is deliberately absent from this enum — same reasoning as the
// old registration schema's Admin exclusion (see authService.js's F9
// callout) — enforced on this newer endpoint instead. authService.selectRole
// also guards against it directly (SELECTABLE_ROLES) as a service-layer
// belt to this validator's suspenders.
const selectRoleSchema = z.object({
  roleName: z.enum(['Customer', 'Farmer', 'DeliveryPartner'])
}).strict();

module.exports = {
  loginSchema,
  requestOtpSchema, verifyOtpSchema, googleAuthSchema,
  completeIdentitySchema, selectRoleSchema
};
