/**
 * controllers/transactionController.js
 * CRUD completo de transacciones
 */

const Transaction = require('../models/Transaction');
const csv = require('csv-parser');
const { Readable } = require('stream');

/**
 * GET /api/transactions
 * Soporta filtros: tipo, categoria, desde, hasta, page, limit
 */
const getAll = async (req, res) => {
  try {
    const { tipo, categoria, desde, hasta, page = 1, limit = 20 } = req.query;

    const filter = { user: req.user._id };
    if (tipo)      filter.tipo      = tipo;
    if (categoria) filter.categoria = categoria;
    if (desde || hasta) {
      filter.fecha = {};
      if (desde) filter.fecha.$gte = new Date(desde);
      if (hasta) filter.fecha.$lte = new Date(hasta);
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Transaction.countDocuments(filter);
    const items = await Transaction.find(filter)
      .sort({ fecha: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      total,
      page:  Number(page),
      pages: Math.ceil(total / Number(limit)),
      items
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/transactions
 */
const create = async (req, res) => {
  try {
    const { tipo, descripcion, monto, categoria, fecha, notas } = req.body;

    if (!tipo || !descripcion || !monto) {
      return res.status(400).json({ message: 'tipo, descripcion y monto son requeridos' });
    }

    const tx = await Transaction.create({
      user: req.user._id,
      tipo, descripcion, monto, categoria, fecha, notas
    });

    res.status(201).json(tx);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUT /api/transactions/:id
 */
const update = async (req, res) => {
  try {
    const tx = await Transaction.findOne({ _id: req.params.id, user: req.user._id });

    if (!tx) return res.status(404).json({ message: 'Transacción no encontrada' });

    const campos = ['tipo', 'descripcion', 'monto', 'categoria', 'fecha', 'notas'];
    campos.forEach(c => { if (req.body[c] !== undefined) tx[c] = req.body[c]; });

    await tx.save();
    res.json(tx);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * DELETE /api/transactions/:id
 */
const remove = async (req, res) => {
  try {
    const tx = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!tx) return res.status(404).json({ message: 'Transacción no encontrada' });
    res.json({ message: 'Transacción eliminada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/transactions/parse
 * Solo lee el CSV en memoria y expone sus cabeceras y muestra para el mapeo frontend
 */
const parseCsv = (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Se requiere un archivo CSV' });
  const results = [];
  Readable.from(req.file.buffer)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', () => {
      res.json({ headers: Object.keys(results[0] || {}), rows: results });
    })
    .on('error', (err) => res.status(500).json({ message: err.message }));
};

/**
 * POST /api/transactions/bulk
 * Inyecta un arreglo validado de transacciones
 */
const bulkCreate = async (req, res) => {
  try {
    const arr = req.body;
    if (!Array.isArray(arr)) return res.status(400).json({ message: 'Se requiere un arreglo' });
    
    const docs = arr.map(tx => ({
      ...tx,
      user: req.user._id,
      tipo: tx.tipo || 'gasto',
      categoria: tx.categoria || 'otro',
      fecha: tx.fecha ? new Date(tx.fecha) : new Date()
    }));
    
    await Transaction.insertMany(docs);
    res.json({ message: `Se guardaron ${docs.length} transacciones`, count: docs.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PUT /api/transactions/bulk-update
 * Transacciones editadas masivamente
 */
const bulkUpdate = async (req, res) => {
  try {
    const { ids, updateData } = req.body;
    await Transaction.updateMany(
      { _id: { $in: ids }, user: req.user._id },
      { $set: updateData }
    );
    res.json({ message: 'Modificadas correctamente' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, create, update, remove, parseCsv, bulkCreate, bulkUpdate };
