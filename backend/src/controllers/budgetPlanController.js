const BudgetPlan = require('../models/BudgetPlan');

exports.getPlan = async (req, res) => {
  try {
    let plan = await BudgetPlan.findOne({ user: req.user._id });
    if (!plan) {
      plan = new BudgetPlan({
        user: req.user._id,
        metaAhorroPorcentaje: 15,
        ingresos: [],
        gastos: []
      });
      await plan.save();
    }
    res.json(plan);
  } catch (error) {
    console.error('Error al obtener budget plan:', error);
    res.status(500).json({ message: 'Error al obtener el plan de presupuesto' });
  }
};

exports.updatePlan = async (req, res) => {
  try {
    const { metaAhorroPorcentaje, ingresos, gastos } = req.body;
    
    let plan = await BudgetPlan.findOne({ user: req.user._id });
    if (!plan) {
      plan = new BudgetPlan({ user: req.user._id });
    }
    
    plan.metaAhorroPorcentaje = metaAhorroPorcentaje ?? plan.metaAhorroPorcentaje;
    plan.ingresos = ingresos || [];
    plan.gastos = gastos || [];
    
    await plan.save();
    res.json({ message: 'Plan actualizado exitosamente', plan });
  } catch (error) {
    console.error('Error al actualizar budget plan:', error);
    res.status(500).json({ message: 'Error al actualizar el plan de presupuesto', error: error.message });
  }
};
