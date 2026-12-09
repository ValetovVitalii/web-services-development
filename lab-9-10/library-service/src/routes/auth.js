const express = require('express');
const { register, login } = require('../controllers/auth');
const { authenticate } = require('../middleware/auth');
const db = require('../db/database');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

router.get('/profile', authenticate, (req, res) => {
  const user = db
    .prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?')
    .get(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'Пайдаланушы табылмады' });
  }
  res.status(200).json({ user });
});

module.exports = router;