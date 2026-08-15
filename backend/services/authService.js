const User = require('../models/User');
const Role = require('../models/Role');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const DeliveryPartner = require('../models/DeliveryPartner');
const Admin = require('../models/Admin');
const { hashPassword, comparePassword, generateToken } = require('../utils/authUtils');
const otpService = require('./otpService');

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
    const error = new Error('User already exists with this email or username');
    error.statusCode = 400;
    throw error;
  }

  const role = await Role.findOne({ roleName });
  if (!role) {
    const error = new Error(`Role '${roleName}' does not exist`);
    error.statusCode = 400;
    throw error;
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

exports.loginUser = async (email, password) => {
  const user = await User.findOne({ email }).populate('roleId');
  if (!user) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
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

// Phase 1 / Step 3 (Forgot/Reset Password).
// Always returns the same generic result whether or not the email exists —
// otpService.generateAndSendOTP is only called when a user is actually
// found, but the caller (and therefore the API response) can't tell the
// difference, so an attacker can't use this endpoint to enumerate accounts.
exports.forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  if (user) {
    await otpService.generateAndSendOTP(user, 'PASSWORD_RESET');
  }
  return { message: 'If an account exists for this email, a reset code has been sent.' };
};

exports.resetPassword = async (email, otp, newPassword) => {
  const user = await User.findOne({ email });
  if (!user) {
    // Same shape/status as an invalid-OTP failure below — don't let a
    // non-existent email produce a distinguishably different error.
    const error = new Error('Invalid or expired code. Please request a new one.');
    error.statusCode = 400;
    throw error;
  }

  // otpService.verifyOTP throws plain Errors without a statusCode (they're
  // user-facing validation failures — wrong code, too many attempts, expired
  // — not server errors), so give them one here.
  try {
    await otpService.verifyOTP(user._id, otp, 'PASSWORD_RESET');
  } catch (error) {
    error.statusCode = error.statusCode || 400;
    throw error;
  }

  user.password = await hashPassword(newPassword);
  await user.save();

  return { message: 'Password reset successful. You can now log in with your new password.' };
};
