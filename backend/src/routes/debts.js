/**
 * routes/debts.js
 */

const express = require('express');
const router  = express.Router();
const { getAll, create, update, remove, abonar } = require('../controllers/debtController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/',       getAll);
router.post('/',      create);
router.put('/:id',    update);
router.post('/:id/abonar', abonar);
router.delete('/:id', remove);

module.exports = router;
