/**
 * routes/recurring.js
 */
const express = require('express');
const router  = express.Router();
const { getAll, create, toggle, remove } = require('../controllers/recurringController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/',        getAll);
router.post('/',       create);
router.patch('/:id',   toggle);
router.delete('/:id',  remove);

module.exports = router;
