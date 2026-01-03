const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const User = require('./models/User');
const products = require('./data/products');

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const importData = async () => {
  try {
    await connectDB();
    
    // Create admin user first
    await User.deleteMany();
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: '123456',
      isAdmin: true
    });
    
    console.log('Admin user created');
    
    // Prepare products with user reference
    const sampleProducts = products.map(product => {
      return { ...product, user: adminUser._id };
    });
    
    // Clear existing products
    await Product.deleteMany();
    console.log('Existing products removed');
    
    // Insert new products
    await Product.insertMany(sampleProducts);
    console.log('Products imported successfully');
    
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();
    
    // Clear all products and users
    await Product.deleteMany();
    await User.deleteMany();
    console.log('Products and users destroyed');
    
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}