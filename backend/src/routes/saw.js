const express = require('express');
const { supabase } = require('../config/supabase');
const cekLogin = require('../middleware/auth');
const { hitungSAW } = require('../services/saw');
const { buatPenjelasan } = require('../services/penjelasan');

const router = express.Router();
router.use(cekLogin);

// GET /api/saw -> hitung SAW dari data terbaru di database
router.get('/', async (req, res) => {
  const [hp, krit, nilai] = await Promise.all([
    supabase.from('smartphones').select('*').order('id'),
    supabase.from('criteria').select('*').order('kode'),
    supabase.from('scores').select('*'),
  ]);

  const gagal = hp.error || krit.error || nilai.error;
  if (gagal) return res.status(500).json({ pesan: gagal.message });

  try {
    const hasil = hitungSAW(hp.data, krit.data, nilai.data);
    hasil.penjelasan = buatPenjelasan(hasil); // fitur tambahan: "Kenapa peringkat segini?"
    res.json(hasil);
  } catch (err) {
    // contoh: total bobot bukan 1, atau belum ada penilaian
    res.status(400).json({ pesan: err.message });
  }
});

module.exports = router;