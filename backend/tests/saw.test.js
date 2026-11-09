/**
 * Uji akurasi modul SAW terhadap perhitungan manual.
 * Jalankan dengan: npm test
 */
const test = require('node:test');
const assert = require('node:assert');
const { hitungSAW } = require('../src/services/saw');
 
// Data uji kecil (simulasi) yang sudah dihitung manual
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
 
const dataNilai = {
  1: [3000000, 8, 128, 50, 5000],
  2: [4500000, 12, 256, 108, 5000],
  3: [2000000, 4, 64, 13, 6000],
};
 
const nilai = [];
for (const [altId, daftar] of Object.entries(dataNilai)) {
  daftar.forEach((v, i) =>
    nilai.push({ smartphone_id: Number(altId), criteria_id: i + 1, nilai: v })
  );
}
 
const dekat = (aktual, harapan) =>
  assert.ok(Math.abs(aktual - harapan) < 1e-6, `${aktual} ≠ ${harapan}`);
 
test('Normalisasi cost: Min / Xij', () => {
  const hasil = hitungSAW(alternatif, kriteria, nilai);
  const [a, b, c] = hasil.detail;
  dekat(a.normalisasi[1], 2000000 / 3000000); // 0.666667
  dekat(b.normalisasi[1], 2000000 / 4500000); // 0.444444
  dekat(c.normalisasi[1], 1);
});
 
test('Normalisasi benefit: Xij / Max', () => {
  const hasil = hitungSAW(alternatif, kriteria, nilai);
  const [a, , c] = hasil.detail;
  dekat(a.normalisasi[2], 8 / 12);
  dekat(a.normalisasi[4], 50 / 108);
  dekat(c.normalisasi[5], 1);
});
 
test('Nilai preferensi Vi sesuai perhitungan manual', () => {
  const hasil = hitungSAW(alternatif, kriteria, nilai);
  const [a, b, c] = hasil.detail;
  dekat(a.preferensi, 0.6444444444); // HP A
  dekat(b.preferensi, 0.8); // HP B
  dekat(c.preferensi, 0.6222222222); // HP C
});
 
test('Ranking urut dari nilai tertinggi', () => {
  const hasil = hitungSAW(alternatif, kriteria, nilai);
  assert.deepStrictEqual(
    hasil.ranking.map((r) => [r.nama, r.peringkat]),
    [['HP B', 1], ['HP A', 2], ['HP C', 3]]
  );
});
 
test('Mengubah bobot mengubah hasil', () => {
  const bobotBaru = kriteria.map((k) => ({
    ...k,
    bobot: k.kode === 'C1' ? 0.6 : 0.1, // harga jadi sangat penting
  }));
  const hasil = hitungSAW(alternatif, bobotBaru, nilai);
  assert.strictEqual(hasil.ranking[0].nama, 'HP C'); // HP termurah naik ke #1
});
 
test('Total bobot bukan 1 ditolak', () => {
  const salah = kriteria.map((k) => ({ ...k, bobot: 0.3 }));
  assert.throws(() => hitungSAW(alternatif, salah, nilai), /Total bobot/);
});
 
test('Smartphone dengan nilai belum lengkap tidak ikut dihitung', () => {
  const tambahan = [...alternatif, { id: 4, nama: 'HP D', merek: 'Uji' }];
  const nilaiD = [...nilai, { smartphone_id: 4, criteria_id: 1, nilai: 1000000 }];
  const hasil = hitungSAW(tambahan, kriteria, nilaiD);
  assert.strictEqual(hasil.ranking.length, 3);
  assert.strictEqual(hasil.tidakLengkap[0].nama, 'HP D');
});
 
test('Nilai sama mendapat peringkat sama', () => {
  const kembar = [...alternatif, { id: 4, nama: 'HP B2', merek: 'Uji' }];
  const nilaiKembar = [
    ...nilai,
    ...dataNilai[2].map((v, i) => ({ smartphone_id: 4, criteria_id: i + 1, nilai: v })),
  ];
  const hasil = hitungSAW(kembar, kriteria, nilaiKembar);
  assert.deepStrictEqual(
    hasil.ranking.map((r) => r.peringkat),
    [1, 1, 3, 4]
  );
});