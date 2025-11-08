const mongoose = require('mongoose');

// Conectar a MongoDB
mongoose.connect('mongodb://localhost:27017/payload-app');

const userSchema = new mongoose.Schema({}, { collection: 'users', strict: false });
const permissionSchema = new mongoose.Schema({}, { collection: 'permissions', strict: false });

const User = mongoose.model('users', userSchema);
const Permission = mongoose.model('permissions', permissionSchema);

async function setupPermissions() {
  try {
    console.log('🔍 Buscando usuarios...');

    // Buscar todos los usuarios
    const users = await User.find({});
    console.log('📋 Usuarios encontrados:');
    users.forEach(user => {
      console.log(`- ${user.name} (${user.email}) - Rol: ${user.role} - ID: ${user._id}`);
    });

    // Buscar usuario "usuarioo"
    const useroo = await User.findOne({ email: 'usuarioo@gmail.com' });
    if (!useroo) {
      console.log('❌ Usuario "usuarioo" no encontrado');
      return;
    }

    console.log(`✅ Usuario encontrado: ${useroo.name} (ID: ${useroo._id})`);

    // Verificar si ya tiene permisos
    const existingPermissions = await Permission.findOne({ user: useroo._id });
    if (existingPermissions) {
      console.log('📝 El usuario ya tiene permisos configurados:');
      console.log(JSON.stringify(existingPermissions, null, 2));
      return;
    }

    // Crear permisos para el usuario
    const permissions = new Permission({
      user: useroo._id,
      cobranzas: {
        canRead: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false
      },
      ventas: {
        canRead: true,
        canCreate: false,
        canUpdate: false,
        canDelete: false
      },
      inventario: {
        canRead: true,
        canCreate: true,
        canUpdate: true,
        canDelete: false
      }
    });

    await permissions.save();
    console.log('✅ Permisos creados exitosamente para usuarioo');
    console.log('📋 Permisos asignados:');
    console.log('- Cobranzas: Solo lectura');
    console.log('- Ventas: Solo lectura');
    console.log('- Inventario: Lectura, creación y actualización');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

setupPermissions();