// Admin Portal Batch 8 — Order Oversight (Disputes).
// Same mongodb-memory-server setup pattern as adminService.verification.test.js.
const mongoose = require('mongoose');
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const Admin = require('../models/Admin');
const Order = require('../models/Order');
const Dispute = require('../models/Dispute');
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

async function makeCustomer(label = 'customer') {
  const role = await getOrCreateRole('Customer');
  const email = uniqueEmail(label);
  const user = await User.create({
    roleId: role._id, username: email.split('@')[0], firstName: 'Test', lastName: 'Customer',
    email, password: 'not-checked-by-this-test', mobileNumber: '0770000010', termsAccepted: true
  });
  const customer = await Customer.create({ userId: user._id });
  return { user, customer };
}

async function makeFarmer(label = 'farmer') {
  const role = await getOrCreateRole('Farmer');
  const email = uniqueEmail(label);
  const user = await User.create({
    roleId: role._id, username: email.split('@')[0], firstName: 'Test', lastName: 'Farmer',
    email, password: 'not-checked-by-this-test', mobileNumber: '0770000011', termsAccepted: true
  });
  const farmer = await Farmer.create({ userId: user._id, farmName: 'Test Farm' });
  return { user, farmer };
}

async function makeAdmin(label = 'admin') {
  const role = await getOrCreateRole('Admin');
  const email = uniqueEmail(label);
  const user = await User.create({
    roleId: role._id, username: email.split('@')[0], firstName: 'Test', lastName: 'Admin',
    email, password: 'not-checked-by-this-test', mobileNumber: '0770000012', termsAccepted: true
  });
  const admin = await Admin.create({ userId: user._id, department: 'General Administration' });
  return { user, admin };
}

const sampleAddress = {
  receiverName: 'Test Receiver', street: '123 Main St', city: 'Colombo',
  district: 'Colombo', province: 'Western', postalCode: '00100'
};

async function makeOrder(customer, farmer, overrides = {}) {
  return Order.create({
    customerId: customer._id,
    farmerId: farmer._id,
    checkoutGroupId: new mongoose.Types.ObjectId(),
    totalAmount: 5000,
    deliveryAddress: sampleAddress,
    ...overrides
  });
}

async function makeDispute(order, customer, farmer, overrides = {}) {
  return Dispute.create({
    orderId: order._id,
    customerId: customer._id,
    farmerId: farmer._id,
    reason: 'Item not as described',
    ...overrides
  });
}

describe('adminService — order oversight (Batch 8)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('listOrders returns every order platform-wide with a computed displayStatus, flagging disputed ones', async () => {
    const { user: adminUser } = await makeAdmin();
    const { customer } = await makeCustomer();
    const { farmer } = await makeFarmer();

    const deliveredOrder = await makeOrder(customer, farmer, { orderStatus: 'Delivered' });
    const inTransitOrder = await makeOrder(customer, farmer, { orderStatus: 'OutForDelivery', deliveryStatus: 'InTransit' });
    const disputedOrder = await makeOrder(customer, farmer, { orderStatus: 'Delivered' });
    await makeDispute(disputedOrder, customer, farmer);

    const result = await adminService.listOrders(adminUser._id, {});
    const statusById = Object.fromEntries(result.items.map((o) => [String(o._id), o.displayStatus]));

    expect(result.total).toBe(3);
    expect(statusById[String(deliveredOrder._id)]).toBe('Delivered');
    expect(statusById[String(inTransitOrder._id)]).toBe('In Transit');
    // Even though this order's own orderStatus is 'Delivered', an open
    // dispute against it takes priority in the displayStatus computation.
    expect(statusById[String(disputedOrder._id)]).toBe('Disputed');
  });

  test('listDisputes filters by status', async () => {
    const { user: adminUser } = await makeAdmin();
    const { customer } = await makeCustomer();
    const { farmer } = await makeFarmer();
    const order1 = await makeOrder(customer, farmer);
    const order2 = await makeOrder(customer, farmer);
    await makeDispute(order1, customer, farmer, { status: 'Open' });
    await makeDispute(order2, customer, farmer, { status: 'Resolved', resolution: 'Refund issued', refundAmount: 1000 });

    const openOnly = await adminService.listDisputes(adminUser._id, { status: 'Open' });
    expect(openOnly.total).toBe(1);
    expect(openOnly.items[0].status).toBe('Open');

    const all = await adminService.listDisputes(adminUser._id, {});
    expect(all.total).toBe(2);
  });

  test('resolveDispute updates the dispute with a refund and notifies both the customer and farmer', async () => {
    const { user: adminUser } = await makeAdmin();
    const { user: customerUser, customer } = await makeCustomer();
    const { user: farmerUser, farmer } = await makeFarmer();
    const order = await makeOrder(customer, farmer);
    const dispute = await makeDispute(order, customer, farmer);

    const updated = await adminService.resolveDispute(adminUser._id, dispute._id, {
      status: 'Resolved', resolution: 'Partial refund issued', refundAmount: 1500
    });

    expect(updated.status).toBe('Resolved');
    expect(updated.refundAmount).toBe(1500);

    // resolveDispute awaits both notification writes before returning, so
    // no setImmediate delay is needed here (unlike the fire-and-forget
    // notifications elsewhere in adminService).
    const customerNotifications = await Notification.find({ userId: customerUser._id });
    const farmerNotifications = await Notification.find({ userId: farmerUser._id });
    expect(customerNotifications).toHaveLength(1);
    expect(farmerNotifications).toHaveLength(1);
    expect(customerNotifications[0].title).toMatch(/resolved/i);
    expect(customerNotifications[0].message).toMatch(/refund/i);
  });

  test('resolveDispute with no refund still notifies both parties, without a refund mention', async () => {
    const { user: adminUser } = await makeAdmin();
    const { user: customerUser, customer } = await makeCustomer();
    const { user: farmerUser, farmer } = await makeFarmer();
    const order = await makeOrder(customer, farmer);
    const dispute = await makeDispute(order, customer, farmer);

    const updated = await adminService.resolveDispute(adminUser._id, dispute._id, {
      status: 'Rejected', resolution: 'No evidence of a listing mismatch found'
    });

    expect(updated.status).toBe('Rejected');
    expect(updated.refundAmount).toBe(0);

    const customerNotifications = await Notification.find({ userId: customerUser._id });
    const farmerNotifications = await Notification.find({ userId: farmerUser._id });
    expect(customerNotifications).toHaveLength(1);
    expect(farmerNotifications).toHaveLength(1);
    expect(customerNotifications[0].message).not.toMatch(/refund/i);
  });

  test('resolveDispute 404s for a non-existent dispute', async () => {
    const { user: adminUser } = await makeAdmin();
    const fakeId = '507f1f77bcf86cd799439011';

    await expect(
      adminService.resolveDispute(adminUser._id, fakeId, { status: 'Resolved', resolution: 'n/a' })
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  test('getDisputeDetail 404s for a non-existent dispute', async () => {
    const { user: adminUser } = await makeAdmin();
    const fakeId = '507f1f77bcf86cd799439011';

    await expect(
      adminService.getDisputeDetail(adminUser._id, fakeId)
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});
