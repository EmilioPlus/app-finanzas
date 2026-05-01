/**
 * controllers/debtController.js
 * CRUD de deudas
 */

const Debt = require('../models/Debt');
const Transaction = require('../models/Transaction');

const getAll = async (req, res) => {
  try {
    const debts = await Debt.find({ user: req.user._id }).sort({ prioridad: 1 });
    res.json(debts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { nombre, prestamista, totalOriginal, saldoPendiente, tasaAnual, pagoMensual, prioridad } = req.body;
    if (!nombre || !prestamista || !totalOriginal) {
      return res.status(400).json({ message: 'nombre, prestamista y totalOriginal son requeridos' });
    }
    const debt = await Debt.create({
      user: req.user._id,
      nombre, prestamista, totalOriginal,
      saldoPendiente: saldoPendiente ?? totalOriginal,
      tasaAnual, pagoMensual, prioridad
    });
    res.status(201).json(debt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const debt = await Debt.findOne({ _id: req.params.id, user: req.user._id });
    if (!debt) return res.status(404).json({ message: 'Deuda no encontrada' });

    const campos = ['nombre', 'prestamista', 'saldoPendiente', 'pagoMensual', 'prioridad', 'estado'];
    campos.forEach(c => { if (req.body[c] !== undefined) debt[c] = req.body[c]; });

    if (debt.saldoPendiente <= 0) debt.estado = 'pagada';

    await debt.save();
    res.json(debt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const debt = await Debt.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!debt) return res.status(404).json({ message: 'Deuda no encontrada' });
    res.json({ message: 'Deuda eliminada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const abonar = async (req, res) => {
  try {
    const { monto, descripcion } = req.body;
    if (!monto || monto <= 0) return res.status(400).json({ message: 'El monto del abono debe ser mayor a 0' });

    const debt = await Debt.findOne({ _id: req.params.id, user: req.user._id });
    if (!debt) return res.status(404).json({ message: 'Deuda no encontrada' });

    // Guardar en historial
    debt.historialAbonos.push({ monto, descripcion });
    
    // Restar saldo
    debt.saldoPendiente -= monto;
    if (debt.saldoPendiente <= 0) {
      debt.saldoPendiente = 0;
      debt.estado = 'pagada';
    }

    await debt.save();

    // Crear la transacción automática vinculada
    await Transaction.create({
      user: req.user._id,
      tipo: 'gasto',
      monto: monto,
      descripcion: `Abono a deuda: ${debt.nombre}${descripcion ? ' - ' + descripcion : ''}`,
      categoria: 'otro'
    });

    res.json(debt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, create, update, remove, abonar };
