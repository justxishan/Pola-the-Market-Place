// Mirrors backend/models/User.js core identity fields, plus a new Address sub-entity
// (addressId, customerId, receiverName, phoneNumber, street, city, district, province, postalCode, isDefault)
// so swapping this for real `/customer/profile` and `/customer/addresses` API responses later is a drop-in change.
//
// `provinces`/`districts` used to live here as two independent flat arrays
// with no relationship between them (see git history) — moved to
// utils/locations.js in the F1 batch as the single canonical, cross-checked
// source (districtsByProvince, with provinces/districts/districtsForProvince
// derived from it). This file now only holds the mock profile/address demo
// data; import province/district data from utils/locations.js instead.

export const customerProfile = {
  customerId: 'c-1002',
  firstName: 'Kasun',
  lastName: 'Rathnayake',
  email: 'kasun.r@outlook.com',
  mobileNumber: '071 555 2210',
  alternatePhone: '',
  dateOfBirth: '1996-04-12',
  gender: 'Male',
  preferredLanguage: 'English',
  profilePicture: '',
  loyaltyPoints: 320,
  memberSince: '2024-11-02',
};

export const customerAddresses = [
  {
    addressId: 'addr-1',
    customerId: 'c-1002',
    receiverName: 'Kasun Rathnayake',
    phoneNumber: '071 555 2210',
    street: '24/3 Temple Road',
    city: 'Kandy',
    district: 'Kandy',
    province: 'Central Province',
    postalCode: '20000',
    isDefault: true,
  },
  {
    addressId: 'addr-2',
    customerId: 'c-1002',
    receiverName: 'Kasun Rathnayake (Office)',
    phoneNumber: '071 555 2210',
    street: '112 Galle Road, 5th Floor',
    city: 'Colombo 03',
    district: 'Colombo',
    province: 'Western Province',
    postalCode: '00300',
    isDefault: false,
  },
];