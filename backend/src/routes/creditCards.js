const express = require('express');
const router = express.Router();
const cardCtrl = require('../controllers/creditCardController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', cardCtrl.getAll);
router.post('/', cardCtrl.create);
router.put('/:id', cardCtrl.update);
router.delete('/:id', cardCtrl.remove);

module.exports = router;
