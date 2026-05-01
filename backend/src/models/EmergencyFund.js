const mongoose = require('mongoose');

const aporteSchema = new mongoose.Schema({
  monto: { type: Number, required: true, min: 0 },
  fecha: { type: Date, default: Date.now },
  descripcion: { type: String, default: 'Aporte mensual' }
});

const emergencyFundSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  mesesObjetivo: {
    type: Number,
    default: 6,
    min: 1
  },
  aportes: [aporteSchema]
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

emergencyFundSchema.virtual('actual').get(function() {
  if (!this.aportes) return 0;
  return this.aportes.reduce((acc, a) => acc + a.monto, 0);
});

module.exports = mongoose.models.EmergencyFund || mongoose.model('EmergencyFund', emergencyFundSchema);
