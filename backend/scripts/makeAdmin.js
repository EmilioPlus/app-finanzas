/**
 * scripts/makeAdmin.js
 * Ejecutar UNA SOLA VEZ para asignar rol admin a tu usuario:
 *
 *   node scripts/makeAdmin.js tu@email.com
 */

require('dotenv').config();
const mongoose = require('mongoose');
const dns      = require('dns');

dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const User = require('../src/models/User');

const email = process.argv[2];
if (!email) {
  console.error('❌ Uso: node scripts/makeAdmin.js tu@email.com');
  process.exit(1);
}

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: 'finflow', family: 4 });
    console.log('✅ MongoDB conectado');

    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { role: 'admin' },
      { new: true }
    );

    if (!user) {
      console.error(`❌ No se encontró usuario con email: ${email}`);
      console.log('ℹ️  Asegúrate de haberte registrado primero en la aplicación.');
    } else {
      console.log(`✅ ¡Listo! ${user.nombre} ${user.apellido} (${user.email}) ahora es ADMIN.`);
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
})();
