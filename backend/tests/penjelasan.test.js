/**
 * Uji fitur penjelasan hasil SAW.
 * Jalankan dengan: npm test
 */
const test = require('node:test');
const assert = require('node:assert');
const { hitungSAW } = require('../src/services/saw');
const { buatPenjelasan } = require('../src/services/penjelasan');

const kriteria = [
  { id: 1, kode: 'C1', nama: 'Harga', tipe: 'cost', bobot: 0.3, satuan: 'Rupiah' },
  { id: 2, kode: 'C2', nama: 'RAM', tipe: 'benefit', bobot: 0.2, satuan: 'GB' },
  { id: 3, kode: 'C3', nama: 'Penyimpanan', tipe: 'benefit', bobot: 0.15, satuan: 'GB' },
  { id: 4, kode: 'C4', nama: 'Kamera', tipe: 'benefit', bobot: 0.15, satuan: 'MP' },
  { id: 5, kode: 'C5', nama: 'Baterai', tipe: 'benefit', bobot: 0.2, satuan: 'mAh' },
];
const alternatif = [
  { id: 1, nama: 'HP A', merek: 'Uji' },
  { id: 2, nama: 'HP B', merek: 'Uji' },
  { id: 3, nama: 'HP C', merek: 'Uji' },
];
const dataNilai = { 1: [3000000, 8, 128, 50, 5000], 2: [4500000, 12, 256, 108, 5000], 3: [2000000, 4, 64, 13, 6000] };
const nilai = [];
for (const [id, d] of Object.entries(dataNilai)) d.forEach((v, i) => nilai.push({ smartphone_id: Number(id), criteria_id: i + 1, nilai: v }));

const hasil = hitungSAW(alternatif, kriteria, nilai);
const p = buatPenjelasan(hasil);

test('Setiap alternatif mendapat penjelasan', () => {
  assert.deepStrictEqual(Object.keys(p).sort(), ['1', '2', '3']);
});

test('Jumlah kontribusi sama dengan nilai preferensi (tidak mengubah hasil SAW)', () => {
  for (const alt of hasil.ranking) {
    const total = p[alt.id].kontribusi.reduce((s, c) => s + c.terbobot, 0);
    assert.ok(Math.abs(total - alt.preferensi) < 1e-9);
    const persen = p[alt.id].kontribusi.reduce((s, c) => s + c.persen, 0);
    assert.ok(Math.abs(persen - 100) < 1e-6);
  }
});

test('Kekuatan = kriteria dengan nilai terbaik', () => {
  assert.deepStrictEqual(p[2].kekuatan, ['RAM', 'Penyimpanan', 'Kamera']); // HP B
  assert.deepStrictEqual(p[3].kekuatan, ['Harga', 'Baterai']); // HP C
});

test('Kelemahan = kriteria dengan normalisasi rendah, dari yang terendah', () => {
  assert.deepStrictEqual(p[3].kelemahan, ['Kamera', 'Penyimpanan']); // 13/108, 64/256
});

test('Peringkat 1 dibandingkan dengan peringkat 2', () => {
  assert.strictEqual(p[2].pembanding.nama, 'HP A');
  assert.match(p[2].kalimat, /Unggul 0,1556 dari HP A/);
});

test('Peringkat lain dibandingkan dengan peringkat di atasnya', () => {
  assert.strictEqual(p[1].pembanding.nama, 'HP B');
  assert.match(p[1].kalimat, /Tertinggal 0,1556 dari HP B/);
});