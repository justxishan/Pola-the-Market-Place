// Batch 7 — Business Analytics.
// Covers: sales aggregation totals match seeded Delivered orders, date-
// range filtering excludes out-of-range orders, product/customer
// breakdowns aggregate correctly, and the overview endpoint both computes
// the right numbers and syncs them back onto Farmer.totalSales/averageRating.
const mongoose = require('mongoose');
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const Farmer = require('../models/Farmer');
const Customer = require('../models/Customer');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');

const analyticsService = require('../services/analyticsService');

let userCounter = 0;
const uniqueEmail = (label) => `${label}-${++userCounter}@example.com`;

async function makeUser(label, roleName) {
  const role = await Role.findOneAndUpdate(
    { roleName },
    { roleName },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const email = uniqueEmail(label);
  return User.create({
    roleId: role._id,
    username: email.split('@')[0],
    firstName: 'Test',
    lastName: roleName,
    email,
    password: 'not-checked-by-this-test',
    mobileNumber: '0770000001',
    termsAccepted: true
  });
}

async function makeFarmer(label = 'farmer') {
  const farmerUser = await makeUser(label, 'Farmer');
  const farmer = await Farmer.create({ userId: farmerUser._id, farmName: `Test Farm ${userCounter}` });
  return { farmerUser, farmer };
}

async function makeCustomer(label = 'customer') {
  const customerUser = await makeUser(label, 'Customer');
  const customer = await Customer.create({ userId: customerUser._id });
  return { customerUser, customer };
}

async function makeProduct(farmer, overrides = {}) {
  const category = await Category.create({ categoryName: `Category-${Date.now()}-${Math.random()}` });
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

const DELIVERY_ADDRESS = {
  receiverName: 'Test Receiver',
  street: '1 Test Rd',
  city: 'Colombo',
  district: 'Colombo',
  province: 'Western',
  postalCode: '00000'
};

async function makeOrder(farmer, customer, { status = 'Delivered', items, createdAt } = {}) {
  const totalAmount = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const order = await Order.create({
    customerId: customer._id,
    farmerId: farmer._id,
    checkoutGroupId: new mongoose.Types.ObjectId(),
    orderStatus: status,
    deliveryAddress: DELIVERY_ADDRESS,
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

  if (createdAt) {
  await Order.collection.updateOne({ _id: order._id }, { $set: { createdAt } });
}

  return order;
}

describe('analyticsService (Batch 7)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('getSalesAnalytics totals match seeded Delivered orders, excluding non-Delivered ones', async () => {
    const { farmerUser, farmer } = await makeFarmer();
    const { customer } = await makeCustomer();
    const product = await makeProduct(farmer);

    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 2 }]
    });
    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 3 }]
    });
    // Not Delivered — should be excluded from sales totals.
    await makeOrder(farmer, customer, {
      status: 'Placed',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 10 }]
    });

    const result = await analyticsService.getSalesAnalytics(farmerUser._id);
    expect(result.totalRevenue).toBe(500); // 200 + 300, not the 1000 Placed order
    expect(result.totalOrders).toBe(2);
  });

  test('getSalesAnalytics date-range filtering excludes orders outside the range', async () => {
    const { farmerUser, farmer } = await makeFarmer();
    const { customer } = await makeCustomer();
    const product = await makeProduct(farmer);

    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 1 }],
      createdAt: new Date('2024-01-01T00:00:00Z')
    });
    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 2 }],
      createdAt: new Date('2024-06-01T00:00:00Z')
    });

    const filtered = await analyticsService.getSalesAnalytics(farmerUser._id, {
      from: '2024-05-01',
      to: '2024-12-31'
    });
    expect(filtered.totalRevenue).toBe(200);
    expect(filtered.totalOrders).toBe(1);

    const unfiltered = await analyticsService.getSalesAnalytics(farmerUser._id);
    expect(unfiltered.totalRevenue).toBe(300);
    expect(unfiltered.totalOrders).toBe(2);
  });

  test('getProductAnalytics aggregates units sold and revenue per product across orders', async () => {
    const { farmerUser, farmer } = await makeFarmer();
    const { customer } = await makeCustomer();
    const tomatoes = await makeProduct(farmer, { productName: 'Tomatoes', unitPrice: 100 });
    const carrots = await makeProduct(farmer, { productName: 'Carrots', unitPrice: 50 });

    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [
        { productId: tomatoes._id, productName: 'Tomatoes', unitPrice: 100, quantity: 5 },
        { productId: carrots._id, productName: 'Carrots', unitPrice: 50, quantity: 2 }
      ]
    });
    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: tomatoes._id, productName: 'Tomatoes', unitPrice: 100, quantity: 3 }]
    });

    const result = await analyticsService.getProductAnalytics(farmerUser._id);

    const tomatoRow = result.topByRevenue.find((p) => String(p.productId) === String(tomatoes._id));
    expect(tomatoRow.unitsSold).toBe(8);
    expect(tomatoRow.revenue).toBe(800);

    // Tomatoes (800 revenue) should rank above Carrots (100 revenue).
    expect(String(result.topByRevenue[0].productId)).toBe(String(tomatoes._id));
    expect(String(result.bottomByRevenue[0].productId)).toBe(String(carrots._id));
  });

  test('getCustomerAnalytics counts repeat buyers and per-customer order volume', async () => {
    const { farmerUser, farmer } = await makeFarmer();
    const { customer: repeatCustomer } = await makeCustomer('repeat');
    const { customer: oneTimeCustomer } = await makeCustomer('onetime');
    const product = await makeProduct(farmer);

    await makeOrder(farmer, repeatCustomer, {
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 1 }]
    });
    await makeOrder(farmer, repeatCustomer, {
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 1 }]
    });
    await makeOrder(farmer, oneTimeCustomer, {
      items: [{ productId: product._id, productName: product.productName, unitPrice: 100, quantity: 1 }]
    });

    const result = await analyticsService.getCustomerAnalytics(farmerUser._id);
    expect(result.totalCustomers).toBe(2);
    expect(result.repeatBuyerCount).toBe(1);

    const repeatRow = result.customers.find((c) => String(c.customerId) === String(repeatCustomer._id));
    expect(repeatRow.orderCount).toBe(2);
    expect(repeatRow.totalSpent).toBe(200);
  });

  test('getOverview computes totals and syncs Farmer.totalSales/averageRating', async () => {
    const { farmerUser, farmer } = await makeFarmer();
    const { customer } = await makeCustomer();
    const wellRated = await makeProduct(farmer, {
      productName: 'Well Rated', averageRating: 5, reviewCount: 2, lowStockThreshold: 10, quantityAvailable: 20
    });
    const lowStock = await makeProduct(farmer, {
      productName: 'Low Stock', averageRating: 3, reviewCount: 1, lowStockThreshold: 10, quantityAvailable: 2
    });

    await makeOrder(farmer, customer, {
      status: 'Delivered',
      items: [{ productId: wellRated._id, productName: 'Well Rated', unitPrice: 100, quantity: 2 }]
    });
    await makeOrder(farmer, customer, { status: 'Placed', items: [{ productId: lowStock._id, productName: 'Low Stock', unitPrice: 50, quantity: 1 }] });

    const overview = await analyticsService.getOverview(farmerUser._id);

    expect(overview.totalRevenue).toBe(200); // only the Delivered order
    expect(overview.totalOrders).toBe(1);
    expect(overview.averageOrderValue).toBe(200);
    // Weighted: (5*2 + 3*1) / 3 = 13/3
    expect(overview.averageRating).toBeCloseTo(13 / 3, 5);
    expect(overview.lowStockCount).toBe(1);
    expect(overview.pendingOrdersCount).toBe(1);

    const updatedFarmer = await Farmer.findById(farmer._id);
    expect(updatedFarmer.totalSales).toBe(200);
    expect(updatedFarmer.averageRating).toBeCloseTo(13 / 3, 5);
  });
});
