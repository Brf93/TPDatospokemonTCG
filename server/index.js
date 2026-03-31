const express = require('express');
const path = require('path');
const connectDB = require('./config/db');
const cardsRouter = require('./routes/cards');
const usersRouter = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/cards', cardsRouter);
app.use('/api/users', usersRouter);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
