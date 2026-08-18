
// Admin Portal Batch 5 — Farmer Verification.
// Same mongodb-memory-server setup pattern as deliveryService.assignment.test.js.
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const Farmer = require('../models/Farmer');
const Admin = require('../models/Admin');
const Notification = require('../models/Notification');
const adminService = require('../services/adminService');

let userCounter = 0;
const uniqueEmail = (label) => `${label}-${++userCounter}@example.com`;

async function getOrCreateRole(roleName) {
  return Role.findOneAndUpdate(
    { roleName },
    { roleName },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function makeFarmer(label = 'farmer', overrides = {}) {
  const role = await getOrCreateRole('Farmer');
  const email = uniqueEmail(label);
  const farmerUser = await User.create({
    roleId: role._id,
    username: email.split('@')[0],
    firstName: 'Test',
    lastName: 'Farmer',
    email,
    password: 'not-checked-by-this-test',
    mobileNumber: '0770000001',
    termsAccepted: true
  });
  const farmer = await Farmer.create({ userId: farmerUser._id, farmName: 'Test Farm', ...overrides });
  return { farmerUser, farmer };
}

async function makeAdmin(label = 'admin') {
  const role = await getOrCreateRole('Admin');
  const email = uniqueEmail(label);
  const adminUser = await User.create({
    roleId: role._id,
    username: email.split('@')[0],
    firstName: 'Test',
    lastName: 'Admin',
    email,
    password: 'not-checked-by-this-test',
    mobileNumber: '0770000002',
    termsAccepted: true
  });
  const admin = await Admin.create({ userId: adminUser._id, department: 'General Administration' });
  return { adminUser, admin };
}

describe('adminService — farmer verification (Batch 5)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('getPendingFarmers only returns farmers with verificationStatus Pending, oldest first', async () => {
    const { adminUser } = await makeAdmin();
    const { farmer: pendingOld } = await makeFarmer('pending-old');
    await new Promise((r) => setTimeout(r, 5));
    const { farmer: pendingNew } = await makeFarmer('pending-new');
    await makeFarmer('already-approved', { verificationStatus: 'Approved' });

    const result = await adminService.getPendingFarmers(adminUser._id, {});

    expect(result.total).toBe(2);
    expect(result.items.map((f) => String(f._id))).toEqual([String(pendingOld._id), String(pendingNew._id)]);
    expect(result.items.every((f) => f.verificationStatus === 'Pending')).toBe(true);
  });

  test('approveFarmer flips verificationStatus, clears any prior rejection reason, and notifies the farmer', async () => {
    const { adminUser } = await makeAdmin();
    const { farmerUser, farmer } = await makeFarmer('to-approve', { verificationRejectionReason: 'old reason' });

    const updated = await adminService.approveFarmer(adminUser._id, farmer._id);
    expect(updated.verificationStatus).toBe('Approved');
    expect(updated.verificationRejectionReason).toBeNull();

    // notification is fire-and-forget in the service — give the microtask a beat
    await new Promise((r) => setImmediate(r));
    const notifications = await Notification.find({ userId: farmerUser._id });
    expect(notifications).toHaveLength(1);
    expect(notifications[0].title).toMatch(/approved/i);
  });

  test('rejectFarmer flips verificationStatus, stores the reason, and notifies the farmer', async () => {
    const { adminUser } = await makeAdmin();
    const { farmerUser, farmer } = await makeFarmer('to-reject');

    const updated = await adminService.rejectFarmer(adminUser._id, farmer._id, 'Documents illegible');
    expect(updated.verificationStatus).toBe('Rejected');
    expect(updated.verificationRejectionReason).toBe('Documents illegible');

    await new Promise((r) => setImmediate(r));
    const notifications = await Notification.find({ userId: farmerUser._id });
    expect(notifications).toHaveLength(1);
    expect(notifications[0].message).toMatch(/Documents illegible/);
  });

  test('getFarmerVerificationDetail 404s for a non-existent farmer', async () => {
    const { adminUser } = await makeAdmin();
    const fakeId = '507f1f77bcf86cd799439011';

    await expect(
      adminService.getFarmerVerificationDetail(adminUser._id, fakeId)
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});
