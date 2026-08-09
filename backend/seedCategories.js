const mongoose = require('mongoose');
const dns = require('dns');
require('dotenv').config();

dns.setServers(['8.8.8.8', '8.8.4.4']);

const Category = require('./models/Category');

const seedCategories = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const categories = [
      { categoryName: 'Vegetables', description: 'Fresh farm vegetables' },
      { categoryName: 'Fruits', description: 'Seasonal fruits' },
      { categoryName: 'Grains', description: 'Rice, wheat and other grains' },
      { categoryName: 'Dairy', description: 'Milk and dairy products' },
      { categoryName: 'Spices', description: 'Herbs and spices' }
    ];

    for (let cat of categories) {
      await Category.updateOne({ categoryName: cat.categoryName }, cat, { upsert: true });
    }

    console.log('Categories seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedCategories();
