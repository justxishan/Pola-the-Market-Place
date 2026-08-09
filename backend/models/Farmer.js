const mongoose = require('mongoose');

const bankAccountSchema = new mongoose.Schema({
  bankName: { type: String, required: true },
  branch: { type: String, required: true },
  accountHolder: { type: String, required: true },
  accountNumber: { type: String, required: true }
}, { _id: false });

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
  // Whether the farmer has filled in farm/banking details past the light
  // registration step. Defaults to true so already-seeded/demo farmers with
  // full data aren't retroactively blocked — registerUser() explicitly sets
  // this to false for new light registrations.
  profileComplete: { type: Boolean, default: true },
  totalSales: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Farmer', farmerSchema);
