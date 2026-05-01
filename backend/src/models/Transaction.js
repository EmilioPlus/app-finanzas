/**
 * models/Transaction.js
 */

const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
    required: true
  },
  tipo: {
    type:     String,
    enum:     ['ingreso', 'gasto', 'ahorro'],
    required: true
  },
  descripcion: {
    type:     String,
    required: true,
    trim:     true
  },
  monto: {
    type:     Number,
    required: true,
    min:      0
  },
  categoria: {
    type: String,
    lowercase: true,
    default: 'otro'
  },
  fecha: {
    type:    Date,
    default: Date.now
  },
  notas: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Índice para consultas por usuario + fecha
transactionSchema.index({ user: 1, fecha: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
