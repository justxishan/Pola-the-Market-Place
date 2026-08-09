const mongoose = require('mongoose');

const bankAccountSchema = new mongoose.Schema({
  bankName: { type: String, required: true },
  branch: { type: String, required: true },
  accountHolder: { type: String, required: true },
  accountNumber: { type: String, required: true }
}, { _id: false });

const deliveryPartnerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  vehicleType: { type: String, required: true },
  vehicleNumber: { type: String, required: true, unique: true },
  licenseNumber: { type: String, required: true, unique: true },
  licenseExpiry: { type: Date, required: true },
  insuranceDetails: { type: String, required: true },
  yearsOfDrivingExperience: { type: Number, required: true },
  emergencyContact: { type: String, required: true },
  deliveryZones: [{ type: String }],
  preferredWorkingHours: { type: String },
  bankAccount: { type: bankAccountSchema, required: true },
  identityVerificationDocuments: [{ type: String }],
  availabilityStatus: {
    type: String,
    enum: ['Available', 'On_Delivery', 'Offline'],
    default: 'Offline',
    index: true
  },
  averageRating: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('DeliveryPartner', deliveryPartnerSchema);