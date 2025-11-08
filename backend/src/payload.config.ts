const { buildConfig } = require('payload/config');
const { webpackBundler } = require('@payloadcms/bundler-webpack');
const { mongooseAdapter } = require('@payloadcms/db-mongodb');
const path = require('path');
const Users = require('./collections/Users');
const Permissions = require('./collections/Permissions');
const InventoryItems = require('./collections/InventoryItems');
const Media = require('./collections/Media');
const Ventas = require('./collections/Ventas');
const Cobranzas = require('./collections/Cobranzas');

module.exports = buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000',
  admin: {
    user: 'users',
    bundler: webpackBundler(),
  },
  collections: [
    Users,
    Permissions,
    InventoryItems,
    Media,
    Ventas,
    Cobranzas,
  ],
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
  graphQL: {
    disable: true,
  },
  db: mongooseAdapter({
    url: process.env.MONGODB_URI || 'mongodb://localhost:27017/payload-app',
  }),
  cors: [
    'http://localhost:3000',
    'http://localhost:3006',
  ],
  editor: undefined,
});