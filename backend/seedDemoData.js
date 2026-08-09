// Creates 2 demo farmers + ~10 products spread across categories, so the app
// isn't empty when you demo it. Run AFTER seedRoles.js and seedCategories.js.
const mongoose = require('mongoose');
const dns = require('dns');
require('dotenv').config();

dns.setServers(['8.8.8.8', '8.8.4.4']);

const Role = require('./models/Role');
const Category = require('./models/Category');
const User = require('./models/User');
const Farmer = require('./models/Farmer');
const Product = require('./models/Product');
const { hashPassword } = require('./utils/authUtils');

const demoFarmers = [
  {
    username: 'sunilperera', firstName: 'Sunil', lastName: 'Perera',
    email: 'sunil.demo@pola.lk', mobileNumber: '+94711111111',
    farmName: 'Perera Family Farm', farmAddress: 'Polonnaruwa', farmSize: '5 Acres',
    farmingType: 'Conventional', yearsOfExperience: 12, nationalId: 'DEMO-NIC-001',
    emergencyContact: '+94711111112',
    bankAccount: { bankName: 'Demo Bank', branch: 'Polonnaruwa', accountHolder: 'Sunil Perera', accountNumber: '000111222' }
  },
  {
    username: 'kumaridavi', firstName: 'Kumari', lastName: 'Davi',
    email: 'kumari.demo@pola.lk', mobileNumber: '+94722222222',
    farmName: 'Davi Organic Gardens', farmAddress: 'Nuwara Eliya', farmSize: '3 Acres',
    farmingType: 'Organic', yearsOfExperience: 8, nationalId: 'DEMO-NIC-002',
    emergencyContact: '+94722222223',
    bankAccount: { bankName: 'Demo Bank', branch: 'Nuwara Eliya', accountHolder: 'Kumari Davi', accountNumber: '000333444' }
  }
];

const productsByCategory = {
  Vegetables: [
    { productName: 'Fresh Red Onions', unitPrice: 320, quantityAvailable: 400 },
    { productName: 'Carrots', unitPrice: 280, quantityAvailable: 250, organic: true },
  ],
  Fruits: [
    { productName: 'Ceylon Bananas', unitPrice: 180, quantityAvailable: 300 },
    { productName: 'Pineapple', unitPrice: 220, quantityAvailable: 120 },
  ],
  Grains: [
    { productName: 'Samba Rice', unitPrice: 240, quantityAvailable: 1500 },
    { productName: 'Red Rice', unitPrice: 260, quantityAvailable: 900 },
  ],
  Dairy: [
    { productName: 'Fresh Cow Milk (1L)', unitPrice: 350, quantityAvailable: 80 },
  ],
  Spices: [
    { productName: 'Ceylon Cinnamon', unitPrice: 1200, quantityAvailable: 60, organic: true },
    { productName: 'Black Pepper', unitPrice: 900, quantityAvailable: 90 },
  ],
};

const seedDemoData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const farmerRole = await Role.findOne({ roleName: 'Farmer' });
    if (!farmerRole) throw new Error('Farmer role not found — run seedRoles.js first');

    const categories = await Category.find();
    if (categories.length === 0) throw new Error('No categories found — run seedCategories.js first');
    const categoryByName = Object.fromEntries(categories.map((c) => [c.categoryName, c]));

    const farmerDocs = [];
    for (const f of demoFarmers) {
      let user = await User.findOne({ email: f.email });
      if (!user) {
        const hashedPassword = await hashPassword('Demo@1234');
        user = await User.create({
          roleId: farmerRole._id, username: f.username, firstName: f.firstName, lastName: f.lastName,
          email: f.email, password: hashedPassword, mobileNumber: f.mobileNumber,
          address: { country: 'Sri Lanka', state: 'N/A', city: f.farmAddress, postalCode: '00000', streetAddress: f.farmAddress },
          termsAccepted: true
        });
      }
      let farmer = await Farmer.findOne({ userId: user._id });
      if (!farmer) {
        farmer = await Farmer.create({
          userId: user._id, farmName: f.farmName, farmAddress: f.farmAddress, farmSize: f.farmSize,
          farmingType: f.farmingType, yearsOfExperience: f.yearsOfExperience, nationalId: f.nationalId,
          emergencyContact: f.emergencyContact, bankAccount: f.bankAccount, verificationStatus: 'Approved'
        });
      }
      farmerDocs.push(farmer);
    }

    let created = 0;
    for (const [catName, items] of Object.entries(productsByCategory)) {
      const category = categoryByName[catName];
      if (!category) { console.warn(`Skipping "${catName}" — not in seeded categories`); continue; }

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const farmer = farmerDocs[i % farmerDocs.length]; // alternate between demo farmers
        const exists = await Product.findOne({ productName: item.productName, farmerId: farmer._id });
        if (exists) continue;

        await Product.create({
          farmerId: farmer._id,
          categoryId: category._id,
          productName: item.productName,
          unitPrice: item.unitPrice,
          unit: catName === 'Dairy' ? 'bottle' : 'kg',
          organic: !!item.organic,
          quantityAvailable: item.quantityAvailable,
          status: 'Active'
        });
        created++;
      }
    }

    console.log(`Demo data seeded: ${farmerDocs.length} farmers, ${created} new products.`);
    console.log('Demo farmer login: sunil.demo@pola.lk / Demo@1234 (and kumari.demo@pola.lk)');
    process.exit(0);
  } catch (error) {
    console.error('Demo seeding failed:', error);
    process.exit(1);
  }
};

seedDemoData();
