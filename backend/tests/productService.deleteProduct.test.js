// Phase 2 / Step 2.2 (Product delete). Covers the soft-vs-hard-delete
// decision itself (roadmap §2.2) since that's the actual logic in this
// step, plus the same BOLA-safe ownership scoping pattern already tested
// for orderService.cancelOrder.
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');
const { makeFarmer, makeCustomer } = require('./setup/factories');

const Category = require('../models/Category');
const Product = require('../models/Product');
const OrderItem = require('../models/OrderItem');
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

async function makeCategory() {
  return Category.create({ categoryName: `Category-${Date.now()}-${Math.random()}` });
}

describe('productService.deleteProduct', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('hard-deletes a product that has never been ordered', async () => {
    const { farmerUser: user, farmer } = await makeFarmer();
    const category = await makeCategory();
    const product = await Product.create({
      farmerId: farmer._id,
      categoryId: category._id,
      productName: 'Tomatoes',
      unitPrice: 100,
      unit: 'kg',
      quantityAvailable: 10
    });

    const result = await productService.deleteProduct(user._id, product._id);

    expect(result.hardDeleted).toBe(true);
    expect(await Product.findById(product._id)).toBeNull();
  });

  test('soft-deletes (deactivates) a product that has order history, keeping it queryable', async () => {
    const { farmerUser: user, farmer } = await makeFarmer();
    const { customerUser } = await makeCustomer();
    const category = await makeCategory();
    const product = await Product.create({
      farmerId: farmer._id,
      categoryId: category._id,
      productName: 'Carrots',
      unitPrice: 100,
      unit: 'kg',
      quantityAvailable: 10
    });

    await orderService.placeOrder(customerUser._id, {
      items: [{ productId: product._id, quantity: 2 }],
      deliveryAddress: DELIVERY_ADDRESS,
      paymentMethod: 'COD'
    });

    const result = await productService.deleteProduct(user._id, product._id);

    expect(result.hardDeleted).toBe(false);
    expect(result.product.status).toBe('Inactive');

    const stillThere = await Product.findById(product._id);
    expect(stillThere).not.toBeNull();
    expect(stillThere.status).toBe('Inactive');

    // The OrderItem's productId reference still resolves to a real document.
    const items = await OrderItem.find({ productId: product._id });
    expect(items.length).toBe(1);
  });

  test('scopes deletion to the requesting farmer\'s own product (BOLA-safe)', async () => {
    const { farmer: owner } = await makeFarmer('owner');
    const { farmerUser: stranger } = await makeFarmer('stranger');
    const category = await makeCategory();
    const product = await Product.create({
      farmerId: owner._id,
      categoryId: category._id,
      productName: 'Pineapple',
      unitPrice: 200,
      unit: 'kg',
      quantityAvailable: 5
    });

    await expect(
      productService.deleteProduct(stranger._id, product._id)
    ).rejects.toMatchObject({ statusCode: 404 });

    expect(await Product.findById(product._id)).not.toBeNull();
  });

  test('rejects deleting a product id that does not exist', async () => {
    const { farmerUser: user } = await makeFarmer();
    const fakeId = new (require('mongoose').Types.ObjectId)();

    await expect(
      productService.deleteProduct(user._id, fakeId)
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});