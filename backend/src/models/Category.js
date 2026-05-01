/**
 * models/Category.js
 * Categorías personalizadas creadas por el admin
 */

const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  nombre: {
    type:     String,
    required: true,
    trim:     true,
    unique:   true,
    lowercase: true
  },
  icono:     { type: String, default: '🏷️' },
  color:     { type: String, default: '#7A8BA8' },
  global: {
    type:    Boolean,
    default: true   // true = visible para todos los usuarios
  },
  creadaPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.models.Category || mongoose.model('Category', categorySchema);
