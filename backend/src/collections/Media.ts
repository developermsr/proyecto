const { CollectionConfig } = require('payload/types');

const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'filename',
  },
  fields: [
    {
      name: 'caption',
      label: 'Caption',
      type: 'text',
    },
  ],
  access: {
    read: () => true,
    create: async ({ req }) => {
      const user = req.user;
      if (user?.role === 'admin') return true;

      if (user?.role === 'user') {
        const permissions = await req.payload.find({
          collection: 'permissions',
          where: {
            user: {
              equals: user.id,
            },
          },
          limit: 1,
        });

        return (permissions.docs[0] as any)?.inventario?.canCreate || false;
      }

      return false;
    },
    update: async ({ req }) => {
      const user = req.user;
      if (user?.role === 'admin') return true;

      if (user?.role === 'user') {
        const permissions = await req.payload.find({
          collection: 'permissions',
          where: {
            user: {
              equals: user.id,
            },
          },
          limit: 1,
        });

        return (permissions.docs[0] as any)?.inventario?.canUpdate || false;
      }

      return false;
    },
    delete: async ({ req }) => {
      const user = req.user;
      if (user?.role === 'admin') return true;

      if (user?.role === 'user') {
        const permissions = await req.payload.find({
          collection: 'permissions',
          where: {
            user: {
              equals: user.id,
            },
          },
          limit: 1,
        });

        return (permissions.docs[0] as any)?.inventario?.canDelete || false;
      }

      return false;
    },
    admin: async ({ req }) => {
      const user = req.user;
      if (user?.role === 'admin') return true;

      if (user?.role === 'user') {
        const permissions = await req.payload.find({
          collection: 'permissions',
          where: {
            user: {
              equals: user.id,
            },
          },
          limit: 1,
        });

        return (permissions.docs[0] as any)?.inventario?.canRead || false;
      }

      return false;
    },
  },
  upload: {
    staticURL: '/media',
    staticDir: 'media',
  },
};

module.exports = Media;