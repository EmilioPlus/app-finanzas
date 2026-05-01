/**
 * controllers/goalController.js
 * CRUD de metas de ahorro + depósitos
 */

const Goal = require('../models/Goal');

const getAll = async (req, res) => {
  try {
    const goals = await Goal.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(goals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { nombre, emoji, meta, fechaMeta } = req.body;
    if (!nombre || !meta) {
      return res.status(400).json({ message: 'nombre y meta son requeridos' });
    }
    const goal = await Goal.create({ user: req.user._id, nombre, emoji, meta, fechaMeta });
    res.status(201).json(goal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ message: 'Meta no encontrada' });

    const campos = ['nombre', 'emoji', 'meta', 'fechaMeta', 'estado'];
    campos.forEach(c => { if (req.body[c] !== undefined) goal[c] = req.body[c]; });

    await goal.save();
    res.json(goal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ message: 'Meta no encontrada' });
    res.json({ message: 'Meta eliminada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/goals/:id/deposit
 * Agrega un depósito parcial a una meta
 */
const addDeposit = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Monto inválido' });
    }

    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ message: 'Meta no encontrada' });

    goal.actual = Math.min(goal.actual + Number(amount), goal.meta);
    if (goal.actual >= goal.meta) goal.estado = 'completada';

    await goal.save();
    res.json(goal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, create, update, remove, addDeposit };
