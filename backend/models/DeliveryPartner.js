const mongoose = require('mongoose');
const bankAccountSchema = require('./schemas/bankAccountSchema');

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
  averageRating: { type: Number, default: 0 },
  // Delivery Portal Batch 3. Paired with averageRating to support an
  // incremental running average (newAvg = (oldAvg*oldCount + rating) /
  // (oldCount+1)) each time deliveryService.recordRating fires, instead of
  // re-scanning every one of this partner's Delivered orders on every
  // rating — same incremental-vs-lazy-recompute choice Farmer Batch 7 had
  // to make for Farmer.averageRating, just resolved the other way here
  // since ratings arrive one at a time via a dedicated endpoint rather than
  // needing to be recomputed from a wider read like analyticsService.getOverview.
  ratingCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('DeliveryPartner', deliveryPartnerSchema);