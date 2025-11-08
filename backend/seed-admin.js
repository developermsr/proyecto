const payload = require('payload');
require('dotenv').config();

const { mongooseAdapter } = require('@payloadcms/db-mongodb');

const config = {
  secret: process.env.PAYLOAD_SECRET,
  db: mongooseAdapter({
    url: process.env.MONGODB_URI,
  }),
  typescript: {
    outputFile: false,
  },
  collections: {
    users: {
      slug: 'users',
      auth: {
        verify: false,
        maxLoginAttempts: 5,
        lockTime: 600000,
        loginAttempts: {
          type: 'number',
          defaultValue: 0,
        },
      },
      fields: [
        {
          name: 'name',
          label: 'Nombre',
          type: 'text',
          required: true,
        },
        {
          name: 'role',
          label: 'Rol',
          type: 'select',
          options: [
            {
              label: 'Admin',
              value: 'admin',
            },
            {
              label: 'User',
              value: 'user',
            },
          ],
          defaultValue: 'user',
          required: true,
        },
      ],
    },
  },
};

async function createAdminUser() {
  try {
    await payload.init({
      config,
      local: true,
    });

    console.log('Checking for existing admin user...');

    const existingAdmin = await payload.find({
      collection: 'users',
      where: {
        email: {
          equals: 'admin@ejemplo.com',
        },
      },
    });

    if (existingAdmin.totalDocs > 0) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    console.log('Creating admin user...');

    const adminUser = await payload.create({
      collection: 'users',
      data: {
        email: 'admin@ejemplo.com',
        password: 'admin123',
        name: 'Administrador',
        role: 'admin',
      },
    });

    console.log('Admin user created successfully:', adminUser.email);

    // Crear usuario de prueba
    const existingUser = await payload.find({
      collection: 'users',
      where: {
        email: {
          equals: 'usuarioo@gmail.com',
        },
      },
    });

    if (existingUser.totalDocs === 0) {
      console.log('Creating test user...');
      const testUser = await payload.create({
        collection: 'users',
        data: {
          email: 'usuarioo@gmail.com',
          password: 'usuario123',
          name: 'Usuario de Prueba',
          role: 'user',
        },
      });
      console.log('Test user created successfully:', testUser.email);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}

createAdminUser();