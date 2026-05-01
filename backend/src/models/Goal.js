/**
 * models/Goal.js
 */

const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
    required: true
  },
  nombre:   { type: String, required: true, trim: true },
  emoji:    { type: String, default: '🎯' },
  meta:     { type: Number, required: true, min: 1 },
  actual:   { type: Number, default: 0,    min: 0 },
  fechaMeta:{ type: Date },
  estado: {
    type:    String,
    enum:    ['activa', 'completada', 'pausada'],
    default: 'activa'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true }
});

// Porcentaje como virtual
goalSchema.virtual('porcentaje').get(function () {
  return Math.min(Math.round((this.actual / this.meta) * 100), 100);
});

module.exports = mongoose.models.Goal || mongoose.model('Goal', goalSchema);
