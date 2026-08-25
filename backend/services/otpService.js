const crypto = require('crypto');
const OTP = require('../models/OTP');
const emailService = require('./emailService');
const { hashPassword, comparePassword } = require('../utils/authUtils');

const MAX_RETRIES = 3;
const OTP_EXPIRATION_MINUTES = 10;

exports.generateAndSendOTP = async (user, type = 'EMAIL_VERIFICATION') => {
  // 1. Delete any existing OTPs for this user & type to prevent spam
  await OTP.deleteMany({ userId: user._id, type });

  // 2. Generate a 6-digit numeric OTP
  const plainOtp = crypto.randomInt(100000, 999999).toString();

  // 3. Hash the OTP using existing bcrypt utility
  const otpHash = await hashPassword(plainOtp);

  // 4. Calculate expiration
  const expiresAt = new Date(Date.now() + OTP_EXPIRATION_MINUTES * 60 * 1000);

  // 5. Store in DB
  await OTP.create({
    userId: user._id,
    otpHash,
    type,
    expiresAt
  });

  // 6. Send via Email Gateway (Currently mocked by default)
  // Auth Redesign Batch B2. 'LOGIN' (added to the type enum in B1) is the
  // passwordless sign-in code (AUTH-02/AUTH-03) — same generic send/verify
  // machinery as PASSWORD_RESET below, just with copy that doesn't assume
  // the recipient already has a name on file (a brand-new OTP account
  // doesn't yet — see authService.findOrCreateBareUser).
  const isLogin = type === 'LOGIN';
  await emailService.sendEmail({
    to: user.email,
    subject: isLogin ? 'Your Pola Sign-in Code' : 'Your Pola Security Code',
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>${isLogin ? 'Sign in to Pola' : 'Pola Security Verification'}</h2>
        <p>Hello${isLogin ? '' : ` ${user.firstName}`},</p>
        <p>Your one-time password (OTP) is: <strong style="font-size: 24px;">${plainOtp}</strong></p>
        <p>This code will expire in ${OTP_EXPIRATION_MINUTES} minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `
  });

  return { success: true, message: 'OTP sent successfully' };
};

exports.verifyOTP = async (userId, plainOtp, type = 'EMAIL_VERIFICATION') => {
  const otpRecord = await OTP.findOne({ userId, type });

  if (!otpRecord) {
    throw new Error('OTP expired or not found. Please request a new one.');
  }

  // BUG FIX: don't rely solely on MongoDB's TTL index (`expires: 0` on
  // OTP.expiresAt in models/OTP.js) to enforce expiry. MongoDB's TTL
  // background sweep runs on its own interval (roughly every 60 seconds)
  // and the docs are explicit that deletion is not guaranteed to happen the
  // instant a document expires — so an OTP that has technically expired can
  // still exist (and still verify successfully) for up to that window.
  // Checking the timestamp explicitly closes that gap regardless of when
  // Mongo's background sweep actually runs.
  if (otpRecord.expiresAt.getTime() < Date.now()) {
    await OTP.deleteOne({ _id: otpRecord._id });
    throw new Error('OTP expired or not found. Please request a new one.');
  }

  if (otpRecord.retryCount >= MAX_RETRIES) {
    await OTP.deleteOne({ _id: otpRecord._id });
    throw new Error('Maximum verification attempts exceeded. Please request a new OTP.');
  }

  // Use the existing bcrypt compare utility
  const isValid = await comparePassword(plainOtp, otpRecord.otpHash);

  if (!isValid) {
    // Increment retry count
    otpRecord.retryCount += 1;
    await otpRecord.save();

    const attemptsLeft = MAX_RETRIES - otpRecord.retryCount;
    throw new Error(`Invalid OTP. You have ${attemptsLeft} attempts remaining.`);
  }

  // Verification successful, delete the OTP record
  await OTP.deleteOne({ _id: otpRecord._id });
  return true;
};