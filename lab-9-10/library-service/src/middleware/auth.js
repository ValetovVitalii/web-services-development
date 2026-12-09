const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Токен жоқ. Authorization: Bearer <token> жіберіңіз' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, email: payload.email, role: payload.role };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Токен жарамсыз немесе мерзімі өткен' });
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Алдымен аутентификациядан өтіңіз' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Бұл әрекетке құқығыңыз жоқ' });
    }
    next();
  };
}

module.exports = { authenticate, authorize };