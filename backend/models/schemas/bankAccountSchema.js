const mongoose = require('mongoose');

// Cleanup Phase 3. Was independently defined, byte-for-byte identical, in
// both Farmer.js and DeliveryPartner.js — both sub-profiles collect the
// same four bank fields for payouts. `_id: false` since this is always a
// single embedded object on the parent doc, never an array of
// sub-documents, so it doesn't need its own identity.
//
// (The Zod *validator* version of this same shape already lives in one
// shared place — validators/profileValidator.js — this closes the
// matching gap on the models side.)
const bankAccountSchema = new mongoose.Schema({
  bankName: { type: String, required: true },
  branch: { type: String, required: true },
  accountHolder: { type: String, required: true },
  accountNumber: { type: String, required: true }
}, { _id: false });

module.exports = bankAccountSchema;
