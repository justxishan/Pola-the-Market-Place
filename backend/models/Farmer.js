
const mongoose = require('mongoose');
const bankAccountSchema = require('./schemas/bankAccountSchema');

const farmerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  farmName: { type: String },
  farmRegistrationNumber: { type: String },
  farmAddress: { type: String },
  farmSize: { type: String }, // e.g., "5 Acres"
  farmingType: { type: String }, // e.g., "Organic", "Conventional"
  cropCategories: [{ type: String }],
  yearsOfExperience: { type: Number, default: 0 },
  bankAccount: { type: bankAccountSchema },
  // sparse: true — without it, Mongo treats every farmer missing a nationalId
  // as having the same "null" value and the 2nd one to register would fail
  // with a duplicate-key error on this unique index.
  nationalId: { type: String, unique: true, sparse: true },
  taxId: { type: String },
  emergencyContact: { type: String },
  verificationDocuments: [{ type: String }], // URLs to documents
  verificationStatus: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending',
    index: true
  },
  // Admin Portal Batch 5 — set by adminService.rejectFarmer alongside
  // verificationStatus -> 'Rejected'. Cleared back to null on a subsequent
  // approval so a farmer's profile never shows a stale reason next to an
  // 'Approved' status.
  verificationRejectionReason: { type: String, default: null },
  // Whether the farmer has filled in farm/banking details past the light
  // registration step. Defaults to true so already-seeded/demo farmers with
  // full data aren't retroactively blocked — registerUser() explicitly sets
  // this to false for new light registrations.
  //
  // Auth Redesign Batch B4: now a *derived* convenience flag rather than one
  // a route sets directly — farmerService's per-section update functions
  // recompute it from the three flags below every time one of them changes,
  // so requireCompleteProfile's own logic (which only ever reads this field)
  // didn't need to change at all.
  profileComplete: { type: Boolean, default: true },
  // Auth Redesign Batch B4 — per-section completion, one flag per
  // independently-saveable/skippable onboarding section (F7). A farmer can
  // finish farm details and bank while leaving verification for later; the
  // dashboard resume banner reads these three directly rather than trying
  // to infer per-section state from profileComplete alone.
  farmDetailsComplete: { type: Boolean, default: false },
  verificationSubmitted: { type: Boolean, default: false },
  bankAccountComplete: { type: Boolean, default: false },
  totalSales: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Farmer', farmerSchema);
