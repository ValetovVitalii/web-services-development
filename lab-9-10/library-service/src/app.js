require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const { notFound, errorHandler } = require('./middleware/errorHandler');

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// JSON және форма деректерін оқу
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));

// Тексеру үшін қарапайым endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'library-service' });
});

// API маршруттары
app.use('/api', require('./routes/auth'));
app.use('/api/books', require('./routes/books'));
app.use('/api/authors', require('./routes/authors'));
app.use('/api/readers', require('./routes/readers'));
app.use('/api/borrowings', require('./routes/borrowings'));

// Беттер (EJS)
app.use('/', require('./routes/views'));

// Қателерді өңдеу: әрқашан ең соңында
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Сервер іске қосылды: http://localhost:${PORT}`);
});