const { CollectionConfig } = require('payload/types');

const Cobranzas: CollectionConfig = {
  slug: 'cobranzas',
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
      name: 'fechaVencimiento',
      label: 'Fecha de Vencimiento',
      type: 'date',
      required: true,
    },
    {
      name: 'fechaPago',
      label: 'Fecha de Pago',
      type: 'date',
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
          label: 'Vencida',
          value: 'vencida',
        },
      ],
      defaultValue: 'pendiente',
    },
    {
      name: 'metodoPago',
      label: 'Método de Pago',
      type: 'select',
      options: [
        {
          label: 'Efectivo',
          value: 'efectivo',
        },
        {
          label: 'Transferencia',
          value: 'transferencia',
        },
        {
          label: 'Tarjeta de Crédito',
          value: 'tarjeta',
        },
        {
          label: 'Cheque',
          value: 'cheque',
        },
      ],
    },
    {
      name: 'descripcion',
      label: 'Descripción',
      type: 'textarea',
    },
    {
      name: 'ventaRelacionada',
      label: 'Venta Relacionada',
      type: 'relationship',
      relationTo: 'ventas',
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

module.exports = Cobranzas;