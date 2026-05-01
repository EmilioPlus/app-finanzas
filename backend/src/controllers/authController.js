/**
 * controllers/authController.js
 * Registro, login y perfil del usuario
 */

const jwt  = require('jsonwebtoken');
const User = require('../models/User');
const { processRecurrentes } = require('./recurringController');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });

/**
 * POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    const { nombre, apellido, email, password } = req.body;

    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({ message: 'Todos los campos son requeridos' });
    }

    const existe = await User.findOne({ email });
    if (existe) {
      return res.status(400).json({ message: 'El correo ya está registrado' });
    }

    const user = await User.create({ nombre, apellido, email, password });

    res.status(201).json({
      token: generateToken(user._id),
      user: { id: user._id, nombre: user.nombre, apellido: user.apellido, email: user.email, plan: user.plan, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Correo y contraseña requeridos' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Usuario no registrado' });
    }
    if (!(await user.verificarPassword(password))) {
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

    res.json({
      token: generateToken(user._id),
      user: { id: user._id, nombre: user.nombre, apellido: user.apellido, email: user.email, plan: user.plan, role: user.role }
    });

    // Motor Lazy Scheduler: procesar recurrentes pendientes en background
    processRecurrentes(user._id).catch(e => console.error('Recurr:', e.message));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
  const { _id: id, nombre, apellido, email, plan, createdAt } = req.user;
  res.json({ id, nombre, apellido, email, plan, createdAt });
};

module.exports = { register, login, getMe };
