// Phase 1 Definition of Done (pola-phase1-customer-portal.md §10) names this
// as the other minimum-bar test alongside cancelOrder — it's a state
// mutation with real security implications (account-enumeration, OTP
// validation) that was previously entirely fake on the frontend.
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const OTP = require('../models/OTP');
const authService = require('../services/authService');
const emailService = require('../services/emailService');
const { hashPassword, comparePassword } = require('../utils/authUtils');

let userCounter = 0;
const uniqueEmail = (label) => `${label}-${++userCounter}@example.com`;

async function makeUser(email, password = 'OldPassw0rd!') {
  const role = await Role.findOneAndUpdate(
    { roleName: 'Customer' },
    { roleName: 'Customer' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return User.create({
    roleId: role._id,
    username: email.split('@')[0],
    firstName: 'Reset',
    lastName: 'Me',
    email,
    password: await hashPassword(password),
    mobileNumber: '0770000002',
    termsAccepted: true
  });
}

// otpService only ever exposes the plaintext OTP inside the email it sends
// (it stores just the bcrypt hash) — spying on emailService.sendEmail and
// pulling the 6-digit code out of the mock HTML body is the only way to get
// it back for the "does a valid OTP actually work" assertion below.
const captureOtpFromNextEmail = () =>
  jest.spyOn(emailService, 'sendEmail').mockImplementation(async ({ html }) => {
    const match = html.match(/font-size: 24px;">(\d{6})</);
    return { success: true, messageId: 'mock-id', __capturedOtp: match ? match[1] : null };
  });

describe('auth forgot/reset password flow', () => {
  beforeAll(async () => {
    await connect();
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
    jest.restoreAllMocks();
  });

  test('returns the same generic message whether or not the email exists (no account enumeration)', async () => {
    jest.spyOn(emailService, 'sendEmail').mockResolvedValue({ success: true, messageId: 'mock-id' });
    const email = uniqueEmail('exists');
    await makeUser(email);

    const realResult = await authService.forgotPassword(email);
    const fakeResult = await authService.forgotPassword('nobody-here@example.com');

    expect(realResult.message).toBe(fakeResult.message);

    // Only the real user should actually have gotten an OTP record.
    const otpCount = await OTP.countDocuments({});
    expect(otpCount).toBe(1);
  });

  test('a valid OTP resets the password, and the old password stops working', async () => {
    const email = uniqueEmail('reset-me');
    const user = await makeUser(email, 'OldPassw0rd!');
    const sendSpy = captureOtpFromNextEmail();

    await authService.forgotPassword(email);
    const sendResult = await sendSpy.mock.results[0].value;
    const otp = sendResult.__capturedOtp;
    expect(otp).toMatch(/^\d{6}$/);

    const result = await authService.resetPassword(email, otp, 'NewPassw0rd!');
    expect(result.message).toMatch(/successful/i);

    const updated = await User.findById(user._id);
    expect(await comparePassword('NewPassw0rd!', updated.password)).toBe(true);
    expect(await comparePassword('OldPassw0rd!', updated.password)).toBe(false);

    // The OTP record is consumed on successful use.
    const remaining = await OTP.countDocuments({ userId: user._id, type: 'PASSWORD_RESET' });
    expect(remaining).toBe(0);
  });

  test('an invalid OTP is rejected and does not change the password', async () => {
    const email = uniqueEmail('reset-fail');
    const user = await makeUser(email, 'OldPassw0rd!');
    jest.spyOn(emailService, 'sendEmail').mockResolvedValue({ success: true, messageId: 'mock-id' });

    await authService.forgotPassword(email);

    await expect(
      authService.resetPassword(email, '000000', 'NewPassw0rd!')
    ).rejects.toMatchObject({ statusCode: 400 });

    const unchanged = await User.findById(user._id);
    expect(await comparePassword('OldPassw0rd!', unchanged.password)).toBe(true);
  });

  test('resetting for a non-existent email fails the same way as a bad OTP (no enumeration)', async () => {
    await expect(
      authService.resetPassword('nobody-here@example.com', '123456', 'NewPassw0rd!')
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});
