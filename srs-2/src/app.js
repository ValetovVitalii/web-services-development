require('dotenv').config();

const express = require('express');
const path = require('path');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { seedDatabase, seedAdmin } = require('./db/seed');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./docs/openapi');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'library-service' });
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));

app.use('/api/books', require('./routes/books'));
app.use('/api/authors', require('./routes/authors'));
app.use('/api/readers', require('./routes/readers'));
app.use('/api/borrowings', require('./routes/borrowings'));
app.use('/api/users', require('./routes/users'));
app.use('/api/external', require('./routes/external'));
app.use('/api/admin', require('./routes/admin'));
app.use('/auth', require('./routes/auth'));
app.use('/', require('./routes/views'));

app.use(notFound);
app.use(errorHandler);

seedDatabase();
seedAdmin();

app.listen(PORT, () => {
  console.log(`Сервер іске қосылды: http://localhost:${PORT}`);
});

