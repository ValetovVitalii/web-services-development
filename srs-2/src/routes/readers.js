const express = require('express');
const readers = require('../controllers/readers.controller');
const { validateId } = require('../middleware/validate');
const { validateReader } = require('../middleware/validators');
const { authenticate, authorize, selfOrAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, authorize('admin'), readers.getAll);
router.get('/:id', authenticate, validateId, selfOrAdmin, readers.getById);
router.post('/', authenticate, authorize('admin'), validateReader, readers.create);
router.put('/:id', authenticate, validateId, selfOrAdmin, validateReader, readers.update);
router.delete('/:id', authenticate, authorize('admin'), validateId, readers.remove);

module.exports = router;