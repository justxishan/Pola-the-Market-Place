const mongoose = require('mongoose');

// Phase 1 / Step 4 (Addresses). Its own collection rather than an array on
// Customer — independent _ids and independent CRUD, and avoids re-writing
// the whole Customer document for every address edit. Field shape matches
// Order.deliveryAddress plus receiverName/phoneNumber/isDefault, mirroring
// what customerAccountMockData.js already documented as the intended shape.
const addressSchema = new mongoose.Schema({
  customerId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
  receiverName: { type: String, required: true, trim: true },
  phoneNumber:  { type: String, required: true, trim: true },
  street:       { type: String, required: true, trim: true },
  city:         { type: String, required: true, trim: true },
  district:     { type: String, required: true, trim: true },
  province:     { type: String, required: true, trim: true },
  postalCode:   { type: String, required: true, trim: true },
  isDefault:    { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Address', addressSchema);
