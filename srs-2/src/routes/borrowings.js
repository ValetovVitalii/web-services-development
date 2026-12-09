const express = require('express');
const borrowings = require('../controllers/borrowings.controller');
const { validateId } = require('../middleware/validate');
const { validateBorrowing } = require('../middleware/validators');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// User үшін reader_id әрдайым токеннен алынады (body-дегі мән елеусіз)
function ownReaderForUser(req, res, next) {
  const b = req.body;
  if (req.user.role === 'user' && b && typeof b === 'object' && !Array.isArray(b)) {
    b.reader_id = req.user.reader_id;
  }
  next();
}

router.get('/', authenticate, borrowings.getAll);
router.get('/:id', authenticate, validateId, borrowings.getById);
router.post('/', authenticate, ownReaderForUser, validateBorrowing, borrowings.create);
router.put('/:id/return', authenticate, validateId, borrowings.giveBack);

module.exports = router;