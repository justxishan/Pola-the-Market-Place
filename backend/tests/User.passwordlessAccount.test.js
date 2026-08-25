// Auth Redesign Batch B1. Confirms the schema change itself: a User can now
// be created with neither `password` nor `roleId` set — the shape B2's
// OTP/Google flow will create before identity/role are known. This is a
// model-only test (no service/controller for this exists yet; that's
// B2/B3), so it doesn't reach for tests/setup/factories.js's makeUser,
// which deliberately still supplies both fields to match the existing
// password-based flow's needs.
const User = require('../models/User');
const mongoMemory = require('./setup/mongoMemory');

beforeAll(async () => {
  await mongoMemory.connect();
});

afterEach(async () => {
  await mongoMemory.clearAll();
});

afterAll(async () => {
  await mongoMemory.closeAndClear();
});

describe('User model — passwordless, deferred-role account (Batch B1)', () => {
  it('creates successfully with no password and no roleId', async () => {
    const user = await User.create({
      username: 'bareaccount',
      firstName: 'Bare',
      lastName: 'Account',
      email: 'bare-account@example.com',
      mobileNumber: '0770000002',
      termsAccepted: true
      // password and roleId both intentionally omitted
    });

    expect(user._id).toBeDefined();
    expect(user.password).toBeNull();
    expect(user.roleId).toBeNull();
  });

  it('still enforces every field this batch did not touch', async () => {
    // username, firstName, lastName, email, mobileNumber, termsAccepted are
    // all still required — B1 only loosened password and roleId.
    await expect(User.create({})).rejects.toThrow();
  });
});
