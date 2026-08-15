// Batch 2 — Full Order Lifecycle Management.
// Covers the farmer-facing status-transition endpoints (confirm/reject/
// prepare/dispatch), the shared transition guard rejecting illegal jumps,
// and BOLA-safe ownership scoping — the four things called out as the
// minimum test bar in POLA-Farmer-Backend-Batched-Plan.md Batch 2, item 10.
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const orderService = require('../services/orderService');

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

async function makeCustomer(label = 'buyer') {
  const role = await Role.findOneAndUpdate(
    { roleName: 'Customer' },
    { roleName: 'Customer' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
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

async function makeFarmerWithProduct(label = 'farmer', quantityAvailable = 10) {
  const farmerRole = await Role.findOneAndUpdate(
    { roleName: 'Farmer' },
    { roleName: 'Farmer' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const email = uniqueEmail(label);
  const farmerUser = await User.create({
    roleId: farmerRole._id,
    username: email.split('@')[0],
    firstName: 'Farm',
    lastName: 'Er',
    email,
    password: 'not-checked-by-this-test',
    mobileNumber: '0770000001',
    termsAccepted: true
  });
  const farmer = await Farmer.create({ userId: farmerUser._id, farmName: `Test Farm ${userCounter}` });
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

async function placeTestOrder(buyerUser, product, quantity = 2) {
  const [order] = await orderService.placeOrder(buyerUser._id, {
    items: [{ productId: product._id, quantity }],
    deliveryAddress: DELIVERY_ADDRESS,
    paymentMethod: 'COD'
  });
  return order;
}

describe('orderService farmer lifecycle (Batch 2)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('walks a Placed order through Confirmed -> Preparing -> OutForDelivery, notifying the customer at each step', async () => {
    const { user: buyerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerWithProduct();
    const order = await placeTestOrder(buyerUser, product);

    const confirmed = await orderService.confirmOrder(farmerUser._id, order._id);
    expect(confirmed.orderStatus).toBe('Confirmed');

    const preparing = await orderService.prepareOrder(farmerUser._id, order._id);
    expect(preparing.orderStatus).toBe('Preparing');

    const dispatched = await orderService.dispatchOrder(farmerUser._id, order._id);
    expect(dispatched.orderStatus).toBe('OutForDelivery');

    const notifications = await Notification.find({ userId: buyerUser._id, type: 'order' });
    const titles = notifications.map((n) => n.title);
    expect(titles).toEqual(
      expect.arrayContaining(['Order Confirmed', 'Order Being Prepared', 'Order Out for Delivery'])
    );
  });

  test('rejects an illegal transition (dispatch before confirm/prepare) with a 400 and leaves status untouched', async () => {
    const { user: buyerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerWithProduct();
    const order = await placeTestOrder(buyerUser, product);

    await expect(
      orderService.dispatchOrder(farmerUser._id, order._id)
    ).rejects.toMatchObject({ statusCode: 400 });

    const untouched = await Order.findById(order._id);
    expect(untouched.orderStatus).toBe('Placed');
  });

  test('rejects confirming an order that is already Preparing (no going backwards)', async () => {
    const { user: buyerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerWithProduct();
    const order = await placeTestOrder(buyerUser, product);

    await orderService.confirmOrder(farmerUser._id, order._id);
    await orderService.prepareOrder(farmerUser._id, order._id);

    await expect(
      orderService.confirmOrder(farmerUser._id, order._id)
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  test('rejectOrder restocks the product, sets Cancelled + cancelReason, and notifies the customer', async () => {
    const { user: buyerUser } = await makeCustomer();
    const { farmerUser, product } = await makeFarmerWithProduct('farmer', 10);
    const order = await placeTestOrder(buyerUser, product, 4);

    const rejected = await orderService.rejectOrder(farmerUser._id, order._id, 'Out of season');

    expect(rejected.orderStatus).toBe('Cancelled');
    expect(rejected.cancelReason).toBe('Out of season');

    const restocked = await Product.findById(product._id);
    expect(restocked.quantityAvailable).toBe(10); // 10 - 4 placed + 4 restocked

    const notifications = await Notification.find({ userId: buyerUser._id, type: 'order' });
    expect(notifications.some((n) => n.title === 'Order Rejected')).toBe(true);
  });

  test('scopes every farmer lifecycle action to the requesting farmer\'s own order (BOLA-safe)', async () => {
    const { user: buyerUser } = await makeCustomer();
    const { farmerUser: ownerFarmerUser, product } = await makeFarmerWithProduct('owner');
    const { farmerUser: strangerFarmerUser } = await makeFarmerWithProduct('stranger');
    const order = await placeTestOrder(buyerUser, product);

    await expect(
      orderService.confirmOrder(strangerFarmerUser._id, order._id)
    ).rejects.toMatchObject({ statusCode: 404 });

    await expect(
      orderService.getFarmerOrderById(strangerFarmerUser._id, order._id)
    ).rejects.toMatchObject({ statusCode: 404 });

    // The real owner can still act on it — proves the 404 above was scoping,
    // not something wrong with the order itself.
    const confirmed = await orderService.confirmOrder(ownerFarmerUser._id, order._id);
    expect(confirmed.orderStatus).toBe('Confirmed');
  });

  test('placeOrder notifies the farmer of a new order, and getFarmerOrders lists only that farmer\'s orders', async () => {
    const { user: buyerUser } = await makeCustomer();
    const { farmerUser: farmerAUser, product: productA } = await makeFarmerWithProduct('farmerA');
    const { farmerUser: farmerBUser, product: productB } = await makeFarmerWithProduct('farmerB');

    await orderService.placeOrder(buyerUser._id, {
      items: [
        { productId: productA._id, quantity: 1 },
        { productId: productB._id, quantity: 1 }
      ],
      deliveryAddress: DELIVERY_ADDRESS,
      paymentMethod: 'COD'
    });

    const farmerANotifications = await Notification.find({ userId: farmerAUser._id, type: 'order' });
    expect(farmerANotifications.some((n) => n.title === 'New Order Received')).toBe(true);

    const farmerAOrders = await orderService.getFarmerOrders(farmerAUser._id);
    const farmerBOrders = await orderService.getFarmerOrders(farmerBUser._id);

    expect(farmerAOrders).toHaveLength(1);
    expect(farmerBOrders).toHaveLength(1);
    expect(String(farmerAOrders[0]._id)).not.toBe(String(farmerBOrders[0]._id));
  });
});
