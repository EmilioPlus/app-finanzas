const express = require('express');
const router = express.Router();
const { getPlan, updatePlan } = require('../controllers/budgetPlanController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', getPlan);
router.put('/', updatePlan);

module.exports = router;
