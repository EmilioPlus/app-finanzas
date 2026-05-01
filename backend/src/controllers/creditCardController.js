const CreditCard = require('../models/CreditCard');

// Generic CRUD implementations
exports.getAll = async (req, res) => {
  try {
    const cards = await CreditCard.find({ user: req.user._id });
    res.json(cards);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const data = req.body;
    data.user = req.user._id;
    const card = await CreditCard.create(data);
    res.status(201).json(card);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const updated = await CreditCard.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'No encontrada' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const removed = await CreditCard.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!removed) return res.status(404).json({ message: 'No encontrada' });
    res.json({ message: 'Tarjeta eliminada con éxito' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
