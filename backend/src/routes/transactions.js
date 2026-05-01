/**
 * routes/transactions.js
 */

const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const upload  = multer({ storage: multer.memoryStorage() });
const { getAll, create, update, remove, parseCsv, bulkCreate, bulkUpdate } = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

router.use(protect); // todas las rutas requieren auth

router.get('/',    getAll);
router.post('/',   create);
router.post('/parse', upload.single('csvFile'), parseCsv);
router.post('/bulk', bulkCreate);
router.put('/bulk-update', bulkUpdate);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
