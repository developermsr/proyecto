const express = require('express');
const cors = require('cors');
const payload = require('payload');
const config = require('./payload.config');

require('dotenv').config();

const start = async () => {
  const app = express();

  // Configurar CORS para permitir cualquier origen
  app.use((req: any, res: any, next: any) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Credentials', 'false');

    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
      return;
    }
    next();
  });

  await payload.init({
    secret: process.env.PAYLOAD_SECRET || 'your-secret-key',
    config,
    express: app,
  });

  app.listen(process.env.PORT || 3000, async () => {
    console.log('Payload Admin URL:', 'http://localhost:3000/admin');
    console.log('API Server running on: http://localhost:3000');
  });
};

start();