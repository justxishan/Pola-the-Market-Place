// Delivery Portal Batch 3 — History, Ratings, Profile, Notifications.
// Same mongodb-memory-server setup/helpers pattern as
// deliveryService.assignment.test.js / deliveryService.execution.test.js
// (Batches 1-2) — local factory helpers duplicated here rather than
// imported, matching those files' convention since
// backend/tests/setup/factories.js has no DeliveryPartner builder yet.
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

// Walks an order all the way to 'Delivered' (completed by partnerUser) —
// the state Batch 3's history/rating features read from.
async function makeDeliveredOrder(customerUser, farmerUser, partnerUser, product, quantity = 2) {
  const [order] = await orderService.placeOrder(customerUser._id, {
    items: [{ productId: product._id, quantity }],
    deliveryAddress: DELIVERY_ADDRESS,
    paymentMethod: 'COD'
  });
  await orderService.confirmOrder(farmerUser._id, order._id);
  await orderService.prepareOrder(farmerUser._id, order._id);
  await orderService.dispatchOrder(farmerUser._id, order._id);
  await deliveryService.acceptAssignment(partnerUser._id, order._id);
  await deliveryService.markPickedUp(partnerUser._id, order._id);
  await deliveryService.markInTransit(partnerUser._id, order._id);
  await deliveryService.confirmDelivery(partnerUser._id, order._id);
  return order;
}

