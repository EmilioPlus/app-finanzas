const express = require('express');
const router = express.Router();
const { getFund, updateConfig, addDeposit } = require('../controllers/emergencyFundController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', getFund);
router.put('/config', updateConfig);
router.post('/aporte', addDeposit);

module.exports = router;
