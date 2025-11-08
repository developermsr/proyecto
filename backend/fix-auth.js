const mongoose = require('mongoose');

// Conectar a MongoDB
mongoose.connect('mongodb://localhost:27017/payload-app');

async function fixAuth() {
  try {
    console.log('🔄 Limpiando base de datos...');

    // Eliminar colecciones existentes
    await mongoose.connection.db.dropDatabase();
    console.log('✅ Base de datos limpiada');

    // Desconectar y reconectar para que Payload cree el esquema
    await mongoose.disconnect();

    console.log('🔄 Reconectando...');
    await mongoose.connect('mongodb://localhost:27017/payload-app');

    console.log('✅ ¡SOLUCIÓN RADICAL COMPLETADA!');
    console.log('');
    console.log('📋 PASOS SIGUIENTES:');
    console.log('1. Ve a http://localhost:3002/admin');
    console.log('2. Crea un nuevo usuario con:');
    console.log('   - Email: admin@ejemplo.com');
    console.log('   - Password: admin123');
    console.log('   - Name: Administrador');
    console.log('   - Role: Admin');
    console.log('3. Guarda el usuario');
    console.log('4. Inicia sesión en http://localhost:3005/login');
    console.log('');
    console.log('🎯 Payload CMS creará el esquema correcto automáticamente');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

fixAuth();