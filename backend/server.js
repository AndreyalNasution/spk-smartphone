require('dotenv').config();
const express = require('express');
const path = require('path');
const { supabase } = require('./src/config/supabase');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

app.get('/api/cek', (req, res) => {
  res.json({ status: 'Server SPK Smartphone berjalan' });
});

// Tes koneksi ke Supabase
app.get('/api/cek-supabase', async (req, res) => {
  const { data, error } = await supabase.auth.admin.listUsers();
  if (error) return res.status(500).json({ terhubung: false, pesan: error.message });
  res.json({ terhubung: true, jumlahUser: data.users.length });
});

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});