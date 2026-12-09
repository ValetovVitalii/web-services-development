const express = require('express');
const books = require('../controllers/books.controller');
const { validateId, validateBook, validateFormat } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', validateFormat, books.getAll);
router.get('/:id', validateId, validateFormat, books.getById);
router.post('/', authenticate, authorize('admin'), validateBook, books.create);
router.put('/:id', authenticate, authorize('admin'), validateId, validateBook, books.update);
router.delete('/:id', authenticate, authorize('admin'), validateId, books.remove);

module.exports = router;