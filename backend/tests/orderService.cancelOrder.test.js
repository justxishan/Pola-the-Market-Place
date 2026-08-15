// Phase 1 Definition of Done (pola-phase1-customer-portal.md §10) calls this
// out by name as a minimum-bar test: cancelOrder mutates state with a
// restock + rollback-relevant transaction, so it's the highest-value place
// in this phase to have real coverage rather than none.
//
// Phase 2 / Step 2.1: orderService.placeOrder now returns an ARRAY of
// orders (one per farmer in the cart — see models/Order.js ADR). Every
// call site below was updated from `const order = await placeOrder(...)`
// to `const [order] = await placeOrder(...)` since every test here only
// ever orders from one farmer.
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

async function makeProduct(quantityAvailable = 10) {
  const farmerRole = await Role.findOneAndUpdate(
    { roleName: 'Farmer' },
    { roleName: 'Farmer' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const email = uniqueEmail('farmer');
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
  const farmer = await Farmer.create({ userId: farmerUser._id, farmName: 'Test Farm' });
  const category = await Category.create({ categoryName: `Category-${Date.now()}-${Math.random()}` });
  return Product.create({
    farmerId: farmer._id,
    categoryId: category._id,
    productName: 'Tomatoes',
    unitPrice: 100,
    unit: 'kg',
    quantityAvailable
  });
}

describe('orderService.cancelOrder', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('cancels a Placed order, restocks the product, and notifies the customer', async () => {
    const { user } = await makeCustomer();
    const product = await makeProduct(10);

    const [order] = await orderService.placeOrder(user._id, {
      items: [{ productId: product._id, quantity: 3 }],
      deliveryAddress: DELIVERY_ADDRESS,
      paymentMethod: 'COD'
    });

    const cancelled = await orderService.cancelOrder(user._id, order._id, 'Changed my mind');

    expect(cancelled.orderStatus).toBe('Cancelled');
    expect(cancelled.cancelReason).toBe('Changed my mind');

    const restocked = await Product.findById(product._id);
    expect(restocked.quantityAvailable).toBe(10); // 10 - 3 placed + 3 restocked

    // Phase 1 / Step 7: cancelling should also produce an order notification.
    const notifications = await Notification.find({ userId: user._id, type: 'order' });
    expect(notifications.some((n) => n.title === 'Order Cancelled')).toBe(true);
  });

  test('rejects cancelling an order that is already Preparing or later, and leaves stock untouched', async () => {
    const { user } = await makeCustomer();
    const product = await makeProduct(10);

    const [order] = await orderService.placeOrder(user._id, {
      items: [{ productId: product._id, quantity: 2 }],
      deliveryAddress: DELIVERY_ADDRESS,
      paymentMethod: 'COD'
    });

    await Order.findByIdAndUpdate(order._id, { orderStatus: 'Preparing' });

    await expect(orderService.cancelOrder(user._id, order._id)).rejects.toMatchObject({
      statusCode: 400
    });

    const untouched = await Product.findById(product._id);
    expect(untouched.quantityAvailable).toBe(8); // 10 - 2, no restock — cancel was rejected
  });

  test('scopes cancellation to the requesting customer\'s own order (BOLA-safe)', async () => {
    const owner = await makeCustomer('owner');
    const stranger = await makeCustomer('stranger');
    const product = await makeProduct(10);

    const [order] = await orderService.placeOrder(owner.user._id, {
      items: [{ productId: product._id, quantity: 1 }],
      deliveryAddress: DELIVERY_ADDRESS,
      paymentMethod: 'COD'
    });

    await expect(
      orderService.cancelOrder(stranger.user._id, order._id)
    ).rejects.toMatchObject({ statusCode: 404 });

    // The owner's order should be untouched by the stranger's failed attempt.
    const stillPlaced = await Order.findById(order._id);
    expect(stillPlaced.orderStatus).toBe('Placed');
  });

  test('splits a cart spanning two farmers into two separate orders sharing one checkoutGroupId', async () => {
    const { user } = await makeCustomer();
    const productA = await makeProduct(10);
    const productB = await makeProduct(10);

    const orders = await orderService.placeOrder(user._id, {
      items: [
        { productId: productA._id, quantity: 2 },
        { productId: productB._id, quantity: 1 }
      ],
      deliveryAddress: DELIVERY_ADDRESS,
      paymentMethod: 'COD'
    });

    expect(orders).toHaveLength(2);
    expect(String(orders[0].checkoutGroupId)).toBe(String(orders[1].checkoutGroupId));
    expect(String(orders[0].farmerId)).not.toBe(String(orders[1].farmerId));

    // Cancelling one split order must not touch the other.
    const cancelled = await orderService.cancelOrder(user._id, orders[0]._id, 'Only this one');
    expect(cancelled.orderStatus).toBe('Cancelled');

    const other = await Order.findById(orders[1]._id);
    expect(other.orderStatus).toBe('Placed');
  });
});
