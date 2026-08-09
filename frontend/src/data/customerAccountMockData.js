// Mirrors backend/models/User.js core identity fields, plus a new Address sub-entity
// (addressId, customerId, receiverName, phoneNumber, street, city, district, province, postalCode, isDefault)
// so swapping this for real `/customer/profile` and `/customer/addresses` API responses later is a drop-in change.

export const provinces = [
  'Western Province',
  'Central Province',
  'Southern Province',
  'Northern Province',
  'Eastern Province',
  'North Western Province',
  'North Central Province',
  'Uva Province',
  'Sabaragamuwa Province',
];

export const districts = [
  'Colombo', 'Gampaha', 'Kalutara',
  'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota',
  'Jaffna', 'Kilinochchi', 'Mannar', 'Vavuniya', 'Mullaitivu',
  'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam',
  'Anuradhapura', 'Polonnaruwa',
  'Badulla', 'Monaragala',
  'Ratnapura', 'Kegalle',
];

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