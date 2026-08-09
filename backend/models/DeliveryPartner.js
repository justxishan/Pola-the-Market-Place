const mongoose = require('mongoose');

const bankAccountSchema = new mongoose.Schema({
  bankName: { type: String, required: true },
  branch: { type: String, required: true },
  accountHolder: { type: String, required: true },
  accountNumber: { type: String, required: true }
}, { _id: false });

const deliveryPartnerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  vehicleType: { type: String },
  // sparse: true — same reasoning as Farmer.nationalId: lets multiple partners
  // register without one of these before hitting the unique-index collision.
  vehicleNumber: { type: String, unique: true, sparse: true },
  licenseNumber: { type: String, unique: true, sparse: true },
  licenseExpiry: { type: Date },
  insuranceDetails: { type: String },
  yearsOfDrivingExperience: { type: Number, default: 0 },
  emergencyContact: { type: String },
  deliveryZones: [{ type: String }],
  preferredWorkingHours: { type: String },
  bankAccount: { type: bankAccountSchema },
  identityVerificationDocuments: [{ type: String }],
  availabilityStatus: {
    type: String,
    enum: ['Available', 'On_Delivery', 'Offline'],
    default: 'Offline',
    index: true
  },
  // See Farmer.profileComplete for the reasoning behind defaulting to true.
  profileComplete: { type: Boolean, default: true },
  averageRating: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('DeliveryPartner', deliveryPartnerSchema);
