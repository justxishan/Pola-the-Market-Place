
require('dotenv').config();
const connectDB = require('../../config/db');

const Role = require('../../models/Role');

const seedRoles = async () => {
  try {
    await connectDB();

    const roles = [
      { roleName: 'Admin', description: 'System Administrator with full access' },
      { roleName: 'Customer', description: 'Retail or Wholesale Crop Purchaser' },
      { roleName: 'Farmer', description: 'Agricultural Producer and Listing Owner' },
      { roleName: 'DeliveryPartner', description: 'Logistics and Produce Transporter' }
    ];

    for (let role of roles) {
      await Role.updateOne({ roleName: role.roleName }, role, { upsert: true });
    }

    console.log('Roles seeded successfully into MongoDB Atlas!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedRoles();
