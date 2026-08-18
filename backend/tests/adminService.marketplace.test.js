
// Admin Portal Batch 7 — Marketplace Management (Categories + Product Oversight).
// Same mongodb-memory-server setup pattern as adminService.userManagement.test.js.
const { connect, closeAndClear, clearAll } = require('./setup/mongoMemory');
const { makeUser, makeFarmerWithProduct } = require('./setup/factories');

const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Notification = require('../models/Notification');
const adminService = require('../services/adminService');

async function makeAdmin(label = 'admin') {
  const adminUser = await makeUser(label, 'Admin');
  const admin = await Admin.create({ userId: adminUser._id, department: 'General Administration' });
  return { adminUser, admin };
}

describe('adminService — marketplace management (Batch 7)', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeAndClear();
  });

  afterEach(async () => {
    await clearAll();
  });

  test('listCategories returns each category with its live productCount', async () => {
    const { adminUser } = await makeAdmin();
    const { product } = await makeFarmerWithProduct('farmer-cat');
    const emptyCategory = await Category.create({ categoryName: 'Empty Category' });

    const result = await adminService.listCategories(adminUser._id);

    const populated = result.find((c) => String(c._id) === String(product.categoryId));
    const empty = result.find((c) => String(c._id) === String(emptyCategory._id));
    expect(populated.productCount).toBe(1);
    expect(empty.productCount).toBe(0);
  });

  test('createCategory rejects a duplicate categoryName', async () => {
    const { adminUser } = await makeAdmin();
    await adminService.createCategory(adminUser._id, { categoryName: 'Vegetables' });

    await expect(
      adminService.createCategory(adminUser._id, { categoryName: 'Vegetables' })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  test('updateCategory 404s for a non-existent category', async () => {
    const { adminUser } = await makeAdmin();
    const fakeId = '507f1f77bcf86cd799439011';

    await expect(
      adminService.updateCategory(adminUser._id, fakeId, { description: 'x' })
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  test('deleteCategory is blocked (409) while a product still references it', async () => {
    const { adminUser } = await makeAdmin();
    const { product } = await makeFarmerWithProduct('farmer-blocked');

    await expect(
      adminService.deleteCategory(adminUser._id, product.categoryId)
    ).rejects.toMatchObject({ statusCode: 409 });

    const stillThere = await Category.findById(product.categoryId);
    expect(stillThere).not.toBeNull();
  });

  test('deleteCategory succeeds once no product references it', async () => {
    const { adminUser } = await makeAdmin();
    const category = await Category.create({ categoryName: 'Unused Category' });

    await adminService.deleteCategory(adminUser._id, category._id);

    const gone = await Category.findById(category._id);
    expect(gone).toBeNull();
  });

  test('listAllProducts is not restricted to Active status or one farmer, and supports filtering', async () => {
    const { adminUser } = await makeAdmin();
    const { product: activeProduct } = await makeFarmerWithProduct('farmer-a', { productName: 'Active Carrots' });
    const { product: inactiveProduct } = await makeFarmerWithProduct('farmer-b', {
      productName: 'Inactive Rice', status: 'Inactive'
    });

    const all = await adminService.listAllProducts(adminUser._id, {});
    expect(all.total).toBe(2);

    const onlyInactive = await adminService.listAllProducts(adminUser._id, { status: 'Inactive' });
    expect(onlyInactive.total).toBe(1);
    expect(String(onlyInactive.items[0]._id)).toBe(String(inactiveProduct._id));

    const onlyOneFarmer = await adminService.listAllProducts(adminUser._id, { farmerId: activeProduct.farmerId });
    expect(onlyOneFarmer.total).toBe(1);
    expect(String(onlyOneFarmer.items[0]._id)).toBe(String(activeProduct._id));
  });

  test('removeProduct sets status to Inactive and notifies the owning farmer', async () => {
    const { adminUser } = await makeAdmin();
    const { farmerUser, product } = await makeFarmerWithProduct('farmer-remove');

    const updated = await adminService.removeProduct(adminUser._id, product._id, 'Misleading listing');
    expect(updated.status).toBe('Inactive');

    const inDb = await Product.findById(product._id);
    expect(inDb.status).toBe('Inactive');

    // notification is fire-and-forget in the service — give the microtask a beat
    await new Promise((r) => setImmediate(r));
    const notifications = await Notification.find({ userId: farmerUser._id });
    expect(notifications).toHaveLength(1);
    expect(notifications[0].title).toMatch(/removed/i);
    expect(notifications[0].message).toMatch(/Misleading listing/);
  });

  test('removeProduct 404s for a non-existent product', async () => {
    const { adminUser } = await makeAdmin();
    const fakeId = '507f1f77bcf86cd799439011';

    await expect(
      adminService.removeProduct(adminUser._id, fakeId, 'reason')
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  test('restoreProduct sets status back to Active and notifies the owning farmer', async () => {
    const { adminUser } = await makeAdmin();
    const { farmerUser, product } = await makeFarmerWithProduct('farmer-restore', { status: 'Inactive' });

    const updated = await adminService.restoreProduct(adminUser._id, product._id);
    expect(updated.status).toBe('Active');

    await new Promise((r) => setImmediate(r));
    const notifications = await Notification.find({ userId: farmerUser._id });
    expect(notifications).toHaveLength(1);
    expect(notifications[0].title).toMatch(/restored/i);
  });

  // Only an Admin can reach any of the above in practice — enforced by
  // authorize('Admin') on every /api/admin/categories and /api/admin/products
  // route in adminRoutes.js. Same as Batch 6's test file, there's no
  // route/supertest layer in this codebase yet, so that gate isn't
  // re-verified here; this covers what the service itself is responsible
  // for once a request already got past it.
});
