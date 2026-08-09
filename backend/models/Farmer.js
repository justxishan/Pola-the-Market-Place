const mongoose = require('mongoose');

const bankAccountSchema = new mongoose.Schema({
  bankName: { type: String, required: true },
  branch: { type: String, required: true },
  accountHolder: { type: String, required: true },
  accountNumber: { type: String, required: true }
}, { _id: false });

const farmerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  farmName: { type: String, required: true },
  farmRegistrationNumber: { type: String },
  farmAddress: { type: String, required: true },
  farmSize: { type: String, required: true }, // e.g., "5 Acres"
  farmingType: { type: String, required: true }, // e.g., "Organic", "Conventional"
  cropCategories: [{ type: String }],
  yearsOfExperience: { type: Number, required: true },
  bankAccount: { type: bankAccountSchema, required: true },
  nationalId: { type: String, required: true, unique: true },
  taxId: { type: String },
  emergencyContact: { type: String, required: true },
  verificationDocuments: [{ type: String }], // URLs to documents
  verificationStatus: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending',
    index: true
  },
  totalSales: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Farmer', farmerSchema);