// Delivery Portal Batch 1 — Assignment Foundation + Pool/Queue.
// Same mongodb-memory-server setup/helpers pattern as
// orderService.farmerTransitions.test.js.
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const DeliveryPartner = require('../models/DeliveryPartner');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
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

// Walks an order all the way to 'OutForDelivery' (deliveryStatus ->
// 'Unassigned'), the state Delivery Batch 1 picks up from. Reuses the real
// orderService functions rather than hand-writing the order — this is
// exactly the path a farmer takes, so it's the most realistic way to get an
// order into the pool.
async function makeDispatchedOrder(customerUser, farmerUser, product, quantity = 2) {
  const [order] = await orderService.placeOrder(customerUser._id, {
    items: [{ productId: product._id, quantity }],
    deliveryAddress: DELIVERY_ADDRESS,
    paymentMethod: 'COD'
  });
  await orderService.confirmOrder(farmerUser._id, order._id);
  await orderService.prepareOrder(farmerUser._id, order._id);
  await orderService.dispatchOrder(farmerUser._id, order._id);
  return order;
}

describe('deliveryService — assignment foundation + pool/queue (Batch 1)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('a dispatched order enters the pool as Unassigned, and only shows there (not in getAssignedDeliveries) until claimed', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser } = await makeDeliveryPartner();

    const order = await makeDispatchedOrder(customerUser, farmerUser, product);

    const dbOrder = await Order.findById(order._id);
    expect(dbOrder.deliveryStatus).toBe('Unassigned');

    const pool = await deliveryService.getAvailablePool(partnerUser._id);
    expect(pool.some((o) => String(o._id) === String(order._id))).toBe(true);

    const assigned = await deliveryService.getAssignedDeliveries(partnerUser._id);
    expect(assigned.some((o) => String(o._id) === String(order._id))).toBe(false);
  });

  test('browsing the pool while not Available is rejected', async () => {
    const { partnerUser } = await makeDeliveryPartner('offline-courier', 'Offline');

    await expect(
      deliveryService.getAvailablePool(partnerUser._id)
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  test('accepting a pool order claims it, removes it from the pool, and moves the partner to On_Delivery', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser, partner } = await makeDeliveryPartner();

    const order = await makeDispatchedOrder(customerUser, farmerUser, product);

    const accepted = await deliveryService.acceptAssignment(partnerUser._id, order._id);
    expect(accepted.deliveryStatus).toBe('Assigned');
    expect(String(accepted.deliveryPartnerId._id || accepted.deliveryPartnerId)).toBe(String(partner._id));

    const poolAfter = await deliveryService.getAvailablePool(partnerUser._id).catch((err) => err);
    // partner is now On_Delivery, not Available, so browsing the pool again
    // correctly 400s rather than returning an empty array — proves the
    // availability flip took effect.
    expect(poolAfter.statusCode).toBe(400);

    const assigned = await deliveryService.getAssignedDeliveries(partnerUser._id);
    expect(assigned.some((o) => String(o._id) === String(order._id))).toBe(true);
  });

  test('accept is race-safe: two partners racing for the same order, only one wins', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser: partnerAUser } = await makeDeliveryPartner('courier-a');
    const { partnerUser: partnerBUser } = await makeDeliveryPartner('courier-b');

    const order = await makeDispatchedOrder(customerUser, farmerUser, product);

    const results = await Promise.allSettled([
      deliveryService.acceptAssignment(partnerAUser._id, order._id),
      deliveryService.acceptAssignment(partnerBUser._id, order._id)
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect(rejected[0].reason).toMatchObject({ statusCode: 409 });

    const dbOrder = await Order.findById(order._id);
    expect(dbOrder.deliveryStatus).toBe('Assigned');
  });

  test('rejecting an assigned delivery returns it to the pool and the partner to Available', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser, partner } = await makeDeliveryPartner();

    const order = await makeDispatchedOrder(customerUser, farmerUser, product);
    await deliveryService.acceptAssignment(partnerUser._id, order._id);

    const rejected = await deliveryService.rejectAssignment(partnerUser._id, order._id);
    expect(rejected.deliveryStatus).toBe('Unassigned');
    expect(rejected.deliveryPartnerId).toBeNull();

    const dbPartner = await DeliveryPartner.findById(partner._id);
    expect(dbPartner.availabilityStatus).toBe('Available');

    const pool = await deliveryService.getAvailablePool(partnerUser._id);
    expect(pool.some((o) => String(o._id) === String(order._id))).toBe(true);
  });

  test('scopes assigned-order access to the claiming partner (BOLA-safe)', async () => {
    const { user: customerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerAndProduct();
    const { partnerUser: ownerUser } = await makeDeliveryPartner('owner-courier');
    const { partnerUser: strangerUser } = await makeDeliveryPartner('stranger-courier');

    const order = await makeDispatchedOrder(customerUser, farmerUser, product);
    await deliveryService.acceptAssignment(ownerUser._id, order._id);

    await expect(
      deliveryService.getDeliveryById(strangerUser._id, order._id)
    ).rejects.toMatchObject({ statusCode: 404 });

    await expect(
      deliveryService.rejectAssignment(strangerUser._id, order._id)
    ).rejects.toMatchObject({ statusCode: 404 });

    const dbOrder = await Order.findById(order._id);
    expect(dbOrder.deliveryStatus).toBe('Assigned');
    expect(String(dbOrder.deliveryPartnerId)).not.toBe(String(strangerUser._id));
  });
});
