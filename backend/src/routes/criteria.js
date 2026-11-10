const express = require('express');
const { supabase } = require('../config/supabase');
const cekLogin = require('../middleware/auth');

const router = express.Router();
router.use(cekLogin);

// Cek isi form kriteria, kembalikan pesan error atau data yang sudah rapi
function validasi(body) {
  const kode = (body.kode || '').trim().toUpperCase();
  const nama = (body.nama || '').trim();
  const tipe = body.tipe;
  const bobot = Number(body.bobot);
  const satuan = (body.satuan || '').trim();

  if (!kode || !nama) return { error: 'Kode dan nama kriteria wajib diisi.' };
  if (!['benefit', 'cost'].includes(tipe)) return { error: 'Tipe harus benefit atau cost.' };
  if (isNaN(bobot) || bobot < 0 || bobot > 1) return { error: 'Bobot harus angka 0 sampai 1.' };

  return { data: { kode, nama, tipe, bobot, satuan } };
}

// GET /api/criteria -> semua kriteria + total bobot
router.get('/', async (req, res) => {
  const { data, error } = await supabase.from('criteria').select('*').order('kode');
  if (error) return res.status(500).json({ pesan: error.message });

  const totalBobot = data.reduce((jumlah, k) => jumlah + Number(k.bobot), 0);
  res.json({ kriteria: data, totalBobot, bobotValid: Math.abs(totalBobot - 1) < 0.0001 });
});

// POST /api/criteria -> tambah kriteria
router.post('/', async (req, res) => {
  const { data: isi, error: salah } = validasi(req.body);
  if (salah) return res.status(400).json({ pesan: salah });

  const { data, error } = await supabase.from('criteria').insert(isi).select().single();
  if (error) {
    const pesan = error.code === '23505' ? `Kode ${isi.kode} sudah dipakai.` : error.message;
    return res.status(400).json({ pesan });
  }
  res.status(201).json(data);
});

// PUT /api/criteria/bobot -> ubah semua bobot sekaligus (total wajib 1)
// body: [{ id: 1, bobot: 0.3 }, { id: 2, bobot: 0.2 }, ...]
router.put('/bobot', async (req, res) => {
  const daftar = req.body;
  if (!Array.isArray(daftar) || daftar.length === 0) {
    return res.status(400).json({ pesan: 'Data bobot tidak valid.' });
  }

  const total = daftar.reduce((jumlah, b) => jumlah + Number(b.bobot), 0);
  if (daftar.some((b) => isNaN(Number(b.bobot)) || b.bobot < 0 || b.bobot > 1)) {
    return res.status(400).json({ pesan: 'Setiap bobot harus angka 0 sampai 1.' });
  }
  if (Math.abs(total - 1) >= 0.0001) {
    return res.status(400).json({ pesan: `Total bobot harus 1 (100%). Total sekarang: ${total.toFixed(4)}` });
  }

  for (const b of daftar) {
    const { error } = await supabase.from('criteria').update({ bobot: Number(b.bobot) }).eq('id', b.id);
    if (error) return res.status(500).json({ pesan: error.message });
  }
  res.json({ pesan: 'Bobot berhasil diperbarui.' });
});

// PUT /api/criteria/:id -> edit satu kriteria
router.put('/:id', async (req, res) => {
  const { data: isi, error: salah } = validasi(req.body);
  if (salah) return res.status(400).json({ pesan: salah });

  const { data, error } = await supabase
    .from('criteria').update(isi).eq('id', req.params.id).select().single();
  if (error) {
    const pesan = error.code === '23505' ? `Kode ${isi.kode} sudah dipakai.` : 'Kriteria tidak ditemukan.';
    return res.status(400).json({ pesan });
  }
  res.json(data);
});

// DELETE /api/criteria/:id -> hapus kriteria (nilainya ikut terhapus)
router.delete('/:id', async (req, res) => {
  const { error } = await supabase.from('criteria').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ pesan: error.message });
  res.json({ pesan: 'Kriteria berhasil dihapus.' });
});

module.exports = router;