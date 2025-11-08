const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Conectar a MongoDB
mongoose.connect('mongodb://localhost:27017/payload-app', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Schema de usuario compatible con Payload
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { collection: 'users' });

const User = mongoose.model('users', userSchema);

async function createAdminUser() {
  try {
    // Verificar si ya existe un admin
    const existingAdmin = await User.findOne({ email: 'admin@ejemplo.com' });
    if (existingAdmin) {
      console.log('✅ Usuario admin ya existe');
      return;
    }

    // Crear password hasheado
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    // Crear usuario admin
    const admin = new User({
      email: 'admin@ejemplo.com',
      password: hashedPassword,
      name: 'Administrador',
      role: 'admin'
    });

    await admin.save();
    console.log('✅ Usuario admin creado exitosamente');
    console.log('📧 Email: admin@ejemplo.com');
    console.log('🔑 Password: admin123');

  } catch (error) {
    console.error('❌ Error al crear usuario:', error);
  } finally {
    await mongoose.disconnect();
  }
}

createAdminUser();