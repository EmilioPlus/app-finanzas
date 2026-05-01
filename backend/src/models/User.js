/**
 * models/User.js
 */

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nombre:   { type: String, required: true, trim: true },
  apellido: { type: String, required: true, trim: true },
  email: {
    type:     String,
    required: true,
    unique:   true,
    lowercase: true,
    trim:     true
  },
  password: {
    type:     String,
    required: true,
    minlength: 8,
    select:   false  // No devolver el hash por defecto
  },
  plan: {
    type:    String,
    enum:    ['gratuito', 'pro'],
    default: 'gratuito'
  },
  role: {
    type:    String,
    enum:    ['admin', 'user'],
    default: 'user'
  },
  activo: {
    type:    Boolean,
    default: true
  }
}, {
  timestamps: true  // createdAt, updatedAt automáticos
});

// Hash de contraseña antes de guardar
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt   = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Método de verificación
userSchema.methods.verificarPassword = function (raw) {
  return bcrypt.compare(raw, this.password);
};

module.exports = mongoose.model('User', userSchema);
