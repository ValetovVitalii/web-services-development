const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// 500 қатесін тексеруге арналған маршрут: әдейі қате тастайды
router.get('/test-error', authenticate, authorize('admin'), (req, res) => {
  throw new Error('Әдейі жасалған тест қатесі');
});

module.exports = router;