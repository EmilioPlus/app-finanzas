/**
 * routes/admin.js
 * Todas las rutas protegidas con JWT + requireAdmin
 */

const express = require('express');
const router  = express.Router();
const { protect, requireAdmin } = require('../middleware/auth');
const {
  getUsers, toggleUser, deleteUser, updateRole,
  getCategories, getPublicCategories, createCategory, deleteCategory
} = require('../controllers/adminController');

// Ruta pública (solo JWT, no requiere admin) — para modal de transacción
router.get('/categories/public', protect, getPublicCategories);

// Todas las siguientes requieren admin
router.use(protect, requireAdmin);

// Usuarios
router.get('/users',                  getUsers);
router.patch('/users/:id/toggle',     toggleUser);
router.delete('/users/:id',           deleteUser);
router.patch('/users/:id/role',       updateRole);

// Categorías
router.get('/categories',             getCategories);
router.post('/categories',            createCategory);
router.delete('/categories/:id',      deleteCategory);

module.exports = router;
