/**
 * index.js — Entry point del servidor FinFlow
 * Node.js + Express + MongoDB
 */

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');
const helmet  = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');

const connectDB = require('./config/db');

// Rutas
const authRoutes        = require('./routes/auth');
const transactionRoutes = require('./routes/transactions');
const goalRoutes        = require('./routes/goals');
const debtRoutes        = require('./routes/debts');
const reportRoutes      = require('./routes/reports');
const adminRoutes       = require('./routes/admin');
const budgetPlanRoutes  = require('./routes/budgetPlan');
const creditCardRoutes  = require('./routes/creditCards');
const recurringRoutes   = require('./routes/recurring');
const emergencyFundRoutes = require('./routes/emergencyFund');

// ── Inicializar ──────────────────────────────────────────────
connectDB();
const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middlewares globales de Seguridad (OWASP) e Inicialización ──
app.use(helmet()); // A05: Cabeceras HTTP Seguras frente a XSS/Clickjacking
app.use(mongoSanitize()); // A03: Prevenir inyecciones NoSQL destruyendo "$gt", etc.

// A04: Limitar peticiones excesivas (Anti-Fuerza Bruta / DDoS simple)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  limit: 1000,              // límite general de 1000 requests (alto para UX fluida, bajo p/Bots)
  message: { message: 'Demasiadas peticiones, intenta de nuevo más tarde.' }
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  limit: 20,                // Logins sólo soportan 20 fallos/intentos por IP
  message: { message: 'Exceso de intentos de sesión, cuenta temporalmente bloqueada.' }
});

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5500',
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));
app.use('/api/', apiLimiter);
app.use('/api/auth/', authLimiter);

// ── Rutas ────────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/goals',        goalRoutes);
app.use('/api/debts',        debtRoutes);
app.use('/api/reports',      reportRoutes);
app.use('/api/admin',        adminRoutes);
app.use('/api/budget-plan',  budgetPlanRoutes);
app.use('/api/credit-cards', creditCardRoutes);
app.use('/api/recurring',    recurringRoutes);
app.use('/api/emergency-fund', emergencyFundRoutes);

// ── Health check ─────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() });
});

// ── Manejo de rutas no encontradas ───────────────────────────
app.use((_req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// ── Manejo de errores globales ────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Error no controlado:', err.stack);
  res.status(500).json({ message: 'Error interno del servidor' });
});

// ── Arrancar ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Kaptya API corriendo en http://localhost:${PORT}`);
});
