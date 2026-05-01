/**
 * config/db.js — Conexión a MongoDB
 */

const mongoose = require('mongoose');
const dns = require('dns');

// Forzar Google DNS (8.8.8.8) para evitar que el ISP/router local
// bloquee las consultas de tipo SRV que usa mongodb+srv://
dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'finflow',
      serverSelectionTimeoutMS: 10000,
      family: 4
    });
    console.log('✅ MongoDB conectado');
  } catch (err) {
    console.error('❌ Error conectando a MongoDB:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
