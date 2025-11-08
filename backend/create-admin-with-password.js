// Using Node.js built-in fetch

async function createAdminWithPassword() {
  try {
    console.log('🔧 Creating admin user with password via Payload API...');

    // First, we'll create a user through the Payload API to ensure proper hashing
    const payloadResponse = await fetch('http://localhost:3002/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@nuevo.com',
        name: 'Administrador Nuevo',
        role: 'admin',
        password: 'admin123456',
        verifyEmail: false,
      }),
    });

    console.log('\n📤 Payload API Response Status:', payloadResponse.status);

    if (payloadResponse.ok) {
      const result = await payloadResponse.json();
      console.log('✅ Admin user created successfully!');
      console.log('📧 Email: admin@nuevo.com');
      console.log('🔑 Password: admin123456');
      console.log('👤 Name: Administrador Nuevo');
      console.log('🎯 Role: admin');

      // Clean up the previous admin user
      console.log('\n🧹 Cleaning up previous admin user...');

      const mongoose = require('mongoose');
      await mongoose.connect('mongodb://localhost:27017/payload-app');
      const db = mongoose.connection.db;
      await db.collection('users').deleteOne({ email: 'admin@sistema.com' });
      console.log('✅ Previous admin user removed');

      await mongoose.connection.close();

    } else {
      const errorText = await payloadResponse.text();
      console.log('❌ Error creating user:', errorText);

      // Fallback: Manual approach
      console.log('\n🔄 Trying manual approach...');
      const mongoose = require('mongoose');
      await mongoose.connect('mongodb://localhost:27017/payload-app');
      const db = mongoose.connection.db;

      // Delete previous admin
      await db.collection('users').deleteOne({ email: 'admin@sistema.com' });

      console.log('\n📋 MANUAL INSTRUCTIONS:');
      console.log('1. Go to: http://localhost:3002/admin');
      console.log('2. Login with: admin@nuevo.com');
      console.log('3. Password: admin123456');
      console.log('4. If that fails, create user manually in admin panel');

      await mongoose.connection.close();
    }

    console.log('\n🎯 NEXT STEP:');
    console.log('Go to http://localhost:3005 and login with:');
    console.log('📧 Email: admin@nuevo.com');
    console.log('🔑 Password: admin123456');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

createAdminWithPassword();