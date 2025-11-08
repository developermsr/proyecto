const { CollectionConfig } = require('payload/types');

const Ventas: CollectionConfig = {
  slug: 'ventas',
  admin: {
    useAsTitle: 'cliente',
  },
  fields: [
    {
      name: 'cliente',
      label: 'Cliente',
      type: 'text',
      required: true,
    },
    {
      name: 'monto',
      label: 'Monto',
      type: 'number',
      required: true,
      min: 0,
    },
    {
      name: 'fecha',
      label: 'Fecha',
      type: 'date',
      required: true,
      defaultValue: () => new Date(),
    },
    {
      name: 'estado',
      label: 'Estado',
      type: 'select',
      required: true,
      options: [
        {
          label: 'Pagada',
          value: 'pagada',
        },
        {
          label: 'Pendiente',
          value: 'pendiente',
        },
        {
          label: 'Cancelada',
          value: 'cancelada',
        },
      ],
      defaultValue: 'pendiente',
    },
    {
      name: 'descripcion',
      label: 'Descripción',
      type: 'textarea',
    },
    {
      name: 'productos',
      label: 'Productos',
      type: 'array',
      fields: [
        {
          name: 'nombre',
          type: 'text',
          required: true,
        },
        {
          name: 'cantidad',
          type: 'number',
          required: true,
          min: 1,
          defaultValue: 1,
        },
        {
          name: 'precio',
          type: 'number',
          required: true,
          min: 0,
        },
      ],
    },
  ],
  access: {
    read: () => true, // Allow read access for now
    create: () => true, // Allow create access for now
    update: () => true, // Allow update access for now
    delete: () => true, // Allow delete access for now
    admin: () => true, // Allow admin access for now
  },
};

module.exports = Ventas;