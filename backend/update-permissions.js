const { MongoClient } = require('mongodb');

const updatePermissions = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/payload-app';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db('payload-app');

    // Find the user "usuarioo"
    const user = await db.collection('users').findOne({ email: 'usuarioo@gmail.com' });

    if (!user) {
      console.log('User "usuarioo@gmail.com" not found');
      return;
    }

    console.log('Found user:', user.email, 'ID:', user._id);

    // Update or create permissions for this user
    const existingPermissions = await db.collection('permissions').findOne({ user: user._id });

    const permissionsData = {
      user: user._id,
      cobranzas: {
        canRead: true,
        canCreate: true,
        canUpdate: true,
        canDelete: true,
      },
      ventas: {
        canRead: true,
        canCreate: true,
        canUpdate: true,
        canDelete: true,
      },
      inventario: {
        canRead: false,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
      },
      updatedAt: new Date(),
    };

    if (existingPermissions) {
      console.log('Updating existing permissions');
      await db.collection('permissions').updateOne(
        { _id: existingPermissions._id },
        { $set: permissionsData }
      );
    } else {
      console.log('Creating new permissions');
      permissionsData.createdAt = new Date();
      await db.collection('permissions').insertOne(permissionsData);
    }

    console.log('Permissions updated successfully for usuarioo');
    console.log('Ventas: Read ✓, Create ✓, Update ✓, Delete ✓');
    console.log('Cobranzas: Read ✓, Create ✓, Update ✓, Delete ✓');
    console.log('Inventario: Read ✗, Create ✗, Update ✗, Delete ✗');

  } catch (error) {
    console.error('Error updating permissions:', error);
  } finally {
    await client.close();
    process.exit(0);
  }
};

updatePermissions();