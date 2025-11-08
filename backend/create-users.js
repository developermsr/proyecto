const fetch = require('node-fetch');

async function createUsers() {
  try {
    const API_URL = 'http://localhost:3009';

    console.log('Creating admin user...');

    const adminResponse = await fetch(`${API_URL}/api/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@ejemplo.com',
        password: 'admin123',
        name: 'Administrador',
        role: 'admin',
      }),
    });

    if (adminResponse.ok) {
      const adminResult = await adminResponse.json();
      console.log('✅ Admin user created:', adminResult.doc.email);
    } else {
      console.log('❌ Failed to create admin user:', adminResponse.status);
      const errorText = await adminResponse.text();
      console.log('Error:', errorText);
    }

    console.log('Creating test user...');

    const userResponse = await fetch(`${API_URL}/api/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'usuarioo@gmail.com',
        password: 'usuario123',
        name: 'Usuario de Prueba',
        role: 'user',
      }),
    });

    if (userResponse.ok) {
      const userResult = await userResponse.json();
      console.log('✅ Test user created:', userResult.doc.email);
    } else {
      console.log('❌ Failed to create test user:', userResponse.status);
      const errorText = await userResponse.text();
      console.log('Error:', errorText);
    }

    // Crear permisos para el usuario de prueba
    console.log('Creating permissions for test user...');

    // Primero necesitamos obtener el ID del usuario creado
    const getUserResponse = await fetch(`${API_URL}/api/users?where[email][equals]=usuarioo@gmail.com`);
    if (getUserResponse.ok) {
      const userData = await getUserResponse.json();
      if (userData.docs.length > 0) {
        const userId = userData.docs[0].id;

        const permissionsResponse = await fetch(`${API_URL}/api/permissions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user: userId,
            cobranzas: {
              canRead: true,
              canCreate: true,
              canUpdate: true,
              canDelete: false,
            },
            ventas: {
              canRead: true,
              canCreate: true,
              canUpdate: true,
              canDelete: false,
            },
            inventario: {
              canRead: false, // ❌ No tiene permiso para ver inventario
              canCreate: false,
              canUpdate: false,
              canDelete: false,
            },
          }),
        });

        if (permissionsResponse.ok) {
          console.log('✅ Permissions created for test user');
        } else {
          console.log('❌ Failed to create permissions');
        }
      }
    }

    console.log('\n🎉 Users creation completed!');
    console.log('📱 Admin credentials: admin@ejemplo.com / admin123');
    console.log('👤 User credentials: usuarioo@gmail.com / usuario123');
    console.log('🔐 Note: Test user does NOT have access to inventory section');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

createUsers();