require('dotenv').config();
const express = require('express');
const path = require('path');

const authRoutes = require('./src/routes/auth');
const smartphoneRoutes = require('./src/routes/smartphones');
const criteriaRoutes = require('./src/routes/criteria');


const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

app.get('/api/cek', (req, res) => {
  res.json({ status: 'Server SPK Smartphone berjalan' });
});

// Rute API
app.use('/api/auth', authRoutes);
app.use('/api/smartphones', smartphoneRoutes);
app.use('/api/criteria', criteriaRoutes);

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});