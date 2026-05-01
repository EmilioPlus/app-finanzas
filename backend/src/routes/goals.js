/**
 * routes/goals.js
 */

const express = require('express');
const router  = express.Router();
const { getAll, create, update, remove, addDeposit } = require('../controllers/goalController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/',              getAll);
router.post('/',             create);
router.put('/:id',           update);
router.delete('/:id',        remove);
router.post('/:id/deposit',  addDeposit);

module.exports = router;
