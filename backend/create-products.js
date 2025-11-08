const mongoose = require('mongoose');

// Conectar a MongoDB
mongoose.connect('mongodb://localhost:27017/payload-app', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Schema compatible con Payload para inventory-items
const inventoryItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sku: { type: String, required: true, unique: true },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  description: { type: String },
  images: [{
    image: { type: mongoose.Schema.Types.ObjectId, ref: 'media' },
    caption: { type: String },
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { collection: 'inventory-items' });

const InventoryItem = mongoose.model('inventory-items', inventoryItemSchema);

async function createSampleProducts() {
  try {
    // Limpiar productos existentes
    await InventoryItem.deleteMany({});
    console.log('🗑️  Productos existentes eliminados');

    // Productos de ejemplo
    const sampleProducts = [
      {
        name: 'Laptop Dell Inspiron 15',
        sku: 'LP-DEL-001',
        price: 899.99,
        stock: 15,
        description: 'Laptop de 15.6 pulgadas con Intel Core i5, 8GB RAM, 512GB SSD. Ideal para trabajo y entretenimiento.'
      },
      {
        name: 'Monitor LG 27" UltraWide',
        sku: 'MN-LG-002',
        price: 349.99,
        stock: 8,
        description: 'Monitor IPS de 27 pulgadas con resolución 2560x1080, 75Hz y tecnología FreeSync.'
      },
      {
        name: 'Teclado Mecánico RGB',
        sku: 'KB-MEC-003',
        price: 89.99,
        stock: 25,
        description: 'Teclado mecánico con switches red, iluminación RGB personalizable y diseño compacto TKL.'
      },
      {
        name: 'Mouse Logitech MX Master 3',
        sku: 'MS-LOG-004',
        price: 99.99,
        stock: 12,
        description: 'Mouse inalámbrico ergonómico con scroll mag, 4000 DPI y hasta 70 días de batería.'
      },
      {
        name: 'Auriculares Sony WH-1000XM4',
        sku: 'AU-SON-005',
        price: 279.99,
        stock: 6,
        description: 'Auriculares inalámbricos con cancelación activa de ruido y 30 horas de batería.'
      },
      {
        name: 'Webcam Logitech C920',
        sku: 'WC-LOG-006',
        price: 79.99,
        stock: 20,
        description: 'Webcam Full HD 1080p con 30 FPS, micrófono estéreo y corrección automática de luz.'
      },
      {
        name: 'Hub USB-C 7-en-1',
        sku: 'HB-USB-007',
        price: 49.99,
        stock: 0,
        description: 'Hub USB-C con 3 puertos USB 3.0, HDMI 4K, lector de tarjetas SD y entrega de potencia 100W.'
      },
      {
        name: 'Silla Gaming DXRacer',
        sku: 'SL-DXR-008',
        price: 399.99,
        stock: 3,
        description: 'Silla gaming ergonómica con respaldo reclinable 180°, soporte lumbar y cojines ajustables.'
      },
      {
        name: 'Tablet Samsung Galaxy Tab S7',
        sku: 'TB-SAM-009',
        price: 549.99,
        stock: 10,
        description: 'Tablet de 11 pulgadas con Snapdragon 865+, 6GB RAM, 128GB almacenamiento y S Pen incluido.'
      },
      {
        name: 'Disco Duro Externo 2TB',
        sku: 'DD-HDD-010',
        price: 69.99,
        stock: 18,
        description: 'Disco duro externo portátil de 2TB con USB 3.0, compatible con Windows y Mac.'
      },
      {
        name: 'Memoria RAM 16GB DDR4',
        sku: 'MM-RAM-011',
        price: 59.99,
        stock: 30,
        description: 'Módulo de memoria RAM de 16GB DDR4 3200MHz, ideal para gaming y productividad.'
      },
      {
        name: 'Router WiFi 6 AX3000',
        sku: 'RT-WFI-012',
        price: 129.99,
        stock: 7,
        description: 'Router WiFi 6 con velocidades hasta 3000Mbps, cobertura 2000sqft y 4 puertos Gigabit.'
      }
    ];

    // Insertar productos
    const insertedProducts = await InventoryItem.insertMany(sampleProducts);
    console.log('✅ Productos de ejemplo creados exitosamente:');
    console.log(`📦 Total de productos: ${insertedProducts.length}`);
    console.log('\n📋 Resumen de productos:');

    insertedProducts.forEach((product, index) => {
      const stockStatus = product.stock > 10 ? '✅ Suficiente' :
                         product.stock > 0 ? '⚠️ Bajo' : '❌ Sin stock';
      console.log(`${index + 1}. ${product.name} (${product.sku}) - $${product.price} - Stock: ${product.stock} ${stockStatus}`);
    });

    console.log('\n🎯 Productos creados exitosamente en la base de datos');
    console.log('🌐 Ahora puedes verlos en: http://localhost:3006/inventario');

  } catch (error) {
    console.error('❌ Error al crear productos:', error);
  } finally {
    await mongoose.disconnect();
  }
}

createSampleProducts();