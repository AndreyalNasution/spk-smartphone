/**
 * Penjelasan hasil SAW: "Kenapa peringkat segini?"
 *
 * Semua kalimat disusun dari angka hasil perhitungan SAW (normalisasi & nilai terbobot).
 * Modul ini TIDAK menghitung ulang ranking dan TIDAK mengubah nilai apa pun.
 */

const BATAS_KELEMAHAN = 0.75; // nilai normalisasi di bawah ini dianggap kelemahan

function angka(x) {
  return Number(x).toFixed(4).replace('.', ',');
}

function nilaiAsli(x, kriteria) {
  const satuan = (kriteria.satuan || '').toLowerCase();
  const teks = Number(x).toLocaleString('id-ID');
  if (satuan.includes('rp') || satuan.includes('rupiah')) return 'Rp' + teks;
  return kriteria.satuan ? teks + ' ' + kriteria.satuan : teks;
}

function daftar(nama) {
  if (nama.length <= 1) return nama.join('');
  return nama.slice(0, -1).join(', ') + ' dan ' + nama[nama.length - 1];
}

function buatPenjelasan(hasil) {
  const { kriteria, ranking } = hasil;
  const penjelasan = {};

  ranking.forEach((alt, index) => {
    // 1. Kontribusi tiap kriteria terhadap nilai preferensi Vi
    const kontribusi = kriteria.map((k) => ({
      kode: k.kode,
      nama: k.nama,
      nilai: alt.nilai[k.id],
      normalisasi: alt.normalisasi[k.id],
      terbobot: alt.terbobot[k.id],
      persen: alt.preferensi > 0 ? (alt.terbobot[k.id] / alt.preferensi) * 100 : 0,
    }));

    // 2. Kekuatan: kriteria dengan nilai terbaik di antara semua alternatif (R = 1)
    const kekuatan = kontribusi.filter((c) => c.normalisasi >= 0.9999).map((c) => c.nama);

    // 3. Kelemahan: kriteria dengan nilai normalisasi rendah (maksimal 2, dari yang terendah)
    const kelemahan = kontribusi
      .filter((c) => c.normalisasi < BATAS_KELEMAHAN)
      .sort((a, b) => a.normalisasi - b.normalisasi)
      .slice(0, 2)
      .map((c) => c.nama);

    // 4. Bandingkan dengan alternatif di atasnya (atau di bawahnya untuk peringkat 1)
    const lawan = index === 0 ? ranking[1] : ranking[index - 1];
    let pembanding = null;
    if (lawan) {
      const beda = kriteria.map((k) => ({
        kode: k.kode,
        nama: k.nama,
        selisih: alt.terbobot[k.id] - lawan.terbobot[k.id],
        nilaiSendiri: nilaiAsli(alt.nilai[k.id], k),
        nilaiLawan: nilaiAsli(lawan.nilai[k.id], k),
      }));
      // Peringkat 1: cari kriteria yang paling membuatnya unggul.
      // Peringkat lain: cari kriteria yang paling membuatnya tertinggal.
      const penentu = beda
        .filter((b) => (index === 0 ? b.selisih > 1e-9 : b.selisih < -1e-9))
        .sort((a, b) => (index === 0 ? b.selisih - a.selisih : a.selisih - b.selisih))
        .slice(0, 2);
      pembanding = {
        nama: lawan.nama,
        peringkat: lawan.peringkat,
        selisih: Math.abs(alt.preferensi - lawan.preferensi),
        penentu,
      };
    }

    // 5. Susun kalimat
    const kalimat = [];
    kalimat.push(`${alt.nama} berada di peringkat ${alt.peringkat} dengan nilai preferensi ${angka(alt.preferensi)}.`);
    if (kekuatan.length) kalimat.push(`Nilainya paling tinggi di antara semua alternatif pada kriteria ${daftar(kekuatan)}.`);
    if (kelemahan.length) kalimat.push(`Kelemahan utamanya ada pada ${daftar(kelemahan)}.`);
    else kalimat.push('Tidak ada kriteria yang nilainya jauh tertinggal.');

    if (pembanding && pembanding.penentu.length) {
      const rinci = daftar(pembanding.penentu.map((p) => `${p.nama} (${p.nilaiSendiri} vs ${p.nilaiLawan})`));
      if (index === 0) {
        kalimat.push(`Unggul ${angka(pembanding.selisih)} dari ${pembanding.nama} (peringkat ${pembanding.peringkat}), terutama karena ${rinci}.`);
      } else {
        kalimat.push(`Tertinggal ${angka(pembanding.selisih)} dari ${pembanding.nama} (peringkat ${pembanding.peringkat}), terutama karena ${rinci}.`);
      }
    }

    penjelasan[alt.id] = { kalimat: kalimat.join(' '), kekuatan, kelemahan, kontribusi, pembanding };
  });

  return penjelasan;
}

module.exports = { buatPenjelasan };