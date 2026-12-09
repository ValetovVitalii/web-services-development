const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function register(req, res) {
  // Назар аударыңыз: req.body.role мүлде оқылмайды
  const { name, email, password } = req.body || {};
  const details = [];

  if (!name || !String(name).trim()) {
    details.push({ field: 'name', message: 'Аты-жөні міндетті' });
  }
  if (!email || !EMAIL_RE.test(String(email).trim())) {
    details.push({ field: 'email', message: 'Email бос немесе форматы қате' });
  }
  if (!password || String(password).length < 6) {
    details.push({ field: 'password', message: 'Пароль кемінде 6 таңбадан тұруы керек' });
  }
  if (details.length > 0) {
    return res.status(400).json({ error: 'Валидация қатесі', details });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (exists) {
    return res.status(409).json({ error: 'Бұл email бұрын тіркелген' });
  }

  const hash = bcrypt.hashSync(String(password), 10);
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(String(name).trim(), cleanEmail, hash, 'customer');

  res.status(201).json({
    message: 'Тіркелу сәтті аяқталды',
    user: {
      id: result.lastInsertRowid,
      name: String(name).trim(),
      email: cleanEmail,
      role: 'customer',
    },
  });
}

function login(req, res) {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({
      error: 'Email және пароль міндетті',
      details: [
        ...(!email ? [{ field: 'email', message: 'Email міндетті' }] : []),
        ...(!password ? [{ field: 'password', message: 'Пароль міндетті' }] : []),
      ],
    });
  }

  const user = db
    .prepare('SELECT id, name, email, password_hash, role FROM users WHERE email = ?')
    .get(String(email).trim().toLowerCase());

  // Қате email мен қате пароль үшін жауап бірдей: қай өріс қате екенін ашпаймыз
  if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
    return res.status(401).json({ error: 'Email немесе пароль қате' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );

  res.status(200).json({
    message: 'Кіру сәтті аяқталды',
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}

module.exports = { register, login };