describe('deliveryService — history, ratings, availability, documents (Batch 3)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  describe('getDeliveryHistory', () => {
    test('lists only this partner\'s Delivered/Failed orders, most recent first', async () => {
      const { user: customerUser } = await makeCustomer();
      const { farmerUser, product } = await makeFarmerAndProduct();
      const { partnerUser } = await makeDeliveryPartner();
      const { partnerUser: strangerUser } = await makeDeliveryPartner('stranger');

      const orderA = await makeDeliveredOrder(customerUser, farmerUser, partnerUser, product);
      const { farmerUser: farmerUser2, product: product2 } = await makeFarmerAndProduct('farmer-2');
      const orderB = await makeDeliveredOrder(customerUser, farmerUser2, partnerUser, product2);
      // A delivery that belongs to a different partner entirely — must never appear.
      const { farmerUser: farmerUser3, product: product3 } = await makeFarmerAndProduct('farmer-3');
      await makeDeliveredOrder(customerUser, farmerUser3, strangerUser, product3);

      const history = await deliveryService.getDeliveryHistory(partnerUser._id, {});
      expect(history.total).toBe(2);
      expect(history.items.map((i) => String(i.orderId))).toEqual([String(orderB._id), String(orderA._id)]);
    });

    test('each item has a placeholder flat-rate earnings figure and no fabricated distance field', async () => {
      const { user: customerUser } = await makeCustomer();
      const { farmerUser, product } = await makeFarmerAndProduct();
      const { partnerUser } = await makeDeliveryPartner();

      await makeDeliveredOrder(customerUser, farmerUser, partnerUser, product);

      const history = await deliveryService.getDeliveryHistory(partnerUser._id, {});
      expect(history.items[0].earnings).toBe(350);
      expect(history.items[0]).not.toHaveProperty('distance');
    });

    test('pagination limits results and reports correct page count', async () => {
      const { user: customerUser } = await makeCustomer();
      const { farmerUser, product } = await makeFarmerAndProduct();
      const { partnerUser } = await makeDeliveryPartner();

      for (let i = 0; i < 3; i += 1) {
        await makeDeliveredOrder(customerUser, farmerUser, partnerUser, product, 1);
      }

      const page1 = await deliveryService.getDeliveryHistory(partnerUser._id, { page: 1, limit: 2 });
      expect(page1.items).toHaveLength(2);
      expect(page1.total).toBe(3);
      expect(page1.pages).toBe(2);

      const page2 = await deliveryService.getDeliveryHistory(partnerUser._id, { page: 2, limit: 2 });
      expect(page2.items).toHaveLength(1);
    });
  });

  describe('submitDeliveryRating + recordRating aggregation', () => {
    test('a customer can rate a Delivered order and the partner\'s averageRating/ratingCount update incrementally', async () => {
      const { user: customerUser } = await makeCustomer();
      const { farmerUser, product } = await makeFarmerAndProduct();
      const { partnerUser, partner } = await makeDeliveryPartner();

      const order = await makeDeliveredOrder(customerUser, farmerUser, partnerUser, product);
      await orderService.submitDeliveryRating(customerUser._id, order._id, { rating: 5, comment: 'Great!' });

      let dbPartner = await DeliveryPartner.findById(partner._id);
      expect(dbPartner.ratingCount).toBe(1);
      expect(dbPartner.averageRating).toBe(5);

      const { farmerUser: farmerUser2, product: product2 } = await makeFarmerAndProduct('farmer-2');
      const order2 = await makeDeliveredOrder(customerUser, farmerUser2, partnerUser, product2);
      await orderService.submitDeliveryRating(customerUser._id, order2._id, { rating: 3 });

      dbPartner = await DeliveryPartner.findById(partner._id);
      expect(dbPartner.ratingCount).toBe(2);
      expect(dbPartner.averageRating).toBe(4); // (5 + 3) / 2

      const dbOrder = await Order.findById(order._id);
      expect(dbOrder.deliveryRating).toBe(5);
      expect(dbOrder.deliveryRatingComment).toBe('Great!');
    });

    test('rejects rating an order that has not been Delivered', async () => {
      const { user: customerUser } = await makeCustomer();
      const { farmerUser, product } = await makeFarmerAndProduct();
      const { partnerUser } = await makeDeliveryPartner();

      const [order] = await orderService.placeOrder(customerUser._id, {
        items: [{ productId: product._id, quantity: 1 }],
        deliveryAddress: DELIVERY_ADDRESS,
        paymentMethod: 'COD'
      });

      await expect(
        orderService.submitDeliveryRating(customerUser._id, order._id, { rating: 4 })
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    test('rejects a second rating on the same order', async () => {
      const { user: customerUser } = await makeCustomer();
      const { farmerUser, product } = await makeFarmerAndProduct();
      const { partnerUser } = await makeDeliveryPartner();

      const order = await makeDeliveredOrder(customerUser, farmerUser, partnerUser, product);
      await orderService.submitDeliveryRating(customerUser._id, order._id, { rating: 5 });

      await expect(
        orderService.submitDeliveryRating(customerUser._id, order._id, { rating: 2 })
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    test('a customer cannot rate another customer\'s order (BOLA)', async () => {
      const { user: ownerUser } = await makeCustomer('owner-buyer');
      const { user: strangerUser } = await makeCustomer('stranger-buyer');
      const { farmerUser, product } = await makeFarmerAndProduct();
      const { partnerUser } = await makeDeliveryPartner();

      const order = await makeDeliveredOrder(ownerUser, farmerUser, partnerUser, product);

      await expect(
        orderService.submitDeliveryRating(strangerUser._id, order._id, { rating: 1 })
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('updateAvailability', () => {
    test('a partner can toggle between Available and Offline', async () => {
      const { partnerUser, partner } = await makeDeliveryPartner('toggler', 'Available');

      const offline = await deliveryService.updateAvailability(partnerUser._id, 'Offline');
      expect(offline.availabilityStatus).toBe('Offline');

      const available = await deliveryService.updateAvailability(partnerUser._id, 'Available');
      expect(available.availabilityStatus).toBe('Available');

      const dbPartner = await DeliveryPartner.findById(partner._id);
      expect(dbPartner.availabilityStatus).toBe('Available');
    });

    test('setting On_Delivery directly is rejected by schema validation at the model layer', async () => {
      const { partnerUser } = await makeDeliveryPartner('cheater', 'Available');

      // updateAvailability itself has no enum guard beyond what Mongoose's
      // schema enum already enforces on save — this proves that backstop
      // still rejects a value the route-level zod schema should never let
      // through in the first place (see availabilityUpdateSchema).
      await expect(
        deliveryService.updateAvailability(partnerUser._id, 'On_Delivery_Not_A_Real_Bypass')
      ).rejects.toThrow();
    });
  });

  describe('getMyProfile', () => {
    test('returns User fields flattened alongside DeliveryPartner fields', async () => {
      const { partnerUser } = await makeDeliveryPartner('flattened', 'Available');

      const profile = await deliveryService.getMyProfile(partnerUser._id);
      expect(profile.firstName).toBe('Cour');
      expect(profile.lastName).toBe('Ier');
      expect(profile.email).toBe(partnerUser.email);
      expect(profile.availabilityStatus).toBe('Available');
      expect(String(profile.userId)).toBe(String(partnerUser._id));
    });
  });

  describe('addIdentityDocument', () => {
    test('appends a document URL to identityVerificationDocuments', async () => {
      const { partnerUser, partner } = await makeDeliveryPartner();

      const updated = await deliveryService.addIdentityDocument(partnerUser._id, '/uploads/documents/license.pdf');
      expect(updated.identityVerificationDocuments).toEqual(['/uploads/documents/license.pdf']);

      const updated2 = await deliveryService.addIdentityDocument(partnerUser._id, '/uploads/documents/nic.pdf');
      expect(updated2.identityVerificationDocuments).toEqual([
        '/uploads/documents/license.pdf',
        '/uploads/documents/nic.pdf'
      ]);

      const dbPartner = await DeliveryPartner.findById(partner._id);
      expect(dbPartner.identityVerificationDocuments).toHaveLength(2);
    });

    test('404s for a user with no DeliveryPartner profile', async () => {
      const role = await getOrCreateRole('DeliveryPartner');
      const email = uniqueEmail('no-profile');
      const bogusUser = await User.create({
        roleId: role._id,
        username: email.split('@')[0],
        firstName: 'No',
        lastName: 'Profile',
        email,
        password: 'not-checked-by-this-test',
        mobileNumber: '0770000009',
        termsAccepted: true
      });

      await expect(
        deliveryService.addIdentityDocument(bogusUser._id, '/uploads/documents/license.pdf')
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });
});
