/**
 * models/Debt.js
 */

const mongoose = require('mongoose');

const debtSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
    required: true
  },
  nombre:       { type: String, required: true, trim: true },
  prestamista:  { type: String, required: true, trim: true },
  totalOriginal:{ type: Number, required: true, min: 1 },
  saldoPendiente: { type: Number, required: true, min: 0 },
  tasaAnual:    { type: Number, required: true, min: 0 },  // % EA
  pagoMensual:  { type: Number, required: true, min: 0 },
  prioridad: {
    type:    String,
    enum:    ['alta', 'media', 'baja'],
    default: 'media'
  },
  estado: {
    type:    String,
    enum:    ['activa', 'pagada'],
    default: 'activa'
  },
  historialAbonos: [{
    monto: { type: Number, required: true },
    fecha: { type: Date, default: Date.now },
    descripcion: { type: String }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true }
});

// % pagado como virtual
debtSchema.virtual('porcentajePagado').get(function () {
  return Math.round(((this.totalOriginal - this.saldoPendiente) / this.totalOriginal) * 100);
});

module.exports = mongoose.models.Debt || mongoose.model('Debt', debtSchema);
