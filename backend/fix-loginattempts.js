const mongoose = require('mongoose');

async function fixLoginAttempts() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/payload-app');
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Fix all users with NaN loginAttempts
    const result = await usersCollection.updateMany(
      { loginAttempts: { $type: "double" } },
      { $set: { loginAttempts: 0 } }
    );

    console.log(`Updated ${result.modifiedCount} users with NaN loginAttempts`);

    // Also ensure all users have proper loginAttempts value
    const result2 = await usersCollection.updateMany(
      {
        $or: [
          { loginAttempts: { $exists: false } },
          { loginAttempts: null },
          { loginAttempts: { $type: "number", $not: { $gte: 0 } } }
        ]
      },
      { $set: { loginAttempts: 0 } }
    );

    console.log(`Updated ${result2.modifiedCount} users with invalid loginAttempts`);

    // Verify the fix
    const users = await usersCollection.find({}).toArray();
    console.log('\n=== Users after fix ===');
    users.forEach(user => {
      console.log(`Email: ${user.email}, LoginAttempts: ${user.loginAttempts}, Role: ${user.role}`);
    });

    // Close connection
    await mongoose.connection.close();
    console.log('\nLogin attempts fix completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixLoginAttempts();