const User = require('../models/User');
const Role = require('../models/Role');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const DeliveryPartner = require('../models/DeliveryPartner');
const Admin = require('../models/Admin');
const { OAuth2Client } = require('google-auth-library');
const { hashPassword, comparePassword, generateToken } = require('../utils/authUtils');
const otpService = require('./otpService');
const { badRequest, unauthorized, notFound } = require('../utils/httpErrors');

// Registration no longer requires a username field on the form. If one wasn't
// given, derive it from the email and make sure it's unique.
const generateUsername = async (email) => {
  const base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
  let candidate = base;
  let suffix = 0;
  // Practically this loop runs 0-1 times; the suffix only kicks in on a collision.
  while (await User.findOne({ username: candidate })) {
    suffix += 1;
    candidate = `${base}${suffix}`;
  }
  return candidate;
};

// Farmers/DeliveryPartners created via the light registration flow start with
// profileComplete: false (regardless of the model's own default), so they're
// funneled through the profile-completion step before they can use
// role-specific "special functions" like posting a product.
//
// Auth Redesign Batch F9 callout: the public POST /api/auth/register route
// that used to call this was retired in this batch (its only frontend
// callers — CustomerRegister/SupplyRegister — were deleted in the same
// batch). This function itself stays: adminService.createAdmin calls it
// directly (not through that now-removed route) to create additional admin
// accounts.
exports.registerUser = async (userData) => {
  // Destructure the new enterprise schema fields
  const { 
    roleName, username, firstName, lastName, email, mobileNumber, 
    alternatePhone, password, dateOfBirth, gender, preferredLanguage, 
    address, termsAccepted, farmData, deliveryData 
  } = userData;

  const orConditions = [{ email }];
  if (username) orConditions.push({ username });
  const userExists = await User.findOne({ $or: orConditions });
  if (userExists) {
    throw badRequest('User already exists with this email or username');
  }

  const role = await Role.findOne({ roleName });
  if (!role) {
    throw badRequest(`Role '${roleName}' does not exist`);
  }

  const hashedPassword = await hashPassword(password);
  const finalUsername = username || await generateUsername(email);

  // Create base User with all new fields
  const user = await User.create({
    roleId: role._id, username: finalUsername, firstName, lastName, email,
    password: hashedPassword, mobileNumber, alternatePhone,
    dateOfBirth: dateOfBirth || null, gender, preferredLanguage,
    address, termsAccepted
  });

  // Create Sub-Profiles dynamically based on provided enterprise data.
  // farmData/deliveryData may be entirely absent now — that's expected.
  let profileComplete = true;
  if (roleName === 'Customer') {
    await Customer.create({ userId: user._id });
  } else if (roleName === 'Farmer') {
    await Farmer.create({ userId: user._id, ...(farmData || {}), profileComplete: false });
    profileComplete = false;
  } else if (roleName === 'DeliveryPartner') {
    await DeliveryPartner.create({ userId: user._id, ...(deliveryData || {}), profileComplete: false });
    profileComplete = false;
  } else if (roleName === 'Admin') {
    await Admin.create({ userId: user._id, department: 'General Administration' });
  }

  const token = generateToken(user._id, role.roleName);

  return {
    token,
    user: {
      id: user._id, firstName: user.firstName, lastName: user.lastName,
      email: user.email, role: role.roleName, profileComplete
    }
  };
};

// Auth Redesign Batch F9 callout: AdminLogin.jsx still authenticates
// through this function via POST /api/auth/login — Admin has no separate
// login route — so it and the route calling it stay exactly as before
// (ground rule #2: Admin is untouched, always).
exports.loginUser = async (email, password) => {
  const user = await User.findOne({ email }).populate('roleId');
  if (!user) {
    throw unauthorized('Invalid credentials');
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw unauthorized('Invalid credentials');
  }

  user.lastLogin = new Date();
  await user.save();

  const roleName = user.roleId.roleName;
  const token = generateToken(user._id, roleName);

  // Surface profileComplete so the frontend knows whether to show the
  // "complete your profile" gate right after login.
  let profileComplete = true;
  if (roleName === 'Farmer') {
    const farmer = await Farmer.findOne({ userId: user._id });
    profileComplete = farmer ? farmer.profileComplete : false;
  } else if (roleName === 'DeliveryPartner') {
    const partner = await DeliveryPartner.findOne({ userId: user._id });
    profileComplete = partner ? partner.profileComplete : false;
  }

  return {
    token,
    user: {
      id: user._id, firstName: user.firstName, lastName: user.lastName,
      email: user.email, role: roleName, profileComplete
    }
  };
};

// ---------------------------------------------------------------------------
// Auth Redesign Batch B2/B3 — passwordless front door + identity/role
// completion. Additive since B2/B3 shipped: /auth/register and /auth/login
// above were left untouched until F9's cutover (roadmap ground rule #3).
//
// F9 callout: /auth/register, /auth/forgot-password, and /auth/reset-password
// (and their authService functions forgotPassword/resetPassword) were
// retired in this batch — their only frontend callers (CustomerRegister,
// SupplyRegister, ForgotPassword, ResetPassword) were deleted in the same
// batch. registerUser above is the one exception: the function itself
// stays, because adminService.createAdmin calls it directly (not through
// the now-removed public route) to create additional admin accounts.
// loginUser also stays, function and route both: AdminLogin.jsx still
// authenticates through POST /api/auth/login, and Admin is explicitly out
// of scope for this whole roadmap (ground rule #2).
// ---------------------------------------------------------------------------

// A brand-new OTP/Google account has no name/phone/role yet, but B1
// deliberately left User.firstName/lastName/mobileNumber/termsAccepted
// `required` (see that model's own comments) — only `password` and
// `roleId` became optional. These placeholders exist purely to satisfy
// that schema requirement and are never shown to the caller: every
// response built via buildSessionState/buildSessionResult below reports
// firstName/lastName as null (and role as null, since roleId is genuinely
// null) until B3's completeIdentity/selectRole overwrite them with what
// the person actually enters. `termsAccepted` doubles as the "has this
// account finished identity completion?" flag — it's false only on a bare
// account, and the only place that ever flips it to true is
// completeIdentity, exactly the field ID-03 (03-authentication-screens.md)
// already writes `true` to.
const PLACEHOLDER_FIRST_NAME = 'New';
const PLACEHOLDER_LAST_NAME = 'User';
const PLACEHOLDER_MOBILE = '0000000000';

// Roles selectable via B3's select-role endpoint. Deliberately excludes
// 'Admin' even though Role's own enum allows it — same reasoning the old
// public /auth/register path used to enforce before F9 retired it (Admin
// can only be created via seedAdmin.js's CLI bootstrap or the protected
// POST /api/admin/users endpoint, never self-service). The route-level
// Zod schema (selectRoleSchema) already enforces this; this is the
// service-layer belt to that validator's suspenders, so a direct call to
// selectRole can't bypass it.
const SELECTABLE_ROLES = ['Customer', 'Farmer', 'DeliveryPartner'];

const findOrCreateBareUser = async (email) => {
  let user = await User.findOne({ email });
  if (user) return user;

  const username = await generateUsername(email);
  return User.create({
    roleId: null,
    username,
    firstName: PLACEHOLDER_FIRST_NAME,
    lastName: PLACEHOLDER_LAST_NAME,
    email,
    mobileNumber: PLACEHOLDER_MOBILE,
    termsAccepted: false
  });
};

// Shared by every B2/B3 function that returns session/user info, so
// "what does an incomplete account look like to the outside world" is
// decided in exactly one place.
const buildSessionState = async (user) => {
  const hasIdentity = user.termsAccepted === true;
  const role = user.roleId ? await Role.findById(user.roleId) : null;

  let profileComplete = false;
  if (role) {
    if (role.roleName === 'Customer') {
      profileComplete = true;
    } else if (role.roleName === 'Farmer') {
      const farmer = await Farmer.findOne({ userId: user._id });
      profileComplete = farmer ? farmer.profileComplete : false;
    } else if (role.roleName === 'DeliveryPartner') {
      const partner = await DeliveryPartner.findOne({ userId: user._id });
      profileComplete = partner ? partner.profileComplete : false;
    }
  }

  return {
    hasIdentity,
    hasRole: !!role,
    role,
    firstName: hasIdentity ? user.firstName : null,
    lastName: hasIdentity ? user.lastName : null,
    profileComplete
  };
};

// Mirrors registerUser/loginUser's existing `{ token, user: {...} }` shape
// exactly, so F2's AuthContext doesn't need a separate code path for
// passwordless logins.
const buildSessionResult = async (user) => {
  const state = await buildSessionState(user);
  const token = generateToken(user._id, state.role ? state.role.roleName : null);

  return {
    token,
    user: {
      id: user._id,
      firstName: state.firstName,
      lastName: state.lastName,
      email: user.email,
      role: state.role ? state.role.roleName : null,
      profileComplete: state.profileComplete
    }
  };
};

// B2 — request a login OTP. Always finds-or-creates the account (an
// existing password-based user can use this too — one email, one account,
// regardless of which method it was ever accessed with), so this never
// reveals whether the email was already registered.
exports.requestLoginOtp = async (email) => {
  const user = await findOrCreateBareUser(email);
  await otpService.generateAndSendOTP(user, 'LOGIN');
  return { message: 'A sign-in code has been sent to your email.' };
};

// B2 — verify a login OTP and issue a session.
exports.verifyLoginOtp = async (email, otp) => {
  const user = await User.findOne({ email });
  if (!user) {
    // Same shape as a wrong-code failure below — requestLoginOtp always
    // creates the account first, so reaching verify for an email with no
    // account at all is already an anomaly; don't let it look different
    // from "wrong code" and become an enumeration oracle.
    throw badRequest('Invalid or expired code. Please request a new one.');
  }

  // otpService.verifyOTP throws plain Errors without a statusCode — give
  // it one here.
  try {
    await otpService.verifyOTP(user._id, otp, 'LOGIN');
  } catch (error) {
    error.statusCode = error.statusCode || 400;
    throw error;
  }

  user.lastLogin = new Date();
  await user.save();

  return buildSessionResult(user);
};

// B2 — sign in (or sign up) using a Google ID token. AUTH-01's "Continue
// with Google" button hands this the ID token straight from Google's own
// sign-in widget; verifyIdToken does the server-side signature/audience
// check so nothing here has to trust the client's claims about who they are.
exports.authenticateWithGoogle = async (googleToken) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    // Fails loudly instead of letting OAuth2Client run with an
    // undefined audience, which always rejects every token with the
    // same generic "invalid token" error below — masking a config
    // problem as a token problem.
    throw unauthorized('Google sign-in is not configured on the server.');
  }

  const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

  let payload;
  try {
    const ticket = await client.verifyIdToken({
      idToken: googleToken,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    payload = ticket.getPayload();
  } catch (error) {
    // Log the real reason (audience mismatch, expired token, network
    // failure reaching Google, etc.) — the client only ever sees the
    // generic message below, so without this the actual cause is
    // invisible.
    console.error('Google sign-in verification failed:', error.message);
    throw unauthorized('Invalid Google sign-in token.');
  }

  if (!payload || !payload.email || !payload.email_verified) {
    throw unauthorized('Google account email is not verified.');
  }

  // find-or-create by email — the same email arriving via OTP first and
  // Google second (or vice versa) resolves to one account, not two.
  const user = await findOrCreateBareUser(payload.email.toLowerCase());
  user.lastLogin = new Date();
  await user.save();

  return buildSessionResult(user);
};

// B3 — ID-01/ID-02/ID-03: capture name, phone, and terms acceptance for an
// already-authenticated (bare or existing) account. Resubmitting the same
// payload is a plain overwrite with the same values, so this is inherently
// idempotent — safe to call twice with identical data.
//
// F4 callout: `updates` is now a partial object (one key per ID-* card,
// per OnboardingCardFlow.jsx's autosave) rather than always all four —
// paired with the completeIdentitySchema change in authValidator.js. Only
// assign whatever this particular call actually included, so an earlier
// card's save is never blown away by fields a later card hasn't collected
// yet (a naive `{ ...updates }` overwrite would set the other three back
// to `undefined`, which Mongoose would then reject against `required:
// true` on save).
exports.completeIdentity = async (userId, updates) => {
  const user = await User.findById(userId);
  if (!user) {
    throw notFound('User not found');
  }

  if (updates.firstName !== undefined) user.firstName = updates.firstName;
  if (updates.lastName !== undefined) user.lastName = updates.lastName;
  if (updates.mobileNumber !== undefined) user.mobileNumber = updates.mobileNumber;
  if (updates.termsAccepted !== undefined) user.termsAccepted = updates.termsAccepted;
  await user.save();

  return buildSessionResult(user);
};

// B3 — ROLE-01: assign a role and create its sub-profile. A second call
// for an account that already has a role is a no-op (returns the current
// session state instead of erroring or creating a second sub-profile) —
// F5's "never re-appears on subsequent logins" done-when depends on this
// being safe to hit again.
exports.selectRole = async (userId, roleName) => {
  const user = await User.findById(userId);
  if (!user) {
    throw notFound('User not found');
  }

  if (user.roleId) {
    return buildSessionResult(user);
  }

  if (!SELECTABLE_ROLES.includes(roleName)) {
    throw badRequest(`Role '${roleName}' cannot be selected here`);
  }

  const role = await Role.findOne({ roleName });
  if (!role) {
    throw badRequest(`Role '${roleName}' does not exist`);
  }

  user.roleId = role._id;
  await user.save();

  // Same dynamic sub-profile creation registerUser already does — just
  // invoked at this later point instead of at registration time. Admin
  // is deliberately absent: SELECTABLE_ROLES above already rejected it.
  if (roleName === 'Customer') {
    await Customer.create({ userId: user._id });
  } else if (roleName === 'Farmer') {
    await Farmer.create({ userId: user._id, profileComplete: false });
  } else if (roleName === 'DeliveryPartner') {
    await DeliveryPartner.create({ userId: user._id, profileComplete: false });
  }

  return buildSessionResult(user);
};

// B3 — GET /api/auth/me: enough for the frontend to know which screen to
// resume on (no identity / has identity no role / has role incomplete
// profile / fully complete), per F2's routing.
exports.getSessionState = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw notFound('User not found');
  }

  const state = await buildSessionState(user);

  return {
    id: user._id,
    email: user.email,
    firstName: state.firstName,
    lastName: state.lastName,
    hasIdentity: state.hasIdentity,
    hasRole: state.hasRole,
    role: state.role ? state.role.roleName : null,
    profileComplete: state.profileComplete
  };
};
