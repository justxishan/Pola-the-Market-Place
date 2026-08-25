// Auth Redesign Batch B3. Service-level tests for identity completion,
// role selection, and session-state resume (03-authentication-screens.md
// ID-01..03 / ROLE-01), built on top of B2's bare-account creation. Roles
// are upserted the same way tests/setup/factories.js's makeUser does,
// since this suite drives authService directly rather than going through
// registerUser/seedRoles.js.
const mongoMemory = require('./setup/mongoMemory');
const authService = require('../services/authService');
const User = require('../models/User');
const Role = require('../models/Role');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const DeliveryPartner = require('../models/DeliveryPartner');

beforeAll(async () => {
  await mongoMemory.connect();
});

afterEach(async () => {
  await mongoMemory.clearAll();
});

afterAll(async () => {
  await mongoMemory.closeAndClear();
});

const seedRole = (roleName) =>
  Role.findOneAndUpdate({ roleName }, { roleName }, { upsert: true, new: true, setDefaultsOnInsert: true });

const makeBareUser = async (email) => {
  await authService.requestLoginOtp(email);
  return User.findOne({ email });
};

const identityPayload = (overrides = {}) => ({
  firstName: 'Nimal',
  lastName: 'Perera',
  mobileNumber: '0771234567',
  termsAccepted: true,
  ...overrides
});

describe('authService.getSessionState (Batch B3)', () => {
  it('reports no identity and no role for a fresh bare account', async () => {
    const user = await makeBareUser('resume1@example.com');
    const state = await authService.getSessionState(user._id);

    expect(state.hasIdentity).toBe(false);
    expect(state.hasRole).toBe(false);
    expect(state.role).toBeNull();
    expect(state.firstName).toBeNull();
  });

  it('reports has-identity / no-role after completeIdentity', async () => {
    const user = await makeBareUser('resume2@example.com');
    await authService.completeIdentity(user._id, identityPayload({ firstName: 'Kamal' }));

    const state = await authService.getSessionState(user._id);
    expect(state.hasIdentity).toBe(true);
    expect(state.firstName).toBe('Kamal');
    expect(state.hasRole).toBe(false);
  });

  it('reports fully complete for a Customer immediately after role selection', async () => {
    await seedRole('Customer');
    const user = await makeBareUser('resume3@example.com');
    await authService.completeIdentity(user._id, identityPayload());
    await authService.selectRole(user._id, 'Customer');

    const state = await authService.getSessionState(user._id);
    expect(state.hasRole).toBe(true);
    expect(state.role).toBe('Customer');
    expect(state.profileComplete).toBe(true);
  });

  it('reports incomplete profile for a Farmer right after role selection', async () => {
    await seedRole('Farmer');
    const user = await makeBareUser('resume4@example.com');
    await authService.completeIdentity(user._id, identityPayload());
    await authService.selectRole(user._id, 'Farmer');

    const state = await authService.getSessionState(user._id);
    expect(state.role).toBe('Farmer');
    expect(state.profileComplete).toBe(false);
  });
});

describe('authService.completeIdentity (Batch B3)', () => {
  it('is idempotent — safe to resubmit the same payload', async () => {
    const user = await makeBareUser('idem@example.com');
    const payload = identityPayload({ firstName: 'Ama', lastName: 'Jayasuriya' });

    await authService.completeIdentity(user._id, payload);
    await expect(authService.completeIdentity(user._id, payload)).resolves.toBeTruthy();

    const stored = await User.findById(user._id);
    expect(stored.firstName).toBe('Ama');
    expect(stored.termsAccepted).toBe(true);
  });
});

describe('authService.selectRole (Batch B3)', () => {
  it('creates exactly one sub-profile for the chosen role', async () => {
    await seedRole('Customer');
    const user = await makeBareUser('role1@example.com');
    await authService.completeIdentity(user._id, identityPayload());
    await authService.selectRole(user._id, 'Customer');

    const count = await Customer.countDocuments({ userId: user._id });
    expect(count).toBe(1);
  });

  it('never lets roleName: "Admin" through this path', async () => {
    const user = await makeBareUser('role2@example.com');
    await expect(authService.selectRole(user._id, 'Admin')).rejects.toThrow();
  });

  it('is a no-op (not a second sub-profile) on a repeat call for an already-assigned account', async () => {
    await seedRole('Farmer');
    const user = await makeBareUser('role3@example.com');
    await authService.completeIdentity(user._id, identityPayload());
    await authService.selectRole(user._id, 'Farmer');
    await authService.selectRole(user._id, 'Farmer');

    const count = await Farmer.countDocuments({ userId: user._id });
    expect(count).toBe(1);
  });

  it('creates exactly one DeliveryPartner sub-profile for that role', async () => {
    await seedRole('DeliveryPartner');
    const user = await makeBareUser('role4@example.com');
    await authService.completeIdentity(user._id, identityPayload());
    await authService.selectRole(user._id, 'DeliveryPartner');

    const count = await DeliveryPartner.countDocuments({ userId: user._id });
    expect(count).toBe(1);
  });
});
