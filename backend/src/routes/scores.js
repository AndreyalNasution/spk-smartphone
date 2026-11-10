const express = require('express');
const { supabase } = require('../config/supabase');
const cekLogin = require('../middleware/auth');

const router = express.Router();
router.use(cekLogin);

// GET /api/scores -> semua nilai penilaian
router.get('/', async (req, res) => {
  const { data, error } = await supabase.from('scores').select('*');
  if (error) return res.status(500).json({ pesan: error.message });
  res.json(data);
});

// PUT /api/scores/:smartphoneId -> simpan semua nilai untuk satu smartphone
// body: [{ criteria_id: 1, nilai: 3000000 }, { criteria_id: 2, nilai: 8 }, ...]
router.put('/:smartphoneId', async (req, res) => {
  const smartphoneId = Number(req.params.smartphoneId);
  const daftar = req.body;

  if (!Array.isArray(daftar) || daftar.length === 0) {
    return res.status(400).json({ pesan: 'Data nilai tidak valid.' });
  }
  if (daftar.some((n) => isNaN(Number(n.nilai)) || Number(n.nilai) <= 0)) {
    return res.status(400).json({ pesan: 'Setiap nilai harus berupa angka lebih dari 0.' });
  }

  const baris = daftar.map((n) => ({
    smartphone_id: smartphoneId,
    criteria_id: Number(n.criteria_id),
    nilai: Number(n.nilai),
  }));

  // upsert = tambah jika belum ada, perbarui jika sudah ada
  const { data, error } = await supabase
    .from('scores')
    .upsert(baris, { onConflict: 'smartphone_id,criteria_id' })
    .select();
  if (error) return res.status(400).json({ pesan: error.message });

  res.json({ pesan: 'Nilai berhasil disimpan.', data });
});

module.exports = router;