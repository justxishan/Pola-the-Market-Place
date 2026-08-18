// Admin Portal Batch 9 (Part 1) — Platform Analytics.
// Same mongodb-memory-server setup pattern as the other admin test files.
// Covers: revenue trend totals, the createdAt-immutability gotcha carried
// over from Farmer Batch 7 (raw driver updateOne to backdate test data),
// user growth cumulative counts, category breakdown, region breakdown,
// top farmers/products ranking, and retention cohort percentages.
const mongoose = require('mongoose');
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');
const { makeFarmer, makeCustomer } = require('./setup/factories');

const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');

const adminAnalyticsService = require('../services/adminAnalyticsService');

async function makeProduct(farmer, overrides = {}) {
  const category = await Category.create({ categoryName: overrides.categoryName || `Category-${Date.now()}-${Math.random()}` });
  delete overrides.categoryName;
  return Product.create({
    farmerId: farmer._id,
    categoryId: category._id,
    productName: 'Tomatoes',
    unitPrice: 100,
    unit: 'kg',
    quantityAvailable: 10,
    ...overrides
  });
}

const DELIVERY_ADDRESS = (province = 'Western') => ({
  receiverName: 'Test Receiver',
  street: '1 Test Rd',
  city: 'Colombo',
  district: 'Colombo',
  province,
  postalCode: '00000'
});

async function makeOrder(farmer, customer, { status = 'Delivered', items, createdAt, province = 'Western' } = {}) {
  const totalAmount = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const order = await Order.create({
    customerId: customer._id,
    farmerId: farmer._id,
    checkoutGroupId: new mongoose.Types.ObjectId(),
    orderStatus: status,
    deliveryAddress: DELIVERY_ADDRESS(province),
    totalAmount
  });

  await OrderItem.insertMany(items.map((i) => ({
    orderId: order._id,
    productId: i.productId,
    farmerId: farmer._id,
    productName: i.productName,
    quantity: i.quantity,
    unitPrice: i.unitPrice,
    subtotal: i.unitPrice * i.quantity
  })));

  // createdAt is immutable under Mongoose 7+'s default timestamps behavior —
  // must go through the raw driver, not Order.updateOne, same fix Farmer
  // Batch 7 needed for backdating test data.
  if (createdAt) {
    await Order.collection.updateOne({ _id: order._id }, { $set: { createdAt } });
  }

  return order;
}

