const express = require('express');
const { supabase } = require('../config/supabase');
const cekLogin = require('../middleware/auth');
const { hitungSAW } = require('../services/saw');
const { buatPenjelasan } = require('../services/penjelasan');
const { terapkanBobot } = require('../services/simulasi');

const router = express.Router();
router.use(cekLogin);

// Ambil data terbaru dari database
async function ambilData() {
  const [hp, krit, nilai] = await Promise.all([
    supabase.from('smartphones').select('*').order('id'),
    supabase.from('criteria').select('*').order('kode'),
    supabase.from('scores').select('*'),
  ]);
  const gagal = hp.error || krit.error || nilai.error;
  if (gagal) throw Object.assign(new Error(gagal.message), { status: 500 });
  return { smartphones: hp.data, kriteria: krit.data, nilai: nilai.data };
}

// GET /api/saw -> hitung SAW dari data terbaru di database
router.get('/', async (req, res) => {
  try {
    const data = await ambilData();
    const hasil = hitungSAW(data.smartphones, data.kriteria, data.nilai);
    hasil.penjelasan = buatPenjelasan(hasil); // fitur tambahan: "Kenapa peringkat segini?"
    res.json(hasil);
  } catch (err) {
    // contoh: total bobot bukan 1, atau belum ada penilaian
    res.status(err.status || 400).json({ pesan: err.message });
  }
});

// POST /api/saw/simulasi -> hitung SAW dengan bobot sementara (TIDAK disimpan)
// body: { bobot: [{ id: 1, bobot: 0.4 }, { id: 2, bobot: 0.15 }, ...] }
router.post('/simulasi', async (req, res) => {
  try {
    const data = await ambilData();
    const kriteriaSimulasi = terapkanBobot(data.kriteria, req.body && req.body.bobot);
    const hasil = hitungSAW(data.smartphones, kriteriaSimulasi, data.nilai);
    res.json({
      totalBobot: hasil.totalBobot,
      ranking: hasil.ranking.map((r) => ({
        id: r.id,
        nama: r.nama,
        merek: r.merek,
        preferensi: r.preferensi,
        peringkat: r.peringkat,
      })),
    });
  } catch (err) {
    res.status(err.status || 400).json({ pesan: err.message });
  }
});

module.exports = router;