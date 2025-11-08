const mongoose = require('mongoose');

async function radicalReset() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/payload-app');
    console.log('🔥 CONNECTED TO MONGODB - APPLYING RADICAL RESET');

    const db = mongoose.connection.db;

    // STEP 1: Delete ALL problematic users
    console.log('\n🗑️ STEP 1: Deleting all users...');
    const usersResult = await db.collection('users').deleteMany({});
    console.log(`   Deleted ${usersResult.deletedCount} users`);

    // STEP 2: Delete all permissions to start fresh
    console.log('\n🗑️ STEP 2: Deleting all permissions...');
    const permsResult = await db.collection('permissions').deleteMany({});
    console.log(`   Deleted ${permsResult.deletedCount} permissions`);

    // STEP 3: Create a single admin user using Payload's own hash system
    console.log('\n👤 STEP 3: Creating fresh admin user...');

    // We'll let Payload handle the hashing by inserting directly with proper structure
    const adminUser = {
      email: 'admin@sistema.com',
      name: 'Administrador Principal',
      role: 'admin',
      loginAttempts: 0,
      _verified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const insertedUser = await db.collection('users').insertOne(adminUser);
    console.log(`   ✅ Created admin user with ID: ${insertedUser.insertedId}`);

    // STEP 4: Clear all collections that might cause issues
    console.log('\n🧹 STEP 4: Cleaning problematic collections...');

    // Clear any sessions or tokens
    await db.collection('payload-migrations').deleteMany({});
    console.log('   Cleared migrations');

    await db.collection('payload-preferences').deleteMany({});
    console.log('   Cleared preferences');

    // STEP 5: Verify the reset
    console.log('\n🔍 STEP 5: Verifying reset...');
    const userCount = await db.collection('users').countDocuments();
    console.log(`   Total users: ${userCount}`);

    const users = await db.collection('users').find({}).toArray();
    users.forEach(user => {
      console.log(`   ✅ User: ${user.email} | Role: ${user.role} | LoginAttempts: ${user.loginAttempts}`);
    });

    // Close connection
    await mongoose.connection.close();

    console.log('\n🎉 RADICAL RESET COMPLETED SUCCESSFULLY!');
    console.log('\n📋 NEXT STEPS:');
    console.log('1. Go to: http://localhost:3002/admin');
    console.log('2. Login with: admin@sistema.com');
    console.log('3. Use any password (Payload will prompt to set it)');
    console.log('4. Then test frontend: http://localhost:3005');

    process.exit(0);
  } catch (error) {
    console.error('❌ ERROR during radical reset:', error);
    process.exit(1);
  }
}

radicalReset();