// Batch 4 — File uploads (product images + verification documents).
// Service-level tests: DB-level effects of adding/removing/reordering
// image and document URLs, plus ownership (BOLA) scoping. The multer
// file-type/size rejection behavior is covered separately in
// upload.middleware.test.js, since that's a property of the upload
// middleware itself, not of these service functions (which only ever see
// an already-validated, already-stored URL string, never a raw file).
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');

const User = require('../models/User');
const Role = require('../models/Role');
const Farmer = require('../models/Farmer');
const Category = require('../models/Category');
const Product = require('../models/Product');
const productService = require('../services/productService');
const farmerService = require('../services/farmerService');

let userCounter = 0;
const uniqueEmail = (label) => `${label}-${++userCounter}@example.com`;

async function makeFarmerUser(label) {
  const farmerRole = await Role.findOneAndUpdate(
    { roleName: 'Farmer' },
    { roleName: 'Farmer' },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const email = uniqueEmail(label);
  return User.create({
    roleId: farmerRole._id,
    username: email.split('@')[0],
    firstName: 'Farm',
    lastName: 'Er',
    email,
    password: 'not-checked-by-this-test',
    mobileNumber: '0770000001',
    termsAccepted: true
  });
}

async function makeFarmerWithProduct(label = 'farmer', productOverrides = {}) {
  const farmerUser = await makeFarmerUser(label);
  const farmer = await Farmer.create({ userId: farmerUser._id, farmName: `Test Farm ${userCounter}` });
  const category = await Category.create({ categoryName: `Category-${Date.now()}-${Math.random()}` });
  const product = await Product.create({
    farmerId: farmer._id,
    categoryId: category._id,
    productName: 'Tomatoes',
    unitPrice: 100,
    unit: 'kg',
    quantityAvailable: 10,
    ...productOverrides
  });
  return { farmerUser, farmer, product };
}

describe('productService product images (Batch 4)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('addProductImage appends a URL to the product\'s images array', async () => {
    const { farmerUser, product } = await makeFarmerWithProduct();

    const updated = await productService.addProductImage(farmerUser._id, product._id, '/uploads/products/a.png');
    expect(updated.images).toEqual(['/uploads/products/a.png']);

    const updated2 = await productService.addProductImage(farmerUser._id, product._id, '/uploads/products/b.png');
    expect(updated2.images).toEqual(['/uploads/products/a.png', '/uploads/products/b.png']);
  });

  test('scopes addProductImage to the requesting farmer\'s own product (BOLA-safe)', async () => {
    const { product } = await makeFarmerWithProduct('owner');
    const { farmerUser: strangerUser } = await makeFarmerWithProduct('stranger');

    await expect(
      productService.addProductImage(strangerUser._id, product._id, '/uploads/products/a.png')
    ).rejects.toMatchObject({ statusCode: 404 });

    const untouched = await Product.findById(product._id);
    expect(untouched.images).toEqual([]);
  });

  test('deleteProductImage removes only the specified URL', async () => {
    const { farmerUser, product } = await makeFarmerWithProduct('farmer', {
      images: ['/uploads/products/a.png', '/uploads/products/b.png']
    });

    const updated = await productService.deleteProductImage(farmerUser._id, product._id, '/uploads/products/a.png');
    expect(updated.images).toEqual(['/uploads/products/b.png']);
  });

  test('scopes deleteProductImage to the requesting farmer\'s own product (BOLA-safe)', async () => {
    const { product } = await makeFarmerWithProduct('owner', { images: ['/uploads/products/a.png'] });
    const { farmerUser: strangerUser } = await makeFarmerWithProduct('stranger');

    await expect(
      productService.deleteProductImage(strangerUser._id, product._id, '/uploads/products/a.png')
    ).rejects.toMatchObject({ statusCode: 404 });

    const untouched = await Product.findById(product._id);
    expect(untouched.images).toEqual(['/uploads/products/a.png']);
  });

  test('reorderProductImages accepts a permutation of the current image set', async () => {
    const { farmerUser, product } = await makeFarmerWithProduct('farmer', {
      images: ['/uploads/products/a.png', '/uploads/products/b.png', '/uploads/products/c.png']
    });

    const updated = await productService.reorderProductImages(farmerUser._id, product._id, [
      '/uploads/products/c.png', '/uploads/products/a.png', '/uploads/products/b.png'
    ]);
    expect(updated.images).toEqual(['/uploads/products/c.png', '/uploads/products/a.png', '/uploads/products/b.png']);
  });

  test('reorderProductImages rejects a payload that drops or adds an image instead of just reordering', async () => {
    const { farmerUser, product } = await makeFarmerWithProduct('farmer', {
      images: ['/uploads/products/a.png', '/uploads/products/b.png']
    });

    await expect(
      productService.reorderProductImages(farmerUser._id, product._id, ['/uploads/products/a.png'])
    ).rejects.toMatchObject({ statusCode: 400 });

    await expect(
      productService.reorderProductImages(farmerUser._id, product._id, [
        '/uploads/products/a.png', '/uploads/products/b.png', '/uploads/products/new.png'
      ])
    ).rejects.toMatchObject({ statusCode: 400 });

    const untouched = await Product.findById(product._id);
    expect(untouched.images).toEqual(['/uploads/products/a.png', '/uploads/products/b.png']);
  });

  test('scopes reorderProductImages to the requesting farmer\'s own product (BOLA-safe)', async () => {
    const { product } = await makeFarmerWithProduct('owner', {
      images: ['/uploads/products/a.png', '/uploads/products/b.png']
    });
    const { farmerUser: strangerUser } = await makeFarmerWithProduct('stranger');

    await expect(
      productService.reorderProductImages(strangerUser._id, product._id, [
        '/uploads/products/b.png', '/uploads/products/a.png'
      ])
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe('farmerService verification documents (Batch 4)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  async function makeFarmer(label = 'farmer') {
    const farmerUser = await makeFarmerUser(label);
    const farmer = await Farmer.create({ userId: farmerUser._id, farmName: `Test Farm ${userCounter}` });
    return { farmerUser, farmer };
  }

  test('addVerificationDocument appends a URL to verificationDocuments', async () => {
    const { farmerUser } = await makeFarmer();

    const updated = await farmerService.addVerificationDocument(farmerUser._id, '/uploads/documents/id.pdf');
    expect(updated.verificationDocuments).toEqual(['/uploads/documents/id.pdf']);

    const updated2 = await farmerService.addVerificationDocument(farmerUser._id, '/uploads/documents/license.pdf');
    expect(updated2.verificationDocuments).toEqual(['/uploads/documents/id.pdf', '/uploads/documents/license.pdf']);
  });

  test('addVerificationDocument 404s for a user with no Farmer profile', async () => {
    // Deliberately skip creating a Farmer document for this user.
    const bogusUser = await makeFarmerUser('no-profile');

    await expect(
      farmerService.addVerificationDocument(bogusUser._id, '/uploads/documents/id.pdf')
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  test('removeVerificationDocument removes only the specified URL', async () => {
    const { farmerUser, farmer } = await makeFarmer();
    farmer.verificationDocuments = ['/uploads/documents/id.pdf', '/uploads/documents/license.pdf'];
    await farmer.save();

    const updated = await farmerService.removeVerificationDocument(farmerUser._id, '/uploads/documents/id.pdf');
    expect(updated.verificationDocuments).toEqual(['/uploads/documents/license.pdf']);
  });
});
