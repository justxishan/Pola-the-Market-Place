const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  loyaltyPoints: { type: Number, default: 0 },
  preferredLanguage: { type: String, default: 'English' },
  // Auth Redesign Batch B4 (CUS-11 — "how you'll pay"). A preference, not a
  // card-capture form, per §19's free-tier-only constraint: COD needs no
  // reference at all; BANK_TRANSFER stores a plain reference for the
  // customer's own records, never anything resembling a stored card.
  paymentPreference: {
    method: { type: String, enum: ['COD', 'BANK_TRANSFER'] },
    reference: {
      bankName: { type: String },
      branch: { type: String },
      accountHolder: { type: String },
      accountNumber: { type: String }
    }
  },
  // Auth Redesign Batch F6 — CUS-01..03 personalization cards. Cosmetic
  // preference signal only (never blocks onboarding); each field is saved
  // independently as its own card is answered or skipped, via PATCH
  // /api/customer/me.
  buysFor: { type: String, enum: ['produce', 'dairy', 'grains'] },
  householdSize: { type: Number },
  deliveryDays: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
