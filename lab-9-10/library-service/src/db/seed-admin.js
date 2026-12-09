require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./database');

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!email || !password) {
  console.error('.env файлында ADMIN_EMAIL және ADMIN_PASSWORD жоқ.');
  process.exit(1);
}

const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
if (existing) {
  console.log('Admin бұрыннан бар:', email);
  process.exit(0);
}

const hash = bcrypt.hashSync(password, 10);
db.prepare(
  'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
).run('Administrator', email, hash, 'admin');

console.log('Admin жасалды:', email);