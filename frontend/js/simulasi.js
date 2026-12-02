/* Simulasi bobot (fitur tambahan).
   Frontend hanya mengirim bobot sementara ke backend; ranking simulasi dihitung oleh backend
   dengan metode SAW yang sama. Bobot asli di database tidak diubah. */
(function () {
  'use strict';

  const $ = function (id) { return document.getElementById(id); };
  let kriteria = [];
  let rankingAsli = [];

  function persen(x) { return Math.round(Number(x) * 10000) / 100; } // 0.3 -> 30

  function renderFields() {
    $('sim-fields').innerHTML = kriteria.map(function (k) {
      return '<label class="sim-field"><span>' + window.UI.escapeHTML(k.kode + ' ' + k.nama) + ' <small>' + window.UI.escapeHTML(k.tipe) + '</small></span>'
        + '<span class="sim-input"><input type="number" class="text-input" min="0" max="100" step="0.5" data-id="' + k.id + '" value="' + persen(k.bobot) + '"><b>%</b></span></label>';
    }).join('');
    hitungTotal();
  }

  function bacaBobot() {
    return Array.prototype.map.call(document.querySelectorAll('#sim-fields input'), function (input) {
      return { id: Number(input.dataset.id), bobot: Number(input.value) / 100 };
    });
  }

  function hitungTotal() {
    const total = bacaBobot().reduce(function (s, b) { return s + (isNaN(b.bobot) ? 0 : b.bobot); }, 0) * 100;
    const valid = Math.abs(total - 100) < 0.01;
    $('sim-total').textContent = 'Total bobot: ' + total.toFixed(1).replace('.', ',') + '%' + (valid ? ' \u2713' : ' (harus 100%)');
    $('sim-total').classList.toggle('sim-total-invalid', !valid);
    $('sim-run').disabled = !valid;
  }

  function renderHasil(ranking) {
    const posisiAsli = {};
    rankingAsli.forEach(function (r) { posisiAsli[r.id] = r.peringkat; });
    const baris = ranking.map(function (r) {
      const lama = posisiAsli[r.id];
      let gerak = '<span class="sim-move sim-same">=</span>';
      if (lama != null && lama > r.peringkat) gerak = '<span class="sim-move sim-up">\u25B2 ' + (lama - r.peringkat) + '</span>';
      if (lama != null && lama < r.peringkat) gerak = '<span class="sim-move sim-down">\u25BC ' + (r.peringkat - lama) + '</span>';
      return '<tr><td><span class="rank-chip' + (r.peringkat === 1 ? ' rank-chip-first' : '') + '">' + r.peringkat + '</span></td>'
        + '<td><strong>' + window.UI.escapeHTML(r.nama) + '</strong></td>'
        + '<td class="preference-value">' + window.UI.formatNumber(r.preferensi) + '</td>'
        + '<td>' + (lama != null ? '#' + lama : '\u2014') + '</td>'
        + '<td>' + gerak + '</td></tr>';
    }).join('');
    $('sim-result').innerHTML = '<p class="sim-note">Hasil simulasi (tidak disimpan). Kolom "Sebelumnya" adalah peringkat dengan bobot yang tersimpan.</p>'
      + '<div class="table-scroll"><table><thead><tr><th>Peringkat</th><th>Smartphone</th><th>Vi simulasi</th><th>Sebelumnya</th><th>Perubahan</th></tr></thead><tbody>' + baris + '</tbody></table></div>';
  }

  async function jalankanSimulasi(event) {
    event.preventDefault();
    $('sim-alert').innerHTML = '';
    $('sim-run').disabled = true;
    try {
      const hasil = await window.API.request('/api/saw/simulasi', { method: 'POST', body: JSON.stringify({ bobot: bacaBobot() }) });
      renderHasil(hasil.ranking || []);
    } catch (error) {
      $('sim-result').innerHTML = '';
      window.UI.setAlert('sim-alert', error.message || 'Simulasi gagal dijalankan.', 'error');
    } finally {
      hitungTotal();
    }
  }

  async function muat() {
    try {
      const [dataKriteria, dataSaw] = await Promise.all([
        window.API.request('/api/criteria'),
        window.API.request('/api/saw').catch(function () { return null; }),
      ]);
      kriteria = (dataKriteria && dataKriteria.kriteria) || [];
      rankingAsli = (dataSaw && dataSaw.ranking) || [];
      renderFields();
    } catch (error) {
      window.UI.setAlert('sim-alert', error.message || 'Gagal memuat kriteria.', 'error');
    }
  }

  $('sim-fields').addEventListener('input', hitungTotal);
  $('sim-form').addEventListener('submit', jalankanSimulasi);
  $('sim-reset').addEventListener('click', function () {
    renderFields();
    $('sim-result').innerHTML = '';
    $('sim-alert').innerHTML = '';
  });

  muat();
})();