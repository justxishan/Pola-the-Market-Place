const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  country: { type: String },
  state: { type: String },
  city: { type: String },
  postalCode: { type: String },
  streetAddress: { type: String }
}, { _id: false });

const userSchema = new mongoose.Schema({
  // Auth Redesign Batch B1. Deliberately nullable (not required) rather than
  // pointing at a literal "Unassigned" Role row. Reasoning: Role.roleName's
  // enum stays exactly the four real, sub-profile-bearing roles (Admin/
  // Customer/Farmer/DeliveryPartner) with no placeholder sentinel to seed or
  // migrate around — "does this account have a role yet" becomes a plain
  // `!user.roleId` check everywhere it's asked (authService.getSessionState
  // in B3, authMiddleware, etc.) instead of a lookup to compare against a
  // sentinel ObjectId. A brand-new OTP/Google account (B2) is created with
  // roleId: null and gets one assigned the first time it hits ROLE-01
  // (B3's selectRole).
  roleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role',
    default: null,
    index: true // Added index for faster role-based queries
  },
  username: { type: String, required: true, unique: true, trim: true, lowercase: true },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
  // Auth Redesign Batch B1. Optional — a passwordless account created via
  // email OTP or Google (B2) never sets this. Every existing password-based
  // caller (registerUser, the admin seed script, the current /auth/login
  // path) is unaffected: they already supply a hashed password on
  // User.create, and Mongoose only enforces `required` when a field is
  // actually missing. Guarding loginUser's comparePassword(password,
  // user.password) against a null password is a B2/B3-endpoint concern —
  // this batch only makes the schema able to hold the value, it doesn't
  // touch any route or controller.
  password: { type: String, default: null },
  mobileNumber: { type: String, required: true },
  alternatePhone: { type: String, default: null },
  dateOfBirth: { type: Date, default: null },
  gender: { 
    type: String, 
    enum: ['Male', 'Female', 'Other', 'Prefer_not_to_say'], 
    default: 'Prefer_not_to_say' 
  },
  preferredLanguage: { type: String, default: 'English' },
  // Optional at registration now — not required. Real delivery addresses are
  // managed per-order (Order.deliveryAddress) and via the account AddressList,
  // so forcing one address at signup was redundant.
  address: { type: addressSchema },
  profilePicture: { type: String, default: '' },
  termsAccepted: { type: Boolean, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Active', 'Suspended'],
    default: 'Active',
    index: true
  },
  emailVerified: { type: Boolean, default: false },
  lastLogin: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
