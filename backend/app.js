// Aplikasi Express (dipakai oleh server.js di laptop dan oleh Vercel saat hosting)
require('dotenv').config();
const express = require('express');
const path = require('path');

const authRoutes = require('./src/routes/auth');
const smartphoneRoutes = require('./src/routes/smartphones');
const criteriaRoutes = require('./src/routes/criteria');
const scoreRoutes = require('./src/routes/scores');
const sawRoutes = require('./src/routes/saw');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

app.get('/api/cek', (req, res) => {
  res.json({ status: 'Server SPK Smartphone berjalan' });
});

// Rute API
app.use('/api/auth', authRoutes);
app.use('/api/smartphones', smartphoneRoutes);
app.use('/api/criteria', criteriaRoutes);
app.use('/api/scores', scoreRoutes);
app.use('/api/saw', sawRoutes);

module.exports = app;