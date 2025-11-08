const mongoose = require('mongoose');

async function testAuth() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/payload-app');
    console.log('Connected to MongoDB');

    // Get the users collection
    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Find all users and their current data
    const users = await usersCollection.find({}).toArray();
    console.log('\n=== Current Users in Database ===');

    for (const user of users) {
      console.log('\nUser Data:');
      console.log('  ID:', user._id);
      console.log('  Email:', user.email);
      console.log('  Name:', user.name);
      console.log('  Role:', user.role);
      console.log('  Created At:', user.createdAt);
      console.log('  Updated At:', user.updatedAt);
    }

    // Test the Payload API by checking collections
    console.log('\n=== Collections in Database ===');
    const collections = await db.listCollections().toArray();
    collections.forEach(col => {
      console.log('  -', col.name);
    });

    // Close connection
    await mongoose.connection.close();
    console.log('\nDatabase test completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testAuth();