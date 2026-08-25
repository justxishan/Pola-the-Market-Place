// Auth Redesign Batch B4. Service-level tests for the independently-
// saveable/skippable profile sections (Farmer: farm-details/verification/
// bank-account, DeliveryPartner: vehicle-details/bank-account, Customer:
// payment-preference). Uses tests/setup/factories.js's makeFarmer/
// makeDeliveryPartner/makeCustomer rather than driving the whole auth flow,
// since these functions are exercised directly here rather than through
// authService.
const mongoMemory = require('./setup/mongoMemory');
const { makeFarmer, makeDeliveryPartner, makeCustomer } = require('./setup/factories');
const farmerService = require('../services/farmerService');
const deliveryService = require('../services/deliveryService');
const customerService = require('../services/customerService');
const Farmer = require('../models/Farmer');
const DeliveryPartner = require('../models/DeliveryPartner');
const Customer = require('../models/Customer');

beforeAll(async () => {
  await mongoMemory.connect();
});

afterEach(async () => {
  await mongoMemory.clearAll();
});

afterAll(async () => {
  await mongoMemory.closeAndClear();
});

const farmDetailsPayload = {
  farmName: 'Green Valley Farm',
  farmAddress: '123 Kandy Road',
  farmSize: '5 Acres',
  farmingType: 'Organic',
  yearsOfExperience: 4
};

const farmVerificationPayload = {
  nationalId: '199012345678',
  emergencyContact: '0771234567'
};

const bankAccountPayload = {
  bankName: 'Commercial Bank',
  branch: 'Kandy',
  accountHolder: 'Nimal Perera',
  accountNumber: '000111222'
};

const vehicleDetailsPayload = {
  vehicleType: 'Motorcycle',
  vehicleNumber: 'ABC-1234',
  licenseNumber: 'B1234567',
  licenseExpiry: '2028-01-01',
  insuranceDetails: 'Fully comprehensive',
  yearsOfDrivingExperience: 3,
  emergencyContact: '0771234567'
};

describe('farmerService — Batch B4 section endpoints', () => {
  it('saves each section independently of the others', async () => {
    const { farmer } = await makeFarmer();

    const afterFarmDetails = await farmerService.updateFarmDetails(farmer.userId, farmDetailsPayload);
    expect(afterFarmDetails.farmDetailsComplete).toBe(true);
    expect(afterFarmDetails.verificationSubmitted).toBe(false);
    expect(afterFarmDetails.bankAccountComplete).toBe(false);
    expect(afterFarmDetails.profileComplete).toBe(false);
  });

  it('a farmer who only completes farm-details reads back correctly, skipping the rest', async () => {
    const { farmer } = await makeFarmer();
    await farmerService.updateFarmDetails(farmer.userId, farmDetailsPayload);

    const stored = await Farmer.findOne({ userId: farmer.userId });
    expect(stored.farmName).toBe('Green Valley Farm');
    expect(stored.verificationSubmitted).toBe(false);
    expect(stored.bankAccountComplete).toBe(false);
    expect(stored.profileComplete).toBe(false);
  });

  it('flips profileComplete true only once all three sections are done', async () => {
    const { farmer } = await makeFarmer();
    await farmerService.updateFarmDetails(farmer.userId, farmDetailsPayload);
    await farmerService.updateVerification(farmer.userId, farmVerificationPayload);
    let stored = await Farmer.findOne({ userId: farmer.userId });
    expect(stored.profileComplete).toBe(false);

    await farmerService.updateBankAccount(farmer.userId, bankAccountPayload);
    stored = await Farmer.findOne({ userId: farmer.userId });
    expect(stored.profileComplete).toBe(true);
  });

  it('never resets an already-complete legacy farmer back to incomplete', async () => {
    const { farmer } = await makeFarmer('legacy', { profileComplete: true });
    await farmerService.updateBankAccount(farmer.userId, bankAccountPayload);

    const stored = await Farmer.findOne({ userId: farmer.userId });
    expect(stored.profileComplete).toBe(true);
  });
});

describe('deliveryService — Batch B4 section endpoints', () => {
  it('saves vehicle-details and bank-account independently', async () => {
    const { deliveryPartner } = await makeDeliveryPartner();

    const afterVehicle = await deliveryService.updateVehicleDetails(deliveryPartner.userId, vehicleDetailsPayload);
    expect(afterVehicle.vehicleDetailsComplete).toBe(true);
    expect(afterVehicle.bankAccountComplete).toBe(false);
    expect(afterVehicle.profileComplete).toBe(false);

    const afterBank = await deliveryService.updateBankAccount(deliveryPartner.userId, bankAccountPayload);
    expect(afterBank.profileComplete).toBe(true);
  });

  it('reads back correctly via findOne after completing only one section', async () => {
    const { deliveryPartner } = await makeDeliveryPartner();
    await deliveryService.updateVehicleDetails(deliveryPartner.userId, vehicleDetailsPayload);

    const stored = await DeliveryPartner.findOne({ userId: deliveryPartner.userId });
    expect(stored.vehicleType).toBe('Motorcycle');
    expect(stored.bankAccountComplete).toBe(false);
  });
});

describe('customerService — Batch B4 payment preference', () => {
  it('saves a Cash on Delivery preference with no reference', async () => {
    const { customer } = await makeCustomer();
    const updated = await customerService.updatePaymentPreference(customer.userId, { method: 'COD' });
    expect(updated.paymentPreference.method).toBe('COD');
  });

  it('saves a bank-transfer preference with its reference', async () => {
    const { customer } = await makeCustomer();
    const updated = await customerService.updatePaymentPreference(customer.userId, {
      method: 'BANK_TRANSFER',
      reference: bankAccountPayload
    });

    const stored = await Customer.findOne({ userId: customer.userId });
    expect(stored.paymentPreference.method).toBe('BANK_TRANSFER');
    expect(stored.paymentPreference.reference.bankName).toBe('Commercial Bank');
    void updated;
  });
});
