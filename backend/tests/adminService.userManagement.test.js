// Admin Portal Batch 6 — User Management.
// Same mongodb-memory-server setup pattern as adminService.verification.test.js.
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const DeliveryPartner = require('../models/DeliveryPartner');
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

async function makeUser(roleName, label, overrides = {}) {
  const role = await getOrCreateRole(roleName);
  const email = uniqueEmail(label);
  const user = await User.create({
    roleId: role._id,
    username: email.split('@')[0],
    firstName: overrides.firstName || 'Test',
    lastName: overrides.lastName || roleName,
    email,
    password: 'not-checked-by-this-test',
    mobileNumber: overrides.mobileNumber || '0770000000',
    termsAccepted: true,
    status: overrides.status || 'Active'
  });
  return user;
}

async function makeAdmin(label = 'admin') {
  const adminUser = await makeUser('Admin', label);
  const admin = await Admin.create({ userId: adminUser._id, department: 'General Administration' });
  return { adminUser, admin };
}

describe('adminService — user management (Batch 6)', () => {
  beforeAll(async () => {
    await connect();
    // createAdmin goes through authService.registerUser -> generateToken,
    // which needs JWT_SECRET set. Same guard authService.resetPassword.test.js
    // uses — this suite is otherwise the only one in the file that touches
    // that code path.
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('listUsers filters by role and attaches that role\'s sub-profile as roleData', async () => {
    const { adminUser } = await makeAdmin();
    const customerUser = await makeUser('Customer', 'cust');
    await Customer.create({ userId: customerUser._id, loyaltyPoints: 250 });
    const farmerUser = await makeUser('Farmer', 'farm');
    await Farmer.create({ userId: farmerUser._id, farmName: 'Green Acres' });

    const result = await adminService.listUsers(adminUser._id, { role: 'Customer' });

    expect(result.total).toBe(1);
    expect(result.items[0].role).toBe('Customer');
    expect(result.items[0].roleData.loyaltyPoints).toBe(250);
    expect(result.items[0].password).toBeUndefined();
  });

  test('listUsers filters by status', async () => {
    const { adminUser } = await makeAdmin();
    await makeUser('Customer', 'active-1', { status: 'Active' });
    await makeUser('Customer', 'suspended-1', { status: 'Suspended' });

    const result = await adminService.listUsers(adminUser._id, { role: 'Customer', status: 'Suspended' });

    expect(result.total).toBe(1);
    expect(result.items[0].status).toBe('Suspended');
  });

  test('listUsers search matches name, email, or mobile number', async () => {
    const { adminUser } = await makeAdmin();
    const partnerUser = await makeUser('DeliveryPartner', 'partner', { firstName: 'Sampath', lastName: 'Fernando' });
    await DeliveryPartner.create({ userId: partnerUser._id, vehicleType: 'Van' });
    await makeUser('DeliveryPartner', 'other', { firstName: 'Chamara', lastName: 'Silva' });

    const result = await adminService.listUsers(adminUser._id, { role: 'DeliveryPartner', search: 'sampath' });

    expect(result.total).toBe(1);
    expect(result.items[0].firstName).toBe('Sampath');
  });

  test('listUsers returns an empty page for an unrecognized role instead of throwing', async () => {
    const { adminUser } = await makeAdmin();

    const result = await adminService.listUsers(adminUser._id, { role: 'NotARole' });

    expect(result.total).toBe(0);
    expect(result.items).toHaveLength(0);
  });

  test('getUserDetail 404s for a non-existent user', async () => {
    const { adminUser } = await makeAdmin();
    const fakeId = '507f1f77bcf86cd799439011';

    await expect(
      adminService.getUserDetail(adminUser._id, fakeId)
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  test('setUserStatus to Suspended flips status and notifies the affected user', async () => {
    const { adminUser } = await makeAdmin();
    const customerUser = await makeUser('Customer', 'to-suspend');
    await Customer.create({ userId: customerUser._id });

    const updated = await adminService.setUserStatus(adminUser._id, customerUser._id, 'Suspended');
    expect(updated.status).toBe('Suspended');

    // notification is fire-and-forget in the service — give the microtask a beat
    await new Promise((r) => setImmediate(r));
    const notifications = await Notification.find({ userId: customerUser._id });
    expect(notifications).toHaveLength(1);
    expect(notifications[0].title).toMatch(/suspended/i);
  });

  test('setUserStatus back to Active notifies the user of reactivation', async () => {
    const { adminUser } = await makeAdmin();
    const customerUser = await makeUser('Customer', 'to-reactivate', { status: 'Suspended' });
    await Customer.create({ userId: customerUser._id });

    const updated = await adminService.setUserStatus(adminUser._id, customerUser._id, 'Active');
    expect(updated.status).toBe('Active');

    await new Promise((r) => setImmediate(r));
    const notifications = await Notification.find({ userId: customerUser._id });
    expect(notifications).toHaveLength(1);
    expect(notifications[0].title).toMatch(/reactivated/i);
  });

  // Only an Admin can reach this in practice — enforced by authorize('Admin')
  // on POST /api/admin/users in adminRoutes.js, same as every other route in
  // this file. There's no route/supertest layer in this codebase yet (every
  // existing test here, including Batch 5's, is service-level only), so
  // that gate isn't re-verified here; this covers what the service itself
  // is responsible for once a request already got past it.
  test('createAdmin creates an Admin-role user and Admin sub-profile with the given department/permissions', async () => {
    const { adminUser } = await makeAdmin('creator');

    const result = await adminService.createAdmin(adminUser._id, {
      firstName: 'New', lastName: 'Admin', email: uniqueEmail('new-admin'),
      mobileNumber: '0771234567', password: 'Str0ng!Pass',
      department: 'Support', permissions: ['orders:manage']
    });

    expect(result.user.role).toBe('Admin');
    const createdUser = await User.findById(result.user.id);
    expect(createdUser).not.toBeNull();
    expect(createdUser.password).not.toBe('Str0ng!Pass'); // hashed, not stored raw

    expect(result.admin.department).toBe('Support');
    expect(result.admin.permissions).toEqual(['orders:manage']);
    expect(String(result.admin.createdBy)).toBe(String(adminUser._id));
  });

  test('createAdmin rejects a duplicate email, same as public registration', async () => {
    const { adminUser } = await makeAdmin('creator2');

    await adminService.createAdmin(adminUser._id, {
      firstName: 'First', lastName: 'Admin', email: 'dupe-admin@example.com',
      mobileNumber: '0771234567', password: 'Str0ng!Pass'
    });

    await expect(
      adminService.createAdmin(adminUser._id, {
        firstName: 'Second', lastName: 'Admin', email: 'dupe-admin@example.com',
        mobileNumber: '0777654321', password: 'Str0ng!Pass'
      })
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});
