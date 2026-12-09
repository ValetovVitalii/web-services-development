const express = require('express');
const authors = require('../controllers/authors.controller');
const { validateId } = require('../middleware/validate');
const { validateAuthor } = require('../middleware/validators');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Барлығына ашық
router.get('/', authors.getAll);
router.get('/:id', validateId, authors.getById);

// Тек admin
router.post('/', authenticate, authorize('admin'), validateAuthor, authors.create);
router.put('/:id', authenticate, authorize('admin'), validateId, validateAuthor, authors.update);
router.delete('/:id', authenticate, authorize('admin'), validateId, authors.remove);

module.exports = router;