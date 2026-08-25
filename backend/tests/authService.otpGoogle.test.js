// Auth Redesign Batch B2. Service-level tests for the passwordless OTP and
// Google front doors (03-authentication-screens.md AUTH-01..03) — same
// model/service-level testing style as User.passwordlessAccount.test.js
// (Batch B1), which explicitly left this coverage for B2/B3. Mocks
// emailService.sendEmail to recover the plaintext OTP (the OTP collection
// only ever stores a bcrypt hash of it) and google-auth-library's
// OAuth2Client so this never calls out to Google's real endpoint.
const mongoMemory = require('./setup/mongoMemory');
const User = require('../models/User');
const OTP = require('../models/OTP');

jest.mock('../services/emailService', () => ({
  sendEmail: jest.fn().mockResolvedValue({ success: true, messageId: 'mock' })
}));

jest.mock('google-auth-library', () => {
  const verifyIdToken = jest.fn();
  return {
    OAuth2Client: jest.fn().mockImplementation(() => ({ verifyIdToken })),
    __mockVerifyIdToken: verifyIdToken
  };
});

const emailService = require('../services/emailService');
const { __mockVerifyIdToken } = require('google-auth-library');
const authService = require('../services/authService');

const extractOtp = () => {
  const { html } = emailService.sendEmail.mock.calls.at(-1)[0];
  return html.match(/(\d{6})/)[1];
};

beforeAll(async () => {
  await mongoMemory.connect();
  process.env.GOOGLE_CLIENT_ID = 'test-google-client-id';
});

afterEach(async () => {
  await mongoMemory.clearAll();
  jest.clearAllMocks();
});

afterAll(async () => {
  await mongoMemory.closeAndClear();
});

describe('authService — OTP login (Batch B2)', () => {
  it('requesting an OTP creates a bare account with no password/role and sends one email', async () => {
    await authService.requestLoginOtp('otp-user@example.com');

    const user = await User.findOne({ email: 'otp-user@example.com' });
    expect(user).toBeTruthy();
    expect(user.roleId).toBeNull();
    expect(user.password).toBeNull();
    expect(user.termsAccepted).toBe(false);
    expect(emailService.sendEmail).toHaveBeenCalledTimes(1);
  });

  it('verifying the correct OTP logs the account in and hides placeholder identity', async () => {
    await authService.requestLoginOtp('otp-user2@example.com');
    const otp = extractOtp();

    const result = await authService.verifyLoginOtp('otp-user2@example.com', otp);

    expect(result.token).toBeTruthy();
    expect(result.user.email).toBe('otp-user2@example.com');
    expect(result.user.firstName).toBeNull();
    expect(result.user.lastName).toBeNull();
    expect(result.user.role).toBeNull();
    expect(result.user.profileComplete).toBe(false);

    const otpRecordsLeft = await OTP.find({});
    expect(otpRecordsLeft.length).toBe(0);
  });

  it('rejects a wrong OTP', async () => {
    await authService.requestLoginOtp('otp-user3@example.com');
    await expect(
      authService.verifyLoginOtp('otp-user3@example.com', '000000')
    ).rejects.toThrow();
  });

  it('rejects an expired OTP', async () => {
    await authService.requestLoginOtp('otp-user4@example.com');
    const otp = extractOtp();
    const user = await User.findOne({ email: 'otp-user4@example.com' });
    await OTP.updateOne({ userId: user._id, type: 'LOGIN' }, { expiresAt: new Date(Date.now() - 1000) });

    await expect(
      authService.verifyLoginOtp('otp-user4@example.com', otp)
    ).rejects.toThrow();
  });

  it('rejects verify for an email that never requested an OTP', async () => {
    await expect(
      authService.verifyLoginOtp('never-requested@example.com', '123456')
    ).rejects.toThrow();
  });

  it('requesting a second OTP for the same email reuses the same account (resend, not a new one)', async () => {
    await authService.requestLoginOtp('otp-user5@example.com');
    await authService.requestLoginOtp('otp-user5@example.com');
    const count = await User.countDocuments({ email: 'otp-user5@example.com' });
    expect(count).toBe(1);
  });
});

describe('authService — Google sign-in (Batch B2)', () => {
  it('creates a bare account on first Google sign-in and reuses it on a second one', async () => {
    __mockVerifyIdToken.mockResolvedValue({
      getPayload: () => ({ email: 'google-user@example.com', email_verified: true, given_name: 'Goog', family_name: 'User' })
    });

    const first = await authService.authenticateWithGoogle('fake-id-token');
    expect(first.user.email).toBe('google-user@example.com');
    expect(first.user.firstName).toBeNull();

    const second = await authService.authenticateWithGoogle('fake-id-token');
    expect(second.user.email).toBe('google-user@example.com');

    const count = await User.countDocuments({ email: 'google-user@example.com' });
    expect(count).toBe(1);
  });

  it('rejects an unverified Google email', async () => {
    __mockVerifyIdToken.mockResolvedValue({
      getPayload: () => ({ email: 'unverified@example.com', email_verified: false })
    });

    await expect(authService.authenticateWithGoogle('fake-id-token')).rejects.toThrow();
  });

  it('rejects an invalid/unverifiable Google token', async () => {
    __mockVerifyIdToken.mockRejectedValue(new Error('invalid token signature'));

    await expect(authService.authenticateWithGoogle('garbage-token')).rejects.toThrow();
  });

  it('resolves the same account whether entered via OTP first or Google second', async () => {
    await authService.requestLoginOtp('shared@example.com');
    __mockVerifyIdToken.mockResolvedValue({
      getPayload: () => ({ email: 'shared@example.com', email_verified: true })
    });

    await authService.authenticateWithGoogle('fake-id-token');

    const count = await User.countDocuments({ email: 'shared@example.com' });
    expect(count).toBe(1);
  });
});
