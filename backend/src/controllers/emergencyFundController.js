const EmergencyFund = require('../models/EmergencyFund');
const BudgetPlan = require('../models/BudgetPlan');

// @desc    Obtener el fondo de emergencia y calcular métricas
// @route   GET /api/emergency-fund
// @access  Private
exports.getFund = async (req, res) => {
  try {
    let fund = await EmergencyFund.findOne({ user: req.user._id });
    if (!fund) {
      fund = await EmergencyFund.create({ user: req.user._id, mesesObjetivo: 6, aportes: [] });
    }

    // Calcular gastos básicos mensuales del presupuesto
    const budget = await BudgetPlan.findOne({ user: req.user._id });
    let gastosBasicos = 0;

    if (budget && budget.gastos && budget.gastos.length > 0) {
      let gastosAUsar = budget.gastos.filter(g => g.esFijo);
      if (gastosAUsar.length === 0) {
        gastosAUsar = budget.gastos; // Fallback a todos los gastos si no hay marcados como fijos
      }
      gastosBasicos = gastosAUsar.reduce((sum, g) => {
        let multiplier = 1; // Mensual por defecto
        if (g.periodicidad === 'Diario') multiplier = 30;
        if (g.periodicidad === 'Semanal') multiplier = 4.33;
        if (g.periodicidad === 'Quincenal') multiplier = 2;
        if (g.periodicidad === 'Bimestral') multiplier = 0.5;
        if (g.periodicidad === 'Trimestral') multiplier = 0.33;
        if (g.periodicidad === 'Semestral') multiplier = 0.166;
        if (g.periodicidad === 'Anual') multiplier = 0.083;
        return sum + (g.monto * multiplier);
      }, 0);
    }
    
    // Añadimos el objetivo calculado a la respuesta (no se guarda en la DB, es derivado)
    const objetivoCalculado = gastosBasicos * fund.mesesObjetivo;

    res.status(200).json({
      success: true,
      data: {
        _id: fund._id,
        mesesObjetivo: fund.mesesObjetivo,
        aportes: fund.aportes,
        actual: fund.actual, // usando el virtual
        gastosBasicosMensuales: Math.round(gastosBasicos),
        objetivoCalculado: Math.round(objetivoCalculado)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error al obtener el fondo de emergencia.' });
  }
};

// @desc    Actualizar config del fondo (ej: meses objetivo)
// @route   PUT /api/emergency-fund/config
// @access  Private
exports.updateConfig = async (req, res) => {
  try {
    const { mesesObjetivo } = req.body;
    let fund = await EmergencyFund.findOne({ user: req.user._id });

    if (!fund) {
      fund = await EmergencyFund.create({ user: req.user._id, mesesObjetivo: mesesObjetivo || 6, aportes: [] });
    } else {
      if (mesesObjetivo) fund.mesesObjetivo = mesesObjetivo;
      await fund.save();
    }

    res.status(200).json({ success: true, data: fund });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error al actualizar la configuración.' });
  }
};

// @desc    Añadir aporte al fondo
// @route   POST /api/emergency-fund/aporte
// @access  Private
exports.addDeposit = async (req, res) => {
  try {
    const { monto, descripcion } = req.body;
    let fund = await EmergencyFund.findOne({ user: req.user._id });
    if (!fund) {
      fund = await EmergencyFund.create({ user: req.user._id, mesesObjetivo: 6, aportes: [] });
    }

    fund.aportes.push({ 
      monto: Number(monto), 
      descripcion: descripcion || 'Aporte mensual' 
    });

    await fund.save();
    
    res.status(200).json({ success: true, data: fund });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error al registrar aporte.' });
  }
};
