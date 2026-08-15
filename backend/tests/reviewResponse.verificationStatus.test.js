// Batch 5 — Review responses + verification status endpoint.
// Covers: a farmer can't respond to a review on someone else's product
// (BOLA), a posted response shows up in getProductReviews, a review can
// only be responded to once, and GET /api/farmers/verification-status
// returns the farmer's own status.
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
const Review = require('../models/Review');

const reviewService = require('../services/reviewService');
const farmerService = require('../services/farmerService');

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

async function makeFarmerWithProduct(label = 'farmer', farmerOverrides = {}) {
  const farmerUser = await makeUser(label, 'Farmer');
  const farmer = await Farmer.create({ userId: farmerUser._id, farmName: `Test Farm ${userCounter}`, ...farmerOverrides });
  const category = await Category.create({ categoryName: `Category-${Date.now()}-${Math.random()}` });
  const product = await Product.create({
    farmerId: farmer._id,
    categoryId: category._id,
    productName: 'Tomatoes',
    unitPrice: 100,
    unit: 'kg',
    quantityAvailable: 10
  });
  return { farmerUser, farmer, product };
}

async function makeReviewFor(product, label = 'customer') {
  const customerUser = await makeUser(label, 'Customer');
  const customer = await Customer.create({ userId: customerUser._id });

  // Proof-of-purchase isn't under test here (reviewService.createReview
  // already covers it) — build the Delivered order + OrderItem directly so
  // Review.create's schema (orderId required) is satisfied.
  const order = await Order.create({
    customerId: customer._id,
    farmerId: product.farmerId,
    checkoutGroupId: new mongoose.Types.ObjectId(),
    orderStatus: 'Delivered',
    deliveryAddress: {
      receiverName: 'Test Receiver',
      street: '1 Test Rd',
      city: 'Colombo',
      district: 'Colombo',
      province: 'Western',
      postalCode: '00000'
    },
    totalAmount: product.unitPrice
  });
  await OrderItem.create({
    orderId: order._id,
    productId: product._id,
    farmerId: product.farmerId,
    productName: product.productName,
    unitPrice: product.unitPrice,
    quantity: 1,
    subtotal: product.unitPrice
  });

  const review = await Review.create({
    productId: product._id,
    customerId: customer._id,
    orderId: order._id,
    rating: 5,
    comment: 'Great tomatoes'
  });

  return { customerUser, customer, review };
}

describe('reviewService.respondToReview (Batch 5)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('farmer can respond to a review on their own product, and it shows up in getProductReviews', async () => {
    const { farmerUser, product } = await makeFarmerWithProduct();
    const { review } = await makeReviewFor(product);

    const updated = await reviewService.respondToReview(
      farmerUser._id,
      product._id,
      review._id,
      'Thanks so much for the kind words!'
    );
    expect(updated.farmerResponse.comment).toBe('Thanks so much for the kind words!');
    expect(updated.farmerResponse.respondedAt).toBeInstanceOf(Date);

    const { items } = await reviewService.getProductReviews(product._id);
    expect(items).toHaveLength(1);
    expect(items[0].farmerResponse).toEqual({
      comment: 'Thanks so much for the kind words!',
      respondedAt: updated.farmerResponse.respondedAt
    });
  });

  test('getProductReviews returns farmerResponse: null when no response has been posted yet', async () => {
    const { product } = await makeFarmerWithProduct();
    await makeReviewFor(product);

    const { items } = await reviewService.getProductReviews(product._id);
    expect(items[0].farmerResponse).toBeNull();
  });

  test('farmer cannot respond to a review on someone else\'s product (BOLA-safe)', async () => {
    const { product } = await makeFarmerWithProduct('owner');
    const { farmerUser: strangerUser } = await makeFarmerWithProduct('stranger');
    const { review } = await makeReviewFor(product);

    await expect(
      reviewService.respondToReview(strangerUser._id, product._id, review._id, 'Not my product!')
    ).rejects.toMatchObject({ statusCode: 404 });

    const untouched = await Review.findById(review._id);
    expect(untouched.farmerResponse?.comment).toBeUndefined();
  });

  test('a review can only be responded to once', async () => {
    const { farmerUser, product } = await makeFarmerWithProduct();
    const { review } = await makeReviewFor(product);

    await reviewService.respondToReview(farmerUser._id, product._id, review._id, 'First reply');

    await expect(
      reviewService.respondToReview(farmerUser._id, product._id, review._id, 'Second reply')
    ).rejects.toMatchObject({ statusCode: 409 });

    const stillFirst = await Review.findById(review._id);
    expect(stillFirst.farmerResponse.comment).toBe('First reply');
  });

  test('404s when the reviewId does not belong to the given product', async () => {
    const { farmerUser, product: productA } = await makeFarmerWithProduct('farmerA');
    const { product: productB } = await makeFarmerWithProduct('farmerB');
    const { review: reviewOnB } = await makeReviewFor(productB);

    await expect(
      reviewService.respondToReview(farmerUser._id, productA._id, reviewOnB._id, 'Wrong product')
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe('farmerService.getVerificationStatus (Batch 5)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('returns the requesting farmer\'s own verification status and documents', async () => {
    const { farmerUser } = await makeFarmerWithProduct('farmer', {
      verificationStatus: 'Approved',
      verificationDocuments: ['/uploads/documents/proof.pdf']
    });

    const status = await farmerService.getVerificationStatus(farmerUser._id);
    expect(status).toEqual({
      verificationStatus: 'Approved',
      verificationDocuments: ['/uploads/documents/proof.pdf']
    });
  });

  test('defaults a newly-registered farmer to Pending with no documents', async () => {
    const { farmerUser } = await makeFarmerWithProduct();

    const status = await farmerService.getVerificationStatus(farmerUser._id);
    expect(status.verificationStatus).toBe('Pending');
    expect(status.verificationDocuments).toEqual([]);
  });

  test('404s for a user with no Farmer profile', async () => {
    const someUser = await makeUser('nofarmer', 'Customer');

    await expect(
      farmerService.getVerificationStatus(someUser._id)
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});
