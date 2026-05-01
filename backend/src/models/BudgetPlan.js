const mongoose = require('mongoose');

const ingresoSchema = new mongoose.Schema({
  concepto: { type: String, required: true },
  tipo:     { type: String, enum: ['Fijo', 'Variable'], required: true },
  monto:    { type: Number, required: true, min: 0 }
});

const gastoSchema = new mongoose.Schema({
  categoria:    { type: String, required: true },
  concepto:     { type: String, required: true },
  esFijo:       { type: Boolean, default: false },
  pagoTarjeta:  { type: Boolean, default: false },
  esHormiga:    { type: Boolean, default: false },
  periodicidad: { 
    type: String, 
    enum: ['Diario', 'Semanal', 'Quincenal', 'Mensual', 'Bimestral', 'Trimestral', 'Semestral', 'Anual'], 
    required: true 
  },
  monto:        { type: Number, required: true, min: 0 }
});

const budgetPlanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
    required: true,
    unique: true
  },
  metaAhorroPorcentaje: {
    type: Number,
    default: 15,
    min: 0,
    max: 100
  },
  ingresos: [ingresoSchema],
  gastos: [gastoSchema]
}, { timestamps: true });

module.exports = mongoose.model('BudgetPlan', budgetPlanSchema);
