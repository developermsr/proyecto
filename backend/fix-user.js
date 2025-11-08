const mongoose = require('mongoose');

async function fixUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/payload-app');
    console.log('Connected to MongoDB');

    // Get the users collection
    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Find all users
    const users = await usersCollection.find({}).toArray();
    console.log('Users found:', users.length);

    for (const user of users) {
      console.log('User:', {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      });

      // Update user role to admin
      await usersCollection.updateOne(
        { _id: user._id },
        { $set: { role: 'admin' } }
      );

      console.log(`Updated user ${user.email} role to admin`);
    }

    console.log('All users updated successfully');

    // Close connection
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixUser();