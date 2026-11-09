/**
 * Modul perhitungan metode SAW (Simple Additive Weighting)
 *
 * Tahapan:
 * 1. Susun matriks keputusan X (nilai tiap alternatif pada tiap kriteria)
 * 2. Normalisasi matriks:
 *      Benefit : Rij = Xij / Max(Xj)
 *      Cost    : Rij = Min(Xj) / Xij
 * 3. Kalikan dengan bobot   : Wj x Rij
 * 4. Nilai preferensi       : Vi = Σ (Wj x Rij)
 * 5. Urutkan Vi dari terbesar ke terkecil (ranking)
 *
 * Angka TIDAK dibulatkan di sini. Pembulatan hanya dilakukan saat ditampilkan.
 */
 
const TOLERANSI = 1e-9;
 
/**
 * Cek apakah total bobot = 1.
 * Bobot disimpan 4 angka desimal, jadi diberi toleransi kecil.
 */
function cekTotalBobot(kriteria) {
  const total = kriteria.reduce((jumlah, k) => jumlah + Number(k.bobot), 0);
  return { total, valid: Math.abs(total - 1) < 0.0001 };
}
 
/**
 * Langkah 1: susun matriks keputusan.
 * Alternatif yang nilainya belum lengkap tidak ikut dihitung.
 */
function susunMatriks(alternatif, kriteria, nilai) {
  const lengkap = [];
  const tidakLengkap = [];
 
  for (const alt of alternatif) {
    const baris = {};
    let adaYangKosong = false;
 
    for (const k of kriteria) {
      const data = nilai.find(
        (n) => n.smartphone_id === alt.id && n.criteria_id === k.id
      );
      if (!data) {
        adaYangKosong = true;
        break;
      }
      baris[k.id] = Number(data.nilai);
    }
 
    if (adaYangKosong) tidakLengkap.push(alt);
    else lengkap.push({ ...alt, nilai: baris });
  }
 
  return { lengkap, tidakLengkap };
}
 
/**
 * Langkah 2a: cari nilai Max dan Min setiap kriteria.
 */
function cariMaxMin(matriks, kriteria) {
  const hasil = {};
  for (const k of kriteria) {
    const kolom = matriks.map((alt) => alt.nilai[k.id]);
    hasil[k.id] = { max: Math.max(...kolom), min: Math.min(...kolom) };
  }
  return hasil;
}
 
/**
 * Langkah 2b: normalisasi satu nilai sesuai tipe kriteria.
 */
function normalisasiNilai(x, tipe, maxMin) {
  if (tipe === 'benefit') return x / maxMin.max;
  return maxMin.min / x; // cost
}
 
/**
 * Fungsi utama: jalankan seluruh tahapan SAW.
 *
 * @param {Array} alternatif - [{ id, nama, merek }]
 * @param {Array} kriteria   - [{ id, kode, nama, tipe, bobot }]
 * @param {Array} nilai      - [{ smartphone_id, criteria_id, nilai }]
 */
function hitungSAW(alternatif, kriteria, nilai) {
  if (kriteria.length === 0) throw new Error('Data kriteria masih kosong.');
 
  const bobot = cekTotalBobot(kriteria);
  if (!bobot.valid) {
    throw new Error(
      `Total bobot harus 1 (100%). Total saat ini: ${bobot.total.toFixed(4)}`
    );
  }
 
  // 1. Matriks keputusan
  const { lengkap, tidakLengkap } = susunMatriks(alternatif, kriteria, nilai);
  if (lengkap.length === 0) {
    throw new Error('Belum ada smartphone dengan penilaian lengkap.');
  }
 
  // 2. Normalisasi
  const maxMin = cariMaxMin(lengkap, kriteria);
 
  const detail = lengkap.map((alt) => {
    const normalisasi = {};
    const terbobot = {};
    let total = 0;
 
    for (const k of kriteria) {
      const r = normalisasiNilai(alt.nilai[k.id], k.tipe, maxMin[k.id]);
      const wr = Number(k.bobot) * r; // 3. Perkalian bobot
      normalisasi[k.id] = r;
      terbobot[k.id] = wr;
      total += wr; // 4. Vi = Σ (Wj x Rij)
    }
 
    return {
      id: alt.id,
      nama: alt.nama,
      merek: alt.merek,
      nilai: alt.nilai,
      normalisasi,
      terbobot,
      preferensi: total,
    };
  });
 
  // 5. Ranking (nilai sama = peringkat sama)
  const ranking = [...detail].sort(
    (a, b) => b.preferensi - a.preferensi || a.nama.localeCompare(b.nama)
  );
  ranking.forEach((alt, i) => {
    const sebelumnya = ranking[i - 1];
    alt.peringkat =
      sebelumnya && Math.abs(sebelumnya.preferensi - alt.preferensi) < TOLERANSI
        ? sebelumnya.peringkat
        : i + 1;
  });
 
  return {
    kriteria,
    totalBobot: bobot.total,
    maxMin,
    detail, // urutan sesuai input (untuk tabel matriks)
    ranking, // urutan dari nilai tertinggi
    tidakLengkap,
  };
}
 
module.exports = { hitungSAW, cekTotalBobot };
 