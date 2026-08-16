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
const { makeCustomer, makeFarmerWithProduct } = require('./setup/factories');

const Order = require('../models/Order');
const Product = require('../models/Product');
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
    const { customerUser: user } = await makeCustomer();
    const { product } = await makeFarmerWithProduct('farmer', { quantityAvailable: 10 });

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
    const { customerUser: user } = await makeCustomer();
    const { product } = await makeFarmerWithProduct('farmer', { quantityAvailable: 10 });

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
    const { product } = await makeFarmerWithProduct('farmer', { quantityAvailable: 10 });

    const [order] = await orderService.placeOrder(owner.customerUser._id, {
      items: [{ productId: product._id, quantity: 1 }],
      deliveryAddress: DELIVERY_ADDRESS,
      paymentMethod: 'COD'
    });

    await expect(
      orderService.cancelOrder(stranger.customerUser._id, order._id)
    ).rejects.toMatchObject({ statusCode: 404 });

    // The owner's order should be untouched by the stranger's failed attempt.
    const stillPlaced = await Order.findById(order._id);
    expect(stillPlaced.orderStatus).toBe('Placed');
  });

  test('splits a cart spanning two farmers into two separate orders sharing one checkoutGroupId', async () => {
    const { customerUser: user } = await makeCustomer();
    const { product: productA } = await makeFarmerWithProduct('farmer', { quantityAvailable: 10 });
    const { product: productB } = await makeFarmerWithProduct('farmer', { quantityAvailable: 10 });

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