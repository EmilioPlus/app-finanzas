/**
 * routes/reports.js
 */

const express = require('express');
const router  = express.Router();
const { getMonthlySummary, getCategoryBreakdown, getSavingsTrend } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/monthly',    getMonthlySummary);
router.get('/categories', getCategoryBreakdown);
router.get('/trend',      getSavingsTrend);

module.exports = router;
