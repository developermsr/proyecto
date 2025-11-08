// Forzar un restablecimiento completo de autenticación

async function forceAuthReset() {
  try {
    console.log('🔥 FUERZANDO RESTABLECIMIENTO COMPLETO DE AUTENTICACIÓN');

    // Step 1: Verificar que el usuario admin existe
    console.log('\n📋 Verificando usuario admin...');
    const mongoose = require('mongoose');
    await mongoose.connect('mongodb://localhost:27017/payload-app');
    const db = mongoose.connection.db;

    const adminUser = await db.collection('users').findOne({ email: 'admin@nuevo.com' });
    if (adminUser) {
      console.log('✅ Usuario admin encontrado:', adminUser.email, '| Role:', adminUser.role);
    } else {
      console.log('❌ Usuario admin no encontrado');
      await mongoose.connection.close();
      return;
    }

    // Step 2: Test de login completo para obtener token fresco
    console.log('\n🔑 Obteniendo token fresco...');
    const loginResponse = await fetch('http://localhost:3002/api/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@nuevo.com',
        password: 'admin123456',
      }),
    });

    if (!loginResponse.ok) {
      console.log('❌ Login fallido:', await loginResponse.text());
      await mongoose.connection.close();
      return;
    }

    const loginData = await loginResponse.json();
    console.log('✅ Login exitoso');
    console.log('🎫 Token:', loginData.token.substring(0, 50) + '...');

    // Step 3: Probar que el token funciona con /me endpoint
    console.log('\n👤 Probando token con /me endpoint...');
    const meResponse = await fetch('http://localhost:3002/api/users/me', {
      headers: {
        'Authorization': `JWT ${loginData.token}`,
      },
    });

    if (meResponse.ok) {
      const meData = await meResponse.json();
      console.log('✅ Token funciona correctamente');
      console.log('👤 Usuario:', meData.user.email, '| Role:', meData.user.role);
    } else {
      console.log('❌ Token no funciona:', await meResponse.text());
    }

    await mongoose.connection.close();

    console.log('\n🎯 INSTRUCCIONES PARA EL USUARIO:');
    console.log('1. Ve a: http://localhost:3005');
    console.log('2. Haz clic en "Cerrar Sesión" si estás logueado');
    console.log('3. Limpia el cache del navegador (Ctrl+F5 o Cmd+Shift+R)');
    console.log('4. Inicia sesión con:');
    console.log('   📧 Email: admin@nuevo.com');
    console.log('   🔑 Password: admin123456');
    console.log('5. Deberías ver: "admin@nuevo.com" y "admin" en lugar de "unknown@example.com"');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

forceAuthReset();