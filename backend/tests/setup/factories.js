// Cleanup Phase 5. One shared set of test-data builders for the backend
// Jest suite. Before this, the same ~15-30 line boilerplate (a per-file
// `userCounter`/`uniqueEmail` closure, plus near-identical `makeCustomer`/
// `makeFarmer`/`makeFarmerWithProduct` helpers) was independently
// redefined in all 9 service test files — each with its own small drift
// in return-value shape (`{ user, customer }` in some files vs
// `{ customerUser, customer }` in others) or override semantics
// (`makeFarmerWithProduct`'s second argument meaning product fields in
// most files, but Farmer fields in one). This file picks one canonical
// shape for each and every test file below is updated to match it.
//
// Every Jest test file gets its own module registry (true even with
// --runInBand), so requiring this module from several test files does
// NOT share `userCounter` between them — each file's `uniqueEmail` calls
// still start counting from 0 independently, the same guarantee the old
// per-file closures gave. That's what keeps two different test files from
// ever generating a colliding email.
const User = require('../../models/User');
const Role = require('../../models/Role');
const Customer = require('../../models/Customer');
const Farmer = require('../../models/Farmer');
const DeliveryPartner = require('../../models/DeliveryPartner');
const Category = require('../../models/Category');
const Product = require('../../models/Product');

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

// BUG FIX (Auth Redesign Batch B4 test suite): Farmer.profileComplete
// defaults to `true` on the model itself — deliberately, so already-
// seeded/demo farmers with full data aren't retroactively locked out (see
// that field's own comment in models/Farmer.js). Every real farmer-creation
// path (authService.registerUser, authService.selectRole) already overrides
// that default to `false` for a genuinely new registration — this factory
// needs to do the same, or a "fresh" test farmer starts out looking like an
// already-complete legacy one. `overrides` (spread last) lets
// profileSections.B4.test.js's 'legacy' case explicitly opt back into
// `profileComplete: true` — previously that override was silently dropped
// since this function didn't accept a second argument at all, so that test
// was only ever passing by coincidence of the same buggy default.
async function makeFarmer(label = 'farmer', overrides = {}) {
  const farmerUser = await makeUser(label, 'Farmer');
  const farmer = await Farmer.create({
    userId: farmerUser._id,
    farmName: `Test Farm ${userCounter}`,
    profileComplete: false,
    ...overrides
  });
  return { farmerUser, farmer };
}

async function makeCustomer(label = 'customer') {
  const customerUser = await makeUser(label, 'Customer');
  const customer = await Customer.create({ userId: customerUser._id });
  return { customerUser, customer };
}

// Auth Redesign Batch B4. Added alongside makeFarmer/makeCustomer above for
// the new section-profile test suite — same shape convention ({ xUser, x }).
async function makeDeliveryPartner(label = 'delivery') {
  const deliveryUser = await makeUser(label, 'DeliveryPartner');
  const deliveryPartner = await DeliveryPartner.create({ userId: deliveryUser._id });
  return { deliveryUser, deliveryPartner };
}

// productOverrides is spread onto the Product (the common case — most
// callers just want a differently-stocked or differently-priced product).
// farmerOverrides is spread onto the Farmer itself and is rarely needed
// (e.g. presetting verificationStatus) — it defaults to {} so every
// existing call site that only ever passed productOverrides keeps working
// unchanged.
async function makeFarmerWithProduct(label = 'farmer', productOverrides = {}, farmerOverrides = {}) {
  const farmerUser = await makeUser(label, 'Farmer');
  const farmer = await Farmer.create({
    userId: farmerUser._id,
    farmName: `Test Farm ${userCounter}`,
    ...farmerOverrides
  });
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

module.exports = { uniqueEmail, makeUser, makeFarmer, makeCustomer, makeDeliveryPartner, makeFarmerWithProduct };