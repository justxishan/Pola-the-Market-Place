// Delivery Portal Batch 2 — In-Transit Execution (Pickup -> Delivered, Issues).
// Same mongodb-memory-server setup/helpers pattern as
// deliveryService.assignment.test.js (Batch 1) — local factory helpers
// duplicated here rather than imported, matching that file's convention
// since backend/tests/setup/factories.js has no DeliveryPartner builder yet.
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const DeliveryPartner = require('../models/DeliveryPartner');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const DeliveryIssue = require('../models/DeliveryIssue');
const orderService = require('../services/orderService');
const deliveryService = require('../services/deliveryService');

const DELIVERY_ADDRESS = {
  receiverName: 'Test Receiver',
  street: '123 Test St',
  city: 'Colombo',
  district: 'Colombo',
  province: 'Western',
  postalCode: '00100'
};

let userCounter = 0;
const uniqueEmail = (label) => `${label}-${++userCounter}@example.com`;

async function getOrCreateRole(roleName) {
  return Role.findOneAndUpdate(
    { roleName },
    { roleName },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function makeCustomer(label = 'buyer') {
  const role = await getOrCreateRole('Customer');
  const email = uniqueEmail(label);
  const user = await User.create({
    roleId: role._id,
    username: email.split('@')[0],
    firstName: 'Test',
    lastName: 'Buyer',
    email,
    password: 'not-checked-by-this-test',
    mobileNumber: '0770000000',
    termsAccepted: true
  });
  const customer = await Customer.create({ userId: user._id });
  return { user, customer };
}

async function makeFarmerAndProduct(label = 'farmer', quantityAvailable = 10) {
  const role = await getOrCreateRole('Farmer');
  const email = uniqueEmail(label);
  const farmerUser = await User.create({
    roleId: role._id,
    username: email.split('@')[0],
    firstName: 'Farm',
    lastName: 'Er',
    email,
    password: 'not-checked-by-this-test',
    mobileNumber: '0770000001',
    termsAccepted: true
  });
  const farmer = await Farmer.create({ userId: farmerUser._id, farmName: 'Test Farm', farmAddress: 'Kurunegala' });
  const category = await Category.create({ categoryName: `Category-${Date.now()}-${Math.random()}` });
  const product = await Product.create({
    farmerId: farmer._id,
    categoryId: category._id,
    productName: 'Tomatoes',
    unitPrice: 100,
    unit: 'kg',
    quantityAvailable
  });
  return { farmerUser, farmer, product };
}

async function makeDeliveryPartner(label = 'courier', availabilityStatus = 'Available') {
  const role = await getOrCreateRole('DeliveryPartner');
  const email = uniqueEmail(label);
  const partnerUser = await User.create({
    roleId: role._id,
    username: email.split('@')[0],
    firstName: 'Cour',
    lastName: 'Ier',
    email,
    password: 'not-checked-by-this-test',
    mobileNumber: '0770000002',
    termsAccepted: true
  });
  const partner = await DeliveryPartner.create({ userId: partnerUser._id, availabilityStatus });
  return { partnerUser, partner };
}

// Walks an order all the way to 'Assigned' (claimed by partnerUser) — the
// state Delivery Batch 2 picks up from. Reuses the real orderService +
// deliveryService functions rather than hand-writing the order.
async function makeAssignedOrder(customerUser, farmerUser, partnerUser, product, quantity = 2) {
  const [order] = await orderService.placeOrder(customerUser._id, {
    items: [{ productId: product._id, quantity }],
    deliveryAddress: DELIVERY_ADDRESS,
    paymentMethod: 'COD'
  });
  await orderService.confirmOrder(farmerUser._id, order._id);
  await orderService.prepareOrder(farmerUser._id, order._id);
  await orderService.dispatchOrder(farmerUser._id, order._id);
  await deliveryService.acceptAssignment(partnerUser._id, order._id);
  return order;
}

describe('deliveryService — in-transit execution + issues (Batch 2)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('full happy path: Assigned -> PickedUp -> InTransit -> Delivered, synced to orderStatus', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser, partner } = await makeDeliveryPartner();

    const order = await makeAssignedOrder(customerUser, farmerUser, partnerUser, product);

    const pickedUp = await deliveryService.markPickedUp(partnerUser._id, order._id);
    expect(pickedUp.deliveryStatus).toBe('PickedUp');

    const inTransit = await deliveryService.markInTransit(partnerUser._id, order._id);
    expect(inTransit.deliveryStatus).toBe('InTransit');

    const delivered = await deliveryService.confirmDelivery(partnerUser._id, order._id);
    expect(delivered.deliveryStatus).toBe('Delivered');
    expect(delivered.orderStatus).toBe('Delivered'); // the one sync point from the ADR

    const dbOrder = await Order.findById(order._id);
    expect(dbOrder.deliveryStatus).toBe('Delivered');
    expect(dbOrder.orderStatus).toBe('Delivered');

    const dbPartner = await DeliveryPartner.findById(partner._id);
    expect(dbPartner.availabilityStatus).toBe('Available'); // freed back up after completing the run

    // Delivered orders drop out of the active queue (Batch 1's scope), and
    // the pool never re-shows a completed order.
    const assigned = await deliveryService.getAssignedDeliveries(partnerUser._id);
    expect(assigned.some((o) => String(o._id) === String(order._id))).toBe(false);
  });

  test('illegal transitions are rejected: cannot confirm delivery before pickup, cannot skip in-transit', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser } = await makeDeliveryPartner();

    const order = await makeAssignedOrder(customerUser, farmerUser, partnerUser, product);

    // Still 'Assigned' — confirming delivery straight away is illegal.
    await expect(
      deliveryService.confirmDelivery(partnerUser._id, order._id)
    ).rejects.toMatchObject({ statusCode: 400 });

    await deliveryService.markPickedUp(partnerUser._id, order._id);

    // Now 'PickedUp' — skipping straight to Delivered without in-transit is illegal.
    await expect(
      deliveryService.confirmDelivery(partnerUser._id, order._id)
    ).rejects.toMatchObject({ statusCode: 400 });

    // Re-marking an already-PickedUp order as PickedUp again is also illegal.
    await expect(
      deliveryService.markPickedUp(partnerUser._id, order._id)
    ).rejects.toMatchObject({ statusCode: 400 });

    const dbOrder = await Order.findById(order._id);
    expect(dbOrder.deliveryStatus).toBe('PickedUp');
  });

  test('a partner cannot advance another partner\'s delivery (BOLA)', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser: ownerUser } = await makeDeliveryPartner('owner-courier');
    const { partnerUser: strangerUser } = await makeDeliveryPartner('stranger-courier');

    const order = await makeAssignedOrder(customerUser, farmerUser, ownerUser, product);

    await expect(
      deliveryService.markPickedUp(strangerUser._id, order._id)
    ).rejects.toMatchObject({ statusCode: 404 });

    const dbOrder = await Order.findById(order._id);
    expect(dbOrder.deliveryStatus).toBe('Assigned');
  });

  test('reporting a blocking issue (e.g. Vehicle Breakdown) returns the order to the pool and frees the partner', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser, partner } = await makeDeliveryPartner();

    const order = await makeAssignedOrder(customerUser, farmerUser, partnerUser, product);
    await deliveryService.markPickedUp(partnerUser._id, order._id);

    const issue = await deliveryService.reportIssue(partnerUser._id, order._id, {
      type: 'Vehicle Breakdown',
      description: 'Flat tyre, cannot continue the run.'
    });
    expect(issue.status).toBe('Open');

    const dbOrder = await Order.findById(order._id);
    expect(dbOrder.deliveryStatus).toBe('Unassigned');
    expect(dbOrder.deliveryPartnerId).toBeNull();

    const dbPartner = await DeliveryPartner.findById(partner._id);
    expect(dbPartner.availabilityStatus).toBe('Available');

    const dbIssue = await DeliveryIssue.findById(issue._id);
    expect(dbIssue).not.toBeNull();
    expect(String(dbIssue.deliveryPartnerId)).toBe(String(partner._id));

    // Back in the pool for someone else (or the same partner, later) to retry.
    const pool = await deliveryService.getAvailablePool(partnerUser._id);
    expect(pool.some((o) => String(o._id) === String(order._id))).toBe(true);
  });

  test('reporting a non-blocking issue (e.g. Traffic/Road Closure) records it without disturbing the delivery', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser, partner } = await makeDeliveryPartner();

    const order = await makeAssignedOrder(customerUser, farmerUser, partnerUser, product);
    await deliveryService.markPickedUp(partnerUser._id, order._id);

    await deliveryService.reportIssue(partnerUser._id, order._id, {
      type: 'Traffic/Road Closure',
      description: 'Main road closed, taking a detour.'
    });

    const dbOrder = await Order.findById(order._id);
    expect(dbOrder.deliveryStatus).toBe('PickedUp'); // untouched
    expect(String(dbOrder.deliveryPartnerId)).toBe(String(partner._id));

    const dbPartner = await DeliveryPartner.findById(partner._id);
    expect(dbPartner.availabilityStatus).toBe('On_Delivery'); // untouched

    // The delivery can still proceed normally after a non-blocking issue.
    await deliveryService.markInTransit(partnerUser._id, order._id);
    const delivered = await deliveryService.confirmDelivery(partnerUser._id, order._id);
    expect(delivered.deliveryStatus).toBe('Delivered');
  });

  test('a stranger cannot report an issue on another partner\'s delivery (BOLA)', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser: ownerUser } = await makeDeliveryPartner('owner-courier-2');
    const { partnerUser: strangerUser } = await makeDeliveryPartner('stranger-courier-2');

    const order = await makeAssignedOrder(customerUser, farmerUser, ownerUser, product);

    await expect(
      deliveryService.reportIssue(strangerUser._id, order._id, { type: 'Damaged Package', description: 'n/a' })
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  test('getMyIssues lists only this partner\'s reported issues, most recent first', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser: ownerUser } = await makeDeliveryPartner('owner-courier-3');
    const { partnerUser: otherUser } = await makeDeliveryPartner('other-courier-3');

    const orderA = await makeAssignedOrder(customerUser, farmerUser, ownerUser, product);
    await deliveryService.reportIssue(ownerUser._id, orderA._id, { type: 'Traffic/Road Closure', description: 'first' });

    await DeliveryPartner.updateOne({ userId: ownerUser._id }, { availabilityStatus: 'Available' });

    const { farmerUser: farmerUser2, product: product2 } = await makeFarmerAndProduct('farmer-2');
    const orderB = await makeAssignedOrder(customerUser, farmerUser, ownerUser, product);
    await deliveryService.reportIssue(ownerUser._id, orderB._id, { type: 'Damaged Package', description: 'second' });

    const orderC = await makeAssignedOrder(customerUser, farmerUser2, otherUser, product2);
    await deliveryService.reportIssue(otherUser._id, orderC._id, { type: 'Other', description: 'someone else\'s issue' });

    const issues = await deliveryService.getMyIssues(ownerUser._id);
    expect(issues).toHaveLength(2);
    expect(issues[0].description).toBe('second'); // most recent first
    expect(issues[1].description).toBe('first');
  });
});
