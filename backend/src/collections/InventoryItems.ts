const { CollectionConfig } = require('payload/types');

const InventoryItems: CollectionConfig = {
  slug: 'inventory-items',
  admin: {
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      label: 'Nombre',
      type: 'text',
      required: true,
    },
    {
      name: 'sku',
      label: 'SKU',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'price',
      label: 'Precio',
      type: 'number',
      required: true,
      min: 0,
    },
    {
      name: 'stock',
      label: 'Stock',
      type: 'number',
      required: true,
      min: 0,
      defaultValue: 0,
    },
    {
      name: 'description',
      label: 'Descripción',
      type: 'textarea',
    },
    {
      name: 'images',
      label: 'Imágenes',
      type: 'array',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          type: 'text',
        },
      ],
    },
  ],
  access: {
    read: () => true, // Allow read access
    create: () => true, // Allow create access
    update: () => true, // Allow update access
    delete: () => true, // Allow delete access
    admin: () => true, // Allow admin access
  },
};

module.exports = InventoryItems;