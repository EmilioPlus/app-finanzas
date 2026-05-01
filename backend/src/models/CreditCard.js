const mongoose = require('mongoose');

const creditCardSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  banco: { type: String, required: true },
  nombreTarjeta: { type: String, required: true },
  tasaAnual: { type: Number, required: true },
  saldoActual: { type: Number, required: true },
  lineaCredito: { type: Number, required: true },
  diaCorte: { type: Number, required: true, min: 1, max: 31 },
  diaPago: { type: Number, required: true, min: 1, max: 31 },
  estrategiaPago: {
    type: String,
    enum: ['Pago Mínimo', 'Dejé de Pagar', 'Pago todo el saldo', 'Pago parcial'],
    default: 'Pago parcial'
  }
}, { timestamps: true });

module.exports = mongoose.model('CreditCard', creditCardSchema);
