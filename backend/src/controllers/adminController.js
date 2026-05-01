/**
 * controllers/adminController.js
 * Panel de administración — solo accesible con role: 'admin'
 */

const User        = require('../models/User');
const Transaction = require('../models/Transaction');
const Goal        = require('../models/Goal');
const Debt        = require('../models/Debt');
const Category    = require('../models/Category');

// ── USUARIOS ───────────────────────────────────────────────────

/**
 * GET /api/admin/users
 * Lista todos los usuarios con estadísticas básicas
 */
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}, '-password').sort({ createdAt: -1 });

    const withStats = await Promise.all(users.map(async u => {
      const txCount = await Transaction.countDocuments({ user: u._id });
      return {
        _id:       u._id,
        nombre:    u.nombre,
        apellido:  u.apellido,
        email:     u.email,
        role:      u.role,
        plan:      u.plan,
        activo:    u.activo,
        createdAt: u.createdAt,
        txCount
      };
    }));

    res.json(withStats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PATCH /api/admin/users/:id/toggle
 * Activa o desactiva la cuenta de un usuario (no puede desactivarse a sí mismo)
 */
const toggleUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'No puedes desactivar tu propia cuenta' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    if (user.role === 'admin') return res.status(400).json({ message: 'No puedes desactivar otro admin' });

    user.activo = !user.activo;
    await user.save();

    res.json({ _id: user._id, activo: user.activo, message: `Usuario ${user.activo ? 'activado' : 'desactivado'}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * DELETE /api/admin/users/:id
 * Elimina usuario y TODOS sus datos
 */
const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'No puedes eliminar tu propia cuenta' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    if (user.role === 'admin') return res.status(400).json({ message: 'No puedes eliminar otro admin' });

    // Limpiar todos sus datos
    await Promise.all([
      Transaction.deleteMany({ user: user._id }),
      Goal.deleteMany({ user: user._id }),
      Debt.deleteMany({ user: user._id }),
      User.findByIdAndDelete(user._id)
    ]);

    res.json({ message: `Usuario ${user.email} y todos sus datos eliminados correctamente` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * PATCH /api/admin/users/:id/role
 * Cambia el rol de un usuario
 */
const updateRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['admin', 'user'].includes(role)) {
      return res.status(400).json({ message: 'Rol inválido. Usa admin o user' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, select: '-password' });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    res.json({ _id: user._id, email: user.email, role: user.role });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── CATEGORÍAS ─────────────────────────────────────────────────

// Categorías del sistema (siempre disponibles)
const SYSTEM_CATEGORIES = [
  { nombre: 'alimentacion',  icono: '🛒', color: '#F7C948', sistema: true },
  { nombre: 'transporte',    icono: '🚗', color: '#6495ED', sistema: true },
  { nombre: 'vivienda',      icono: '🏠', color: '#E05C5C', sistema: true },
  { nombre: 'salud',         icono: '❤️', color: '#00D09C', sistema: true },
  { nombre: 'ocio',          icono: '🎬', color: '#A78BFA', sistema: true },
  { nombre: 'suscripciones', icono: '📱', color: '#7A8BA8', sistema: true },
  { nombre: 'educacion',     icono: '📚', color: '#F7C948', sistema: true },
  { nombre: 'ingresos',      icono: '💰', color: '#00D09C', sistema: true },
  { nombre: 'ahorro',        icono: '🏦', color: '#00D09C', sistema: true },
  { nombre: 'otro',          icono: '📦', color: '#7A8BA8', sistema: true }
];

/**
 * GET /api/admin/categories
 * Devuelve categorías del sistema + personalizadas globales
 */
const getCategories = async (req, res) => {
  try {
    const custom = await Category.find({}).populate('creadaPor', 'nombre email').sort({ createdAt: -1 });
    res.json({ system: SYSTEM_CATEGORIES, custom });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/categories/public
 * Devuelve categorías del sistema + personalizadas globales (para todos los usuarios)
 */
const getPublicCategories = async (req, res) => {
  try {
    const custom = await Category.find({ global: true }, 'nombre icono color');
    res.json({ system: SYSTEM_CATEGORIES, custom });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/admin/categories
 * Crea una categoría personalizada
 */
const createCategory = async (req, res) => {
  try {
    const { nombre, icono, color, global: isGlobal } = req.body;
    if (!nombre) return res.status(400).json({ message: 'El nombre es requerido' });

    const cat = await Category.create({
      nombre:    nombre.toLowerCase().trim(),
      icono:     icono  || '🏷️',
      color:     color  || '#7A8BA8',
      global:    isGlobal !== false,
      creadaPor: req.user._id
    });

    res.status(201).json(cat);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Esa categoría ya existe' });
    res.status(500).json({ message: err.message });
  }
};

/**
 * DELETE /api/admin/categories/:id
 */
const deleteCategory = async (req, res) => {
  try {
    const cat = await Category.findByIdAndDelete(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Categoría no encontrada' });
    res.json({ message: 'Categoría eliminada' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getUsers, toggleUser, deleteUser, updateRole,
  getCategories, getPublicCategories, createCategory, deleteCategory
};
