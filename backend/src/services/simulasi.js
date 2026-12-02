/**
 * Simulasi bobot: menyiapkan kriteria dengan bobot sementara.
 * Bobot asli di database TIDAK diubah. Perhitungan tetap memakai hitungSAW yang sama.
 */
function terapkanBobot(kriteria, bobotBaru) {
  if (!Array.isArray(bobotBaru) || bobotBaru.length === 0) {
    throw new Error('Data bobot simulasi tidak valid.');
  }

  return kriteria.map((k) => {
    const b = bobotBaru.find((x) => Number(x.id) === Number(k.id));
    if (!b) throw new Error(`Bobot simulasi untuk ${k.kode} belum diisi.`);

    const bobot = Number(b.bobot);
    if (isNaN(bobot) || bobot < 0 || bobot > 1) {
      throw new Error(`Bobot simulasi ${k.kode} harus angka 0 sampai 1.`);
    }
    return { ...k, bobot }; // salinan baru, objek asli tidak diubah
  });
}

module.exports = { terapkanBobot };