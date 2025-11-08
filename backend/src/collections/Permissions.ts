const { CollectionConfig } = require('payload/types');

const Permissions: CollectionConfig = {
  slug: 'permissions',
  admin: {
    useAsTitle: 'user',
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      unique: true,
    },
    {
      name: 'cobranzas',
      label: 'Cobranzas',
      type: 'group',
      fields: [
        {
          name: 'canRead',
          label: 'Puede Leer',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'canCreate',
          label: 'Puede Crear',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'canUpdate',
          label: 'Puede Actualizar',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'canDelete',
          label: 'Puede Eliminar',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
    {
      name: 'ventas',
      label: 'Ventas',
      type: 'group',
      fields: [
        {
          name: 'canRead',
          label: 'Puede Leer',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'canCreate',
          label: 'Puede Crear',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'canUpdate',
          label: 'Puede Actualizar',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'canDelete',
          label: 'Puede Eliminar',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
    {
      name: 'inventario',
      label: 'Inventario',
      type: 'group',
      fields: [
        {
          name: 'canRead',
          label: 'Puede Leer',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'canCreate',
          label: 'Puede Crear',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'canUpdate',
          label: 'Puede Actualizar',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'canDelete',
          label: 'Puede Eliminar',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
  ],
  access: {
    read: ({ req: { user } }) => {
      if (user?.role === 'admin') return true;
      if (user?.role === 'user') {
        // Users can only see their own permissions
        return {
          user: {
            equals: user.id,
          },
        };
      }
      return false;
    },
    create: ({ req: { user } }) => {
      return user?.role === 'admin';
    },
    update: ({ req: { user } }) => {
      return user?.role === 'admin';
    },
    delete: ({ req: { user } }) => {
      return user?.role === 'admin';
    },
    admin: ({ req: { user } }) => {
      // Only admins can access the Permissions collection in admin panel
      return user?.role === 'admin';
    },
  },
  hooks: {
    afterRead: [
      ({ doc, req }) => {
        // If user is trying to access permissions of another user, return null
        if (req?.user?.role === 'user' && doc?.user !== req?.user?.id) {
          return null;
        }
        return doc;
      },
    ],
  },
};

module.exports = Permissions;