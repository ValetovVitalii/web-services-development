const db = require('../db/database');

const USER_FIELDS = 'id, name, email, role, reader_id, created_at';

function getAll(req, res) {
  res.status(200).json(db.prepare(`SELECT ${USER_FIELDS} FROM users ORDER BY id`).all());
}

function setRole(req, res) {
  const id = Number(req.params.id);
  const { role } = req.body || {};

  if (!['admin', 'user'].includes(role)) {
    return res.status(400).json({
      error: 'Валидация қатесі',
      details: [{ field: 'role', message: 'role тек admin немесе user болуы керек' }]
    });
  }

  if (!db.prepare('SELECT 1 FROM users WHERE id = ?').get(id)) {
    return res.status(404).json({ error: 'Пайдаланушы табылмады' });
  }

  if (id === req.user.id) {
    return res.status(400).json({ error: 'Өз рөліңізді өзгертуге болмайды' });
  }

  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
  res.status(200).json(db.prepare(`SELECT ${USER_FIELDS} FROM users WHERE id = ?`).get(id));
}

module.exports = { getAll, setRole };