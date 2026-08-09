const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  country: { type: String },
  state: { type: String },
  city: { type: String },
  postalCode: { type: String },
  streetAddress: { type: String }
}, { _id: false });

const userSchema = new mongoose.Schema({
  roleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role',
    required: true,
    index: true // Added index for faster role-based queries
  },
  username: { type: String, required: true, unique: true, trim: true, lowercase: true },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
  password: { type: String, required: true },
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