describe('adminAnalyticsService (Batch 9 Part 1 — Platform Analytics)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('getRevenueTrend buckets Delivered orders by month, excludes non-Delivered ones', async () => {
    const { farmer } = await makeFarmer();
    const { customer } = await makeCustomer();
    const product = await makeProduct(farmer);

    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 2 }],
      createdAt: new Date('2026-06-15T00:00:00Z')
    });
    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 3 }],
      createdAt: new Date('2026-07-01T00:00:00Z')
    });
    await makeOrder(farmer, customer, {
      status: 'Placed',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 10 }],
      createdAt: new Date('2026-07-01T00:00:00Z')
    });

    const trend = await adminAnalyticsService.getRevenueTrend({});
    const june = trend.find((m) => m.month === '2026-06');
    const july = trend.find((m) => m.month === '2026-07');

    expect(june.revenue).toBe(200);
    expect(july.revenue).toBe(300); // not 1300 — the Placed order is excluded
  });

  test('getRevenueTrend date-range filtering excludes months outside the range', async () => {
    const { farmer } = await makeFarmer();
    const { customer } = await makeCustomer();
    const product = await makeProduct(farmer);

    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 1 }],
      createdAt: new Date('2024-01-15T00:00:00Z')
    });
    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 2 }],
      createdAt: new Date('2024-06-15T00:00:00Z')
    });

    const filtered = await adminAnalyticsService.getRevenueTrend({ from: '2024-05-01', to: '2024-12-31' });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].revenue).toBe(200);
  });

  test('getUserGrowthTrend returns cumulative customer/farmer counts by signup month', async () => {
    await makeCustomer('jan-cust');
    // Force distinct signup months via raw driver update (createdAt is
    // otherwise stamped "now" by timestamps, same immutability gotcha).
    const Customer = require('../models/Customer');
    const User = require('../models/User');

    const allCustomers = await Customer.find();
    const c1 = allCustomers[allCustomers.length - 1];
    await User.collection.updateOne({ _id: c1.userId }, { $set: { createdAt: new Date('2026-01-10T00:00:00Z') } });

    await makeCustomer('feb-cust');
    const allCustomers2 = await Customer.find();
    const c2 = allCustomers2[allCustomers2.length - 1];
    await User.collection.updateOne({ _id: c2.userId }, { $set: { createdAt: new Date('2026-02-10T00:00:00Z') } });

    const trend = await adminAnalyticsService.getUserGrowthTrend({});
    const jan = trend.find((m) => m.month === '2026-01');
    const feb = trend.find((m) => m.month === '2026-02');

    expect(jan.customers).toBe(1);
    expect(feb.customers).toBe(2); // cumulative, not per-month new signups
  });

  test('getCategoryBreakdown sums revenue per category over Delivered orders', async () => {
    const { farmer } = await makeFarmer();
    const { customer } = await makeCustomer();
    const veggies = await makeProduct(farmer, { productName: 'Carrots', unitPrice: 100, categoryName: 'Vegetables' });
    const rice = await makeProduct(farmer, { productName: 'Samba Rice', unitPrice: 200, categoryName: 'Rice & Grains' });

    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [
        { productId: veggies._id, productName: 'Carrots', unitPrice: 100, quantity: 3 },
        { productId: rice._id, productName: 'Samba Rice', unitPrice: 200, quantity: 1 }
      ]
    });

    const breakdown = await adminAnalyticsService.getCategoryBreakdown({});
    const veggieRow = breakdown.find((c) => c.category === 'Vegetables');
    const riceRow = breakdown.find((c) => c.category === 'Rice & Grains');

    expect(veggieRow.revenue).toBe(300);
    expect(riceRow.revenue).toBe(200);
  });

  test('getRegionBreakdown counts orders per delivery province regardless of order status', async () => {
    const { farmer } = await makeFarmer();
    const { customer } = await makeCustomer();
    const product = await makeProduct(farmer);

    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 1 }],
      province: 'Western'
    });
    await makeOrder(farmer, customer, {
      status: 'Placed',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 1 }],
      province: 'Western'
    });
    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 1 }],
      province: 'Central'
    });

    const regions = await adminAnalyticsService.getRegionBreakdown({});
    const western = regions.find((r) => r.region === 'Western');
    const central = regions.find((r) => r.region === 'Central');

    expect(western.orders).toBe(2); // includes the non-Delivered order — demand view, not fulfillment
    expect(central.orders).toBe(1);
  });

  test('getTopFarmers ranks by total Delivered sales and attaches name/farm/rating', async () => {
    const { farmer: bigFarmer } = await makeFarmer('big');
    const { farmer: smallFarmer } = await makeFarmer('small');
    const { customer } = await makeCustomer();
    const bigProduct = await makeProduct(bigFarmer, { unitPrice: 500 });
    const smallProduct = await makeProduct(smallFarmer, { unitPrice: 50 });

    await makeOrder(bigFarmer, customer, {
      status: 'Delivered',
      items: [{ productId: bigProduct._id, productName: bigProduct.productName, unitPrice: 500, quantity: 2 }]
    });
    await makeOrder(smallFarmer, customer, {
      status: 'Delivered',
      items: [{ productId: smallProduct._id, productName: smallProduct.productName, unitPrice: 50, quantity: 1 }]
    });

    const top = await adminAnalyticsService.getTopFarmers({});
    expect(String(top[0].farmerId)).toBe(String(bigFarmer._id));
    expect(top[0].sales).toBe(1000);
    expect(top[0].farm).toBe(bigFarmer.farmName);
  });

  test('getTopProducts ranks by revenue over Delivered orders', async () => {
    const { farmer } = await makeFarmer();
    const { customer } = await makeCustomer();
    const cinnamon = await makeProduct(farmer, { productName: 'Ceylon Cinnamon', unitPrice: 1800 });
    const carrots = await makeProduct(farmer, { productName: 'Carrots', unitPrice: 100 });

    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [
        { productId: cinnamon._id, productName: 'Ceylon Cinnamon', unitPrice: 1800, quantity: 1 },
        { productId: carrots._id, productName: 'Carrots', unitPrice: 100, quantity: 2 }
      ]
    });

    const top = await adminAnalyticsService.getTopProducts({});
    expect(top[0].name).toBe('Ceylon Cinnamon');
    expect(top[0].revenue).toBe(1800);
  });

  test('getRetentionCohorts computes real % of a cohort active in the signup month', async () => {
    const { farmer } = await makeFarmer();
    const { customer: activeCustomer } = await makeCustomer('active');
    const { customer: inactiveCustomer } = await makeCustomer('inactive');
    const product = await makeProduct(farmer);

    const User = require('../models/User');
    await User.collection.updateOne({ _id: activeCustomer.userId }, { $set: { createdAt: new Date('2026-03-05T00:00:00Z') } });
    await User.collection.updateOne({ _id: inactiveCustomer.userId }, { $set: { createdAt: new Date('2026-03-05T00:00:00Z') } });
    const Customer = require('../models/Customer');
    await Customer.collection.updateOne({ _id: activeCustomer._id }, { $set: { createdAt: new Date('2026-03-05T00:00:00Z') } });
    await Customer.collection.updateOne({ _id: inactiveCustomer._id }, { $set: { createdAt: new Date('2026-03-05T00:00:00Z') } });

    // Only the active customer orders during the March 2026 cohort month.
    await makeOrder(farmer, activeCustomer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 1 }],
      createdAt: new Date('2026-03-10T00:00:00Z')
    });

    const cohorts = await adminAnalyticsService.getRetentionCohorts();
    const march = cohorts.find((c) => c.cohort === 'Mar 2026');

    expect(march.cohortSize).toBe(2);
    expect(march.month1).toBe(50); // 1 of 2 active in signup month
  });

  test('getOverview derives revenueThisMonth and momGrowthPct from getRevenueTrend', async () => {
    const { farmer } = await makeFarmer();
    const { customer } = await makeCustomer();
    const product = await makeProduct(farmer);

    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 10 }],
      createdAt: new Date('2026-06-15T00:00:00Z')
    });
    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 20 }],
      createdAt: new Date('2026-07-15T00:00:00Z')
    });

    const overview = await adminAnalyticsService.getOverview();
    expect(overview.revenueThisMonth).toBe(2000);
    expect(overview.momGrowthPct).toBeCloseTo(100, 5); // 1000 -> 2000
  });
});
