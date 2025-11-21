const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import User model
const User = require('../models/User');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for test users creation');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Create test users
const createTestUsers = async () => {
  try {
    const testUsers = [
      {
        name: 'Test Admin',
        email: 'admin@test.com',
        password: 'Admin@123',
        role: 'admin',
        phone: '1234567890',
        department: 'Administration'
      },
      {
        name: 'Test Organizer',
        email: 'organizer@test.com',
        password: 'Organizer@123',
        role: 'organizer',
        phone: '9876543210',
        department: 'Events Team'
      },
      {
        name: 'Test Participant',
        email: 'participant@test.com',
        password: 'Participant@123',
        role: 'participant',
        phone: '5555555555',
        department: 'Computer Science'
      }
    ];

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Creating Test Users...');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    for (const userData of testUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email });
      
      if (existingUser) {
        console.log(`⚠️  ${userData.role.toUpperCase()} already exists: ${userData.email}`);
        continue;
      }

      // Create new user
      const user = new User(userData);
      await user.save();
      
      console.log(`✅ ${userData.role.toUpperCase()} created successfully!`);
      console.log(`   Email: ${userData.email}`);
      console.log(`   Password: ${userData.password}`);
      console.log(`   Role: ${userData.role}\n`);
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Test Users Summary:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔐 ADMIN');
    console.log('   Email: admin@test.com');
    console.log('   Password: Admin@123\n');
    console.log('👤 ORGANIZER');
    console.log('   Email: organizer@test.com');
    console.log('   Password: Organizer@123\n');
    console.log('👥 PARTICIPANT');
    console.log('   Email: participant@test.com');
    console.log('   Password: Participant@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating test users:', error.message);
    process.exit(1);
  }
};

// Run the script
const run = async () => {
  await connectDB();
  await createTestUsers();
};

run();
