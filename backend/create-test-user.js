const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

async function createTestUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/payload-app');
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Hash the password
    const password = 'test123456';
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a test user
    const testUser = {
      email: 'test@example.com',
      name: 'Test User',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Insert the user
    const result = await usersCollection.insertOne(testUser);
    console.log('Test user created with ID:', result.insertedId);
    console.log('Email: test@example.com');
    console.log('Password: test123456');
    console.log('Role: admin');

    // Close connection
    await mongoose.connection.close();
    console.log('Test user creation completed');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createTestUser();