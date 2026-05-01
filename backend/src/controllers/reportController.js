/**
 * controllers/reportController.js
 * Agregaciones MongoDB para reportes financieros
 */

const Transaction = require('../models/Transaction');

/**
 * GET /api/reports/monthly?year=2026&month=4
 */
const getMonthlySummary = async (req, res) => {
  try {
    const year  = Number(req.query.year)  || new Date().getFullYear();
    const month = Number(req.query.month) || new Date().getMonth() + 1;

    const desde = new Date(year, month - 1, 1);
    const hasta = new Date(year, month, 0, 23, 59, 59);

    const resultado = await Transaction.aggregate([
      {
        $match: {
          user:  req.user._id,
          fecha: { $gte: desde, $lte: hasta }
        }
      },
      {
        $group: {
          _id:   '$tipo',
          total: { $sum: '$monto' }
        }
      }
    ]);

    const summary = { ingresos: 0, gastos: 0, ahorro: 0 };
    resultado.forEach(r => {
      if (r._id === 'ingreso') summary.ingresos = r.total;
      if (r._id === 'gasto')   summary.gastos   = r.total;
      if (r._id === 'ahorro')  summary.ahorro   = r.total;
    });

    summary.saldoNeto  = summary.ingresos - summary.gastos;
    summary.tasaAhorro = summary.ingresos > 0
      ? Math.round((summary.saldoNeto / summary.ingresos) * 100)
      : 0;

    res.json({ year, month, ...summary });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/reports/categories?year=2026&month=4
 */
const getCategoryBreakdown = async (req, res) => {
  try {
    const year  = Number(req.query.year)  || new Date().getFullYear();
    const month = Number(req.query.month) || new Date().getMonth() + 1;

    const desde = new Date(year, month - 1, 1);
    const hasta = new Date(year, month, 0, 23, 59, 59);

    const resultado = await Transaction.aggregate([
      {
        $match: {
          user:  req.user._id,
          tipo:  'gasto',
          fecha: { $gte: desde, $lte: hasta }
        }
      },
      {
        $group: {
          _id:   '$categoria',
          total: { $sum: '$monto' }
        }
      },
      { $sort: { total: -1 } }
    ]);

    const totalGastos = resultado.reduce((acc, r) => acc + r.total, 0);

    const categorias = resultado.map(r => ({
      categoria:  r._id,
      total:      r.total,
      porcentaje: totalGastos > 0 ? Math.round((r.total / totalGastos) * 100) : 0
    }));

    res.json({ year, month, totalGastos, categorias });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/reports/trend?months=6
 */
const getSavingsTrend = async (req, res) => {
  try {
    const months = Number(req.query.months) || 6;
    const ahora  = new Date();
    const desde  = new Date(ahora.getFullYear(), ahora.getMonth() - months + 1, 1);

    const resultado = await Transaction.aggregate([
      {
        $match: {
          user:  req.user._id,
          fecha: { $gte: desde }
        }
      },
      {
        $group: {
          _id:   { year: { $year: '$fecha' }, month: { $month: '$fecha' }, tipo: '$tipo' },
          total: { $sum: '$monto' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const meses = {};
    resultado.forEach(r => {
      const key = `${r._id.year}-${String(r._id.month).padStart(2, '0')}`;
      if (!meses[key]) meses[key] = { ingresos: 0, gastos: 0 };
      if (r._id.tipo === 'ingreso') meses[key].ingresos = r.total;
      if (r._id.tipo === 'gasto')   meses[key].gastos   = r.total;
    });

    const trend = Object.entries(meses).map(([mes, d]) => ({
      mes,
      ingresos:   d.ingresos,
      gastos:     d.gastos,
      saldoNeto:  d.ingresos - d.gastos,
      tasaAhorro: d.ingresos > 0
        ? Math.round(((d.ingresos - d.gastos) / d.ingresos) * 100)
        : 0
    }));

    res.json({ months, trend });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getMonthlySummary, getCategoryBreakdown, getSavingsTrend };
