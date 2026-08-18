// Admin Portal Batch 9 (Part 2) — System Administration.
// Same mongodb-memory-server setup pattern as adminService.verification.test.js.
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const Farmer = require('../models/Farmer');
const Admin = require('../models/Admin');
const SystemSetting = require('../models/SystemSetting');
const AuditLog = require('../models/AuditLog');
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
  return User.create({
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
}

async function makeAdmin(label = 'admin') {
  const adminUser = await makeUser('Admin', label);
  const admin = await Admin.create({ userId: adminUser._id, department: 'General Administration' });
  return { adminUser, admin };
}

async function makeFarmer(label = 'farmer') {
  const farmerUser = await makeUser('Farmer', label);
  const farmer = await Farmer.create({ userId: farmerUser._id, farmName: 'Test Farm' });
  return { farmerUser, farmer };
}

describe('adminService — system administration (Batch 9 Part 2)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  describe('settings', () => {
    test('getSettings lazily seeds defaults on an empty collection', async () => {
      const { adminUser } = await makeAdmin();

      const settings = await adminService.getSettings(adminUser._id);

      expect(settings.length).toBeGreaterThan(0);
      const keys = settings.map((s) => s.key);
      expect(keys).toContain('platform.deliveryFee');

      // Second call doesn't re-seed / duplicate — same count both times.
      const again = await adminService.getSettings(adminUser._id);
      expect(again.length).toBe(settings.length);
    });

    test('updateSetting upserts by key and writes an audit log entry', async () => {
      const { adminUser } = await makeAdmin();
      await adminService.getSettings(adminUser._id); // seed defaults

      const updated = await adminService.updateSetting(adminUser._id, {
        key: 'platform.deliveryFee', value: '400'
      });
      expect(updated.value).toBe('400');

      const stored = await SystemSetting.findOne({ key: 'platform.deliveryFee' });
      expect(stored.value).toBe('400');

      const logs = await AuditLog.find({ action: 'UPDATE_SETTING' });
      expect(logs).toHaveLength(1);
      expect(logs[0].details.key).toBe('platform.deliveryFee');
      expect(String(logs[0].actorUserId)).toBe(String(adminUser._id));
    });

    test('updateSetting creates a brand-new key if it does not already exist', async () => {
      const { adminUser } = await makeAdmin();

      const created = await adminService.updateSetting(adminUser._id, {
        key: 'platform.newFlag', value: 'true'
      });

      expect(created.value).toBe('true');
      const stored = await SystemSetting.findOne({ key: 'platform.newFlag' });
      expect(stored).not.toBeNull();
    });
  });

  describe('audit log', () => {
    test('a retrofitted action (approveFarmer) writes an audit log entry', async () => {
      const { adminUser } = await makeAdmin();
      const { farmer } = await makeFarmer();

      await adminService.approveFarmer(adminUser._id, farmer._id);

      const logs = await AuditLog.find({ action: 'APPROVE_FARMER' });
      expect(logs).toHaveLength(1);
      expect(String(logs[0].targetId)).toBe(String(farmer._id));
      expect(String(logs[0].actorUserId)).toBe(String(adminUser._id));
    });

    test('getAuditLog returns entries newest-first with the actor populated', async () => {
      const { adminUser } = await makeAdmin();
      const { farmer: farmer1 } = await makeFarmer('f1');
      const { farmer: farmer2 } = await makeFarmer('f2');

      await adminService.approveFarmer(adminUser._id, farmer1._id);
      await adminService.rejectFarmer(adminUser._id, farmer2._id, 'Incomplete documents');

      const result = await adminService.getAuditLog(adminUser._id, {});
      expect(result.total).toBe(2);
      // Newest first: the reject call happened after the approve call.
      expect(result.items[0].action).toBe('REJECT_FARMER');
      expect(result.items[0].actorUserId.firstName).toBe('Test');
    });

    test('getAuditLog filters by action', async () => {
      const { adminUser } = await makeAdmin();
      const { farmer } = await makeFarmer();
      await adminService.approveFarmer(adminUser._id, farmer._id);

      const result = await adminService.getAuditLog(adminUser._id, { action: 'REJECT_FARMER' });
      expect(result.total).toBe(0);
    });
  });

  describe('broadcastNotification', () => {
    test('broadcasting to a specific role only reaches users with that role', async () => {
      const { adminUser } = await makeAdmin();
      const customerUser = await makeUser('Customer', 'cust-1');
      const farmerUser1 = await makeUser('Farmer', 'farm-1');
      const farmerUser2 = await makeUser('Farmer', 'farm-2');

      const result = await adminService.broadcastNotification(adminUser._id, {
        audience: 'Farmer', title: 'Maintenance window', message: 'The platform will be down 11PM-1AM'
      });

      expect(result.recipientCount).toBe(2);

      // fire-and-forget sends — give the microtasks a beat, same pattern
      // as setUserStatus's notification test.
      await new Promise((r) => setImmediate(r));

      const customerNotifications = await Notification.find({ userId: customerUser._id });
      const farmer1Notifications = await Notification.find({ userId: farmerUser1._id });
      const farmer2Notifications = await Notification.find({ userId: farmerUser2._id });

      expect(customerNotifications).toHaveLength(0);
      expect(farmer1Notifications).toHaveLength(1);
      expect(farmer2Notifications).toHaveLength(1);
      expect(farmer1Notifications[0].title).toBe('Maintenance window');
    });

    test("broadcasting to 'all' reaches every user regardless of role", async () => {
      const { adminUser } = await makeAdmin();
      const customerUser = await makeUser('Customer', 'cust-2');
      const farmerUser = await makeUser('Farmer', 'farm-3');

      const result = await adminService.broadcastNotification(adminUser._id, {
        audience: 'all', title: 'Welcome to POLA', message: 'Thanks for being part of the platform'
      });

      // adminUser + customerUser + farmerUser = 3 recipients.
      expect(result.recipientCount).toBe(3);

      await new Promise((r) => setImmediate(r));
      const customerNotifications = await Notification.find({ userId: customerUser._id });
      const farmerNotifications = await Notification.find({ userId: farmerUser._id });
      expect(customerNotifications).toHaveLength(1);
      expect(farmerNotifications).toHaveLength(1);
    });

    test('broadcastNotification writes an audit log entry usable as notification history', async () => {
      const { adminUser } = await makeAdmin();
      await makeUser('Customer', 'cust-3');

      await adminService.broadcastNotification(adminUser._id, {
        audience: 'Customer', title: 'Vesak Harvest Sale is live!', message: 'Check out the deals'
      });

      const logs = await AuditLog.find({ action: 'BROADCAST_NOTIFICATION' });
      expect(logs).toHaveLength(1);
      expect(logs[0].details.audience).toBe('Customer');
      expect(logs[0].details.recipientCount).toBe(1);
      expect(logs[0].details.title).toBe('Vesak Harvest Sale is live!');
    });

    test('broadcastNotification rejects an unknown audience', async () => {
      const { adminUser } = await makeAdmin();

      await expect(
        adminService.broadcastNotification(adminUser._id, {
          audience: 'NotARole', title: 'x', message: 'y'
        })
      ).rejects.toMatchObject({ statusCode: 400 });
    });
  });
});
