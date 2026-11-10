const express = require('express');
const { supabase } = require('../config/supabase');
const cekLogin = require('../middleware/auth');

const router = express.Router();
router.use(cekLogin); // semua rute di bawah wajib login

// GET /api/smartphones -> tampilkan semua
router.get('/', async (req, res) => {
  const { data, error } = await supabase.from('smartphones').select('*').order('id');
  if (error) return res.status(500).json({ pesan: error.message });
  res.json(data);
});

// POST /api/smartphones -> tambah
router.post('/', async (req, res) => {
  const nama = (req.body.nama || '').trim();
  const merek = (req.body.merek || '').trim();
  if (!nama || !merek) return res.status(400).json({ pesan: 'Nama dan merek wajib diisi.' });

  const { data, error } = await supabase
    .from('smartphones').insert({ nama, merek }).select().single();
  if (error) return res.status(500).json({ pesan: error.message });
  res.status(201).json(data);
});

// PUT /api/smartphones/:id -> edit
router.put('/:id', async (req, res) => {
  const nama = (req.body.nama || '').trim();
  const merek = (req.body.merek || '').trim();
  if (!nama || !merek) return res.status(400).json({ pesan: 'Nama dan merek wajib diisi.' });

  const { data, error } = await supabase
    .from('smartphones').update({ nama, merek }).eq('id', req.params.id).select().single();
  if (error) return res.status(404).json({ pesan: 'Smartphone tidak ditemukan.' });
  res.json(data);
});

// DELETE /api/smartphones/:id -> hapus (nilai penilaiannya ikut terhapus)
router.delete('/:id', async (req, res) => {
  const { error } = await supabase.from('smartphones').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ pesan: error.message });
  res.json({ pesan: 'Smartphone berhasil dihapus.' });
});

module.exports = router;