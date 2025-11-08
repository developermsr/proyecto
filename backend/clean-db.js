const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/payload-app');

mongoose.connection.on('connected', async () => {
  console.log('🔄 Conectado a MongoDB, limpiando base de datos...');

  try {
    // Drop the entire database
    await mongoose.connection.db.dropDatabase();
    console.log('✅ Base de datos eliminada completamente');
  } catch (error) {
    console.error('❌ Error al limpiar:', error);
  }

  await mongoose.disconnect();
  console.log('✅ Conexión cerrada');
  process.exit(0);
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Error de conexión:', err);
  process.exit(1);
});