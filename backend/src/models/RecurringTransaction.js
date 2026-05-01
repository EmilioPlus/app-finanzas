/**
 * models/RecurringTransaction.js
 * Modelo para gastos e ingresos que se repiten automáticamente
 */
const mongoose = require('mongoose');

const recurringSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tipo: {
    type: String,
    enum: ['ingreso', 'gasto'],
    required: true
  },
  descripcion: {
    type: String,
    required: true,
    trim: true
  },
  monto: {
    type: Number,
    required: true,
    min: 0
  },
  categoria: {
    type: String,
    lowercase: true,
    default: 'recurrente'
  },
  frecuencia: {
    type: String,
    enum: ['diario', 'semanal', 'quincenal', 'mensual', 'anual'],
    default: 'mensual'
  },
  fechaInicio: {
    type: Date,
    default: Date.now
  },
  proximaEjecucion: {
    type: Date,
    required: true
  },
  activo: {
    type: Boolean,
    default: true
  },
  notas: {
    type: String,
    trim: true
  }
}, { timestamps: true });

recurringSchema.index({ user: 1, proximaEjecucion: 1, activo: 1 });

module.exports = mongoose.model('RecurringTransaction', recurringSchema);
