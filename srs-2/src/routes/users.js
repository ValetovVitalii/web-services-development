const express = require('express');
const users = require('../controllers/users.controller');
const { validateId } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, authorize('admin'), users.getAll);
router.patch('/:id/role', authenticate, authorize('admin'), validateId, users.setRole);

module.exports = router;