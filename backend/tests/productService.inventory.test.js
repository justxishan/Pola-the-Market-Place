// Batch 3 — Inventory Management.
// Covers the minimum bar named in POLA-Farmer-Backend-Batched-Plan.md
// Batch 3, item 8: manual adjustment writes a correct log entry, low-stock
// listing reflects threshold correctly, and ownership scoping — plus the
// order/cancellation InventoryLog retrofit and the low-stock notification
// crossing check.
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const Category = require('../models/Category');
const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');
const Notification = require('../models/Notification');
const productService = require('../services/productService');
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

async function makeFarmerWithProduct(label = 'farmer', productOverrides = {}) {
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
    quantityAvailable: 10,
    lowStockThreshold: 5,
    ...productOverrides
  });
  return { farmerUser, farmer, product };
}

describe('productService inventory management (Batch 3)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('adjustStock with a relative delta updates quantity and writes a correct log entry', async () => {
    const { farmerUser, product } = await makeFarmerWithProduct('farmer', { quantityAvailable: 20, lowStockThreshold: 5 });

    const { product: updated, log } = await productService.adjustStock(farmerUser._id, product._id, {
      delta: -8,
      reason: 'spoilage'
    });

    expect(updated.quantityAvailable).toBe(12);
    expect(log.change).toBe(-8);
    expect(log.reason).toBe('spoilage');
    expect(log.resultingQuantity).toBe(12);

    const stored = await InventoryLog.findById(log._id);
    expect(stored).not.toBeNull();
    expect(String(stored.productId)).toBe(String(product._id));
  });

  test('adjustStock with an absolute quantity sets stock directly and defaults reason to manual', async () => {
    const { farmerUser, product } = await makeFarmerWithProduct('farmer', { quantityAvailable: 20, lowStockThreshold: 5 });

    const { product: updated, log } = await productService.adjustStock(farmerUser._id, product._id, {
      quantity: 3
    });

    expect(updated.quantityAvailable).toBe(3);
    expect(log.change).toBe(-17); // 3 - 20
    expect(log.reason).toBe('manual');
  });

  test('adjustStock rejects a resulting negative stock and leaves the product untouched', async () => {
    const { farmerUser, product } = await makeFarmerWithProduct('farmer', { quantityAvailable: 5 });

    await expect(
      productService.adjustStock(farmerUser._id, product._id, { delta: -10 })
    ).rejects.toMatchObject({ statusCode: 400 });

    const untouched = await Product.findById(product._id);
    expect(untouched.quantityAvailable).toBe(5);
  });

  test('adjustStock fires a low-stock notification only on the crossing, not on every subsequent adjustment', async () => {
    const { farmerUser, product } = await makeFarmerWithProduct('farmer', { quantityAvailable: 20, lowStockThreshold: 5 });

    // 20 -> 4: crosses the threshold, should notify.
    await productService.adjustStock(farmerUser._id, product._id, { delta: -16 });
    let notifications = await Notification.find({ userId: farmerUser._id, type: 'system' });
    expect(notifications).toHaveLength(1);
    expect(notifications[0].title).toBe('Low Stock Alert');

    // 4 -> 2: still below threshold, but not a new crossing — no 2nd notification.
    await productService.adjustStock(farmerUser._id, product._id, { delta: -2 });
    notifications = await Notification.find({ userId: farmerUser._id, type: 'system' });
    expect(notifications).toHaveLength(1);
  });

  test('scopes adjustStock to the requesting farmer\'s own product (BOLA-safe)', async () => {
    const { product } = await makeFarmerWithProduct('owner');
    const { farmerUser: strangerUser } = await makeFarmerWithProduct('stranger');

    await expect(
      productService.adjustStock(strangerUser._id, product._id, { delta: 5 })
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  test('getLowStockProducts returns only products at or below their own threshold, scoped to the farmer', async () => {
    const { farmerUser } = await makeFarmerWithProduct('farmer-low', { quantityAvailable: 3, lowStockThreshold: 5 });
    // A second, well-stocked product for the same farmer.
    const farmer = await Farmer.findOne({ userId: farmerUser._id });
    const category = await Category.create({ categoryName: `Category-${Date.now()}-${Math.random()}` });
    await Product.create({
      farmerId: farmer._id,
      categoryId: category._id,
      productName: 'Carrots',
      unitPrice: 80,
      unit: 'kg',
      quantityAvailable: 50,
      lowStockThreshold: 5
    });

    const lowStock = await productService.getLowStockProducts(farmerUser._id);
    expect(lowStock).toHaveLength(1);
    expect(lowStock[0].productName).toBe('Tomatoes');
  });

  test('placing an order writes an InventoryLog entry with reason "order"', async () => {
    const { user: buyerUser } = await makeCustomer();
    const { farmer, product } = await makeFarmerWithProduct('farmer', { quantityAvailable: 10 });

    const [order] = await orderService.placeOrder(buyerUser._id, {
      items: [{ productId: product._id, quantity: 3 }],
      deliveryAddress: DELIVERY_ADDRESS,
      paymentMethod: 'COD'
    });

    const logs = await InventoryLog.find({ farmerId: farmer._id, reason: 'order' });
    expect(logs).toHaveLength(1);
    expect(logs[0].change).toBe(-3);
    expect(logs[0].resultingQuantity).toBe(7);
    expect(String(logs[0].productId)).toBe(String(product._id));
  });

  test('cancelling an order writes an InventoryLog entry with reason "cancellation"', async () => {
    const { user: buyerUser } = await makeCustomer();
    const { farmer, product } = await makeFarmerWithProduct('farmer', { quantityAvailable: 10 });

    const [order] = await orderService.placeOrder(buyerUser._id, {
      items: [{ productId: product._id, quantity: 3 }],
      deliveryAddress: DELIVERY_ADDRESS,
      paymentMethod: 'COD'
    });

    await orderService.cancelOrder(buyerUser._id, order._id, 'Changed my mind');

    const cancellationLogs = await InventoryLog.find({ farmerId: farmer._id, reason: 'cancellation' });
    expect(cancellationLogs).toHaveLength(1);
    expect(cancellationLogs[0].change).toBe(3);
    expect(cancellationLogs[0].resultingQuantity).toBe(10);
  });

  test('getInventoryLogs paginates and filters by reason, scoped to the requesting farmer', async () => {
    const { farmerUser, product } = await makeFarmerWithProduct('farmer', { quantityAvailable: 50 });

    await productService.adjustStock(farmerUser._id, product._id, { delta: 10, reason: 'manual' });
    await productService.adjustStock(farmerUser._id, product._id, { delta: -5, reason: 'spoilage' });

    const allLogs = await productService.getInventoryLogs(farmerUser._id, {});
    expect(allLogs.total).toBe(2);

    const spoilageOnly = await productService.getInventoryLogs(farmerUser._id, { reason: 'spoilage' });
    expect(spoilageOnly.total).toBe(1);
    expect(spoilageOnly.items[0].reason).toBe('spoilage');
  });
});
