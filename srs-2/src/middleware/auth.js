const jwt = require('jsonwebtoken');
const db = require('../db/database');

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Токен жоқ. Authorization: Bearer <token> тақырыбын жіберіңіз' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    const message = err.name === 'TokenExpiredError' ? 'Токеннің мерзімі өтті' : 'Токен жарамсыз';
    return res.status(401).json({ error: message });
  }

  const user = db.prepare(
    'SELECT id, name, email, role, reader_id FROM users WHERE id = ?'
  ).get(payload.id);

  if (!user) {
    return res.status(401).json({ error: 'Пайдаланушы табылмады' });
  }

  req.user = user;
  next();
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Бұл әрекетке рұқсатыңыз жоқ' });
    }
    next();
  };
}

// Admin немесе :id өзінің оқырман жазбасы болса ғана рұқсат
function selfOrAdmin(req, res, next) {
  if (req.user.role === 'admin' || req.user.reader_id === Number(req.params.id)) {
    return next();
  }
  res.status(403).json({ error: 'Бұл әрекетке рұқсатыңыз жоқ' });
}

module.exports = { authenticate, authorize, selfOrAdmin };