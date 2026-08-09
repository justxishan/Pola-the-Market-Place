const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  loyaltyPoints: { type: Number, default: 0 },
  preferredLanguage: { type: String, default: 'English' }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);