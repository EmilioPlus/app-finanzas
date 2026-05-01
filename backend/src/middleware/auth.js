/**
 * middleware/auth.js — Verificación de JWT + control de roles
 */

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

/** Verifica JWT y carga req.user */
const protect = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No autorizado — token requerido' });
  }

  const token = header.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user      = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ message: 'Usuario no encontrado' });
    }

    if (!req.user.activo) {
      return res.status(403).json({ message: 'Cuenta desactivada. Contacta al administrador.' });
    }

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
};

/** Solo permite acceso a usuarios con role === 'admin' */
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Acceso restringido — solo administradores' });
  }
  next();
};

module.exports = { protect, requireAdmin };
