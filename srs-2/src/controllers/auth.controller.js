const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const { registerReader } = require('./readers.controller');

// Оқырман + билет + аккаунт: бәрі бір транзакцияда
const registerUser = db.transaction(({ name, email, password_hash }) => {
  const readerId = registerReader({ full_name: name, email });
  return db.prepare(
    'INSERT INTO users (name, email, password_hash, role, reader_id) VALUES (?, ?, ?, ?, ?)'
  ).run(name, email, password_hash, 'user', readerId).lastInsertRowid;
});

function register(req, res) {
  const { name, email, password } = req.body;

  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
    return res.status(409).json({ error: 'Бұл email бұрыннан тіркелген', field: 'email' });
  }

  const password_hash = bcrypt.hashSync(password, 10);
  const id = registerUser({ name, email, password_hash });

  const user = db.prepare(
    'SELECT id, name, email, role, reader_id, created_at FROM users WHERE id = ?'
  ).get(id);
  res.status(201).json(user);
}

function login(req, res) {
  const { email, password } = req.body;

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const valid = user && bcrypt.compareSync(password, user.password_hash);

  if (!valid) {
    return res.status(401).json({ error: 'Email немесе құпия сөз қате' });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role, reader_id: user.reader_id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );

  res.status(200).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, reader_id: user.reader_id }
  });
}

function me(req, res) {
  res.status(200).json(req.user);
}

module.exports = { register, login, me };