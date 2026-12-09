const express = require('express');
const external = require('../controllers/external.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/books/search', authenticate, external.searchBooks);

module.exports = router;