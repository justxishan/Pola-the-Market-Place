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
    // Auth Redesign Batch B1. 'LOGIN' added for the passwordless sign-in
    // flow (01-authentication-flow.md AUTH-02/AUTH-03). B2 wires the actual
    // request/verify endpoints against this type; this batch only makes the
    // schema able to hold it.
    enum: ['EMAIL_VERIFICATION', 'PASSWORD_RESET', '2FA', 'LOGIN'],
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
