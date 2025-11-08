const { CollectionConfig } = require('payload/types');

const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    verify: false,
    maxLoginAttempts: 5,
    lockTime: 600000, // 10 minutes in milliseconds
    loginAttempts: {
      type: 'number',
      defaultValue: 0,
    },
  },
  admin: {
    useAsTitle: 'email',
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
      admin: {
        position: 'sidebar',
      },
    },
  ],
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    admin: ({ req: { user } }) => {
      return user?.role === 'admin';
    },
  },
};

module.exports = Users;