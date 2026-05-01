/**
 * controllers/recurringController.js
 * Motor de Transacciones Recurrentes (Lazy Scheduler)
 */
const RecurringTransaction = require('../models/RecurringTransaction');
const Transaction          = require('../models/Transaction');

// ── Helpers ──────────────────────────────────────────────────
const FRECUENCIAS = {
  diario:    () => { const d = new Date(); d.setDate(d.getDate() + 1);       return d; },
  semanal:   () => { const d = new Date(); d.setDate(d.getDate() + 7);       return d; },
  quincenal: () => { const d = new Date(); d.setDate(d.getDate() + 15);      return d; },
  mensual:   () => { const d = new Date(); d.setMonth(d.getMonth() + 1);     return d; },
  anual:     () => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return d; }
};

function calcularProxima(frecuencia, desde) {
  const base = desde ? new Date(desde) : new Date();
  switch (frecuencia) {
    case 'diario':    base.setDate(base.getDate() + 1);        break;
    case 'semanal':   base.setDate(base.getDate() + 7);        break;
    case 'quincenal': base.setDate(base.getDate() + 15);       break;
    case 'mensual':   base.setMonth(base.getMonth() + 1);      break;
    case 'anual':     base.setFullYear(base.getFullYear() + 1); break;
  }
  return base;
}

// ── Motor Principal ───────────────────────────────────────────
/**
 * Llamado automáticamente en el login. 
 * Genera todas las transacciones recurrentes vencidas y actualiza proximaEjecucion.
 */
const processRecurrentes = async (userId) => {
  try {
    const hoy = new Date();
    const pendientes = await RecurringTransaction.find({
      user: userId,
      activo: true,
      proximaEjecucion: { $lte: hoy }
    });

    for (const rec of pendientes) {
      // Crear transacción real
      await Transaction.create({
        user:        rec.user,
        tipo:        rec.tipo,
        descripcion: `[Auto] ${rec.descripcion}`,
        monto:       rec.monto,
        categoria:   rec.categoria,
        notas:       `Generada automáticamente por recurrencia ${rec.frecuencia}`
      });

      // Avanzar proximaEjecucion hasta que sea futura
      let nextDate = new Date(rec.proximaEjecucion);
      while (nextDate <= hoy) {
        nextDate = calcularProxima(rec.frecuencia, nextDate);
      }
      rec.proximaEjecucion = nextDate;
      await rec.save();
    }

    return pendientes.length;
  } catch (err) {
    console.error('Error procesando recurrentes:', err.message);
    return 0;
  }
};

// ── CRUD ─────────────────────────────────────────────────────
const getAll = async (req, res) => {
  try {
    const items = await RecurringTransaction.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { tipo, descripcion, monto, categoria, frecuencia, fechaInicio, notas } = req.body;
    if (!tipo || !descripcion || !monto || !frecuencia) {
      return res.status(400).json({ message: 'tipo, descripcion, monto y frecuencia son requeridos' });
    }

    const inicio = fechaInicio ? new Date(fechaInicio) : new Date();
    const proximaEjecucion = calcularProxima(frecuencia, inicio);

    const item = await RecurringTransaction.create({
      user: req.user._id,
      tipo, descripcion, monto, categoria, frecuencia, notas,
      fechaInicio: inicio,
      proximaEjecucion
    });

    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const toggle = async (req, res) => {
  try {
    const item = await RecurringTransaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!item) return res.status(404).json({ message: 'Recurrente no encontrada' });
    item.activo = !item.activo;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const item = await RecurringTransaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!item) return res.status(404).json({ message: 'Recurrente no encontrada' });
    res.json({ message: 'Recurrente eliminada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, create, toggle, remove, processRecurrentes };
