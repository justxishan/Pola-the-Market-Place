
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
  // Auth Redesign Batch B1. Flipped from true to false — flagged as an
  // existing inconsistency in 01-authentication-flow.md §12. Unlike Farmer
  // (which has existing seeded/demo records with full data, so its default
  // stays true and registerUser explicitly overrides to false only for
  // fresh light registrations — see Farmer.profileComplete's own comment),
  // no DeliveryPartner record exists anywhere in this codebase yet:
  // Delivery Partner registration has no frontend entry point at all today.
  // There's nothing "already complete" that a true default would be
  // protecting, so false is simply the correct default here — any
  // DeliveryPartner created without an explicit profileComplete (via the
  // light-registration path, or any future creation path that forgets to
  // set it) now correctly starts as incomplete instead of silently looking
  // done.
  // Auth Redesign Batch B4: same derived-flag treatment as Farmer.profileComplete
  // — deliveryService's per-section update functions recompute this from the
  // two flags below rather than a route setting it directly.
  profileComplete: { type: Boolean, default: false },
  // Auth Redesign Batch B4 — per-section completion (F8's vehicle/license and
  // bank sections, each independently saveable/skippable).
  vehicleDetailsComplete: { type: Boolean, default: false },
  bankAccountComplete: { type: Boolean, default: false },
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
