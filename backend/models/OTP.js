const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  otpHash: { 
    type: String, 
    required: true 
  },
  type: {
    type: String,
    enum: ['EMAIL_VERIFICATION', 'PASSWORD_RESET', '2FA'],
    required: true
  },
  retryCount: {
    type: Number,
    default: 0
  },
  expiresAt: {
    type: Date,
    required: true,
    // Automatically deletes the document when the expiration time is reached
    expires: 0 
  }
}, { timestamps: true });

module.exports = mongoose.model('OTP', otpSchema);