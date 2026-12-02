/**
 * Uji fitur simulasi bobot.
 * Jalankan dengan: npm test
 */
const test = require('node:test');
const assert = require('node:assert');
const { hitungSAW } = require('../src/services/saw');
const { terapkanBobot } = require('../src/services/simulasi');

const kriteria = [
  { id: 1, kode: 'C1', nama: 'Harga', tipe: 'cost', bobot: 0.3 },
  { id: 2, kode: 'C2', nama: 'RAM', tipe: 'benefit', bobot: 0.2 },
  { id: 3, kode: 'C3', nama: 'Penyimpanan', tipe: 'benefit', bobot: 0.15 },
  { id: 4, kode: 'C4', nama: 'Kamera', tipe: 'benefit', bobot: 0.15 },
  { id: 5, kode: 'C5', nama: 'Baterai', tipe: 'benefit', bobot: 0.2 },
];
const alternatif = [
  { id: 1, nama: 'HP A', merek: 'Uji' },
  { id: 2, nama: 'HP B', merek: 'Uji' },
  { id: 3, nama: 'HP C', merek: 'Uji' },
];
const dataNilai = { 1: [3000000, 8, 128, 50, 5000], 2: [4500000, 12, 256, 108, 5000], 3: [2000000, 4, 64, 13, 6000] };
const nilai = [];
for (const [id, d] of Object.entries(dataNilai)) d.forEach((v, i) => nilai.push({ smartphone_id: Number(id), criteria_id: i + 1, nilai: v }));

const bobotHargaPenting = [
  { id: 1, bobot: 0.6 }, { id: 2, bobot: 0.1 }, { id: 3, bobot: 0.1 }, { id: 4, bobot: 0.1 }, { id: 5, bobot: 0.1 },
];

test('Simulasi tidak mengubah bobot asli', () => {
  terapkanBobot(kriteria, bobotHargaPenting);
  assert.deepStrictEqual(kriteria.map((k) => k.bobot), [0.3, 0.2, 0.15, 0.15, 0.2]);
});

test('Simulasi bobot mengubah ranking sesuai SAW', () => {
  const hasil = hitungSAW(alternatif, terapkanBobot(kriteria, bobotHargaPenting), nilai);
  assert.strictEqual(hasil.ranking[0].nama, 'HP C'); // HP termurah naik ke #1
});

test('Bobot simulasi yang kurang ditolak', () => {
  assert.throws(() => terapkanBobot(kriteria, bobotHargaPenting.slice(0, 4)), /C5 belum diisi/);
});

test('Bobot simulasi di luar 0-1 ditolak', () => {
  const salah = bobotHargaPenting.map((b) => ({ ...b, bobot: b.id === 1 ? 1.5 : b.bobot }));
  assert.throws(() => terapkanBobot(kriteria, salah), /harus angka 0 sampai 1/);
});

test('Total bobot simulasi bukan 1 ditolak oleh SAW', () => {
  const salah = bobotHargaPenting.map((b) => ({ ...b, bobot: 0.3 }));
  assert.throws(() => hitungSAW(alternatif, terapkanBobot(kriteria, salah), nilai), /Total bobot/);
});