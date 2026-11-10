/* Menyajikan ringkasan dari API tanpa membuat data contoh atau menghitung ranking. */
(function () {
  'use strict';

  const $ = function (id) { return document.getElementById(id); };
  const escapeHTML = window.UI.escapeHTML;

  function renderWeights(criteria) {
    const target = $('dashboard-weights');
    if (!criteria.length) {
      window.UI.showEmpty(target, 'Belum ada data', 'Tambahkan kriteria untuk melihat distribusi bobot.');
      return;
    }
    target.innerHTML = criteria.map(function (criterion, index) {
      const percent = Number(criterion.bobot) * 100;
      const safePercent = Number.isFinite(percent) ? Math.max(0, Math.min(100, percent)) : 0;
      return '<div class="weight-item"><div class="weight-item-head"><div><span class="weight-code">' + escapeHTML(criterion.kode) + '</span><strong>' + escapeHTML(criterion.nama) + '</strong></div><span class="weight-value">' + (Number.isFinite(percent) ? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(percent) : '—') + '%</span></div><div class="weight-track"><span style="width:' + safePercent + '%;--bar-order:' + index + '"></span></div></div>';
    }).join('');
  }

  function renderRanking(ranking) {
    const target = $('dashboard-ranking');
    if (!ranking.length) {
      window.UI.showEmpty(target, 'Belum ada data', 'Hasil akan muncul setelah data penilaian tersedia.');
      return;
    }
    target.innerHTML = '<ol class="mini-ranking">' + ranking.slice(0, 5).map(function (item, index) {
      const first = index === 0;
      const score = Number(item.preferensi);
      const width = Number.isFinite(score) ? Math.max(0, Math.min(100, score * 100)) : 0;
      const rankText = item.peringkat == null ? '—' : String(item.peringkat).padStart(2, '0');
      return '<li class="mini-ranking-item' + (first ? ' is-first' : '') + '"><span class="mini-rank">' + escapeHTML(rankText) + '</span><div class="mini-ranking-main"><div class="mini-ranking-label"><strong>' + escapeHTML(item.nama) + '</strong><span>' + escapeHTML(item.merek || '') + '</span></div><div class="mini-bar"><span style="width:' + width + '%"></span></div></div><strong class="mini-score">' + window.UI.formatNumber(item.preferensi) + '</strong></li>';
    }).join('') + '</ol>';
  }

  async function loadDashboard() {
    try {
      const results = await Promise.allSettled([
        window.API.request('/api/smartphones'),
        window.API.request('/api/criteria'),
        window.API.request('/api/saw')
      ]);
      if (results[0].status === 'rejected') throw results[0].reason;
      if (results[1].status === 'rejected') throw results[1].reason;

      const smartphones = Array.isArray(results[0].value) ? results[0].value : [];
      const criteriaPayload = results[1].value || {};
      const criteria = Array.isArray(criteriaPayload.kriteria) ? criteriaPayload.kriteria : [];
      const benefitCount = criteria.filter(function (item) { return item.tipe === 'benefit'; }).length;
      const costCount = criteria.filter(function (item) { return item.tipe === 'cost'; }).length;

      $('stat-smartphones').textContent = new Intl.NumberFormat('id-ID').format(smartphones.length);
      $('stat-criteria').textContent = new Intl.NumberFormat('id-ID').format(criteria.length);
      $('stat-criteria-mix').textContent = benefitCount + ' benefit · ' + costCount + ' cost';
      $('stat-weight').textContent = Number.isFinite(Number(criteriaPayload.totalBobot))
        ? new Intl.NumberFormat('id-ID', { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(criteriaPayload.totalBobot))
        : '—';
      const valid = criteriaPayload.bobotValid === true;
      $('stat-weight-status').innerHTML = '<span class="status-pill ' + (valid ? 'status-valid' : 'status-warning') + '"><i></i>' + (valid ? 'Bobot valid' : 'Bobot belum valid') + '</span>';
      renderWeights(criteria);

      if (results[2].status === 'fulfilled') {
        const saw = results[2].value || {};
        const ranking = Array.isArray(saw.ranking) ? saw.ranking : [];
        if (ranking.length) {
          const best = ranking[0];
          $('stat-best-name').textContent = best.nama || '—';
          $('stat-best-score').textContent = 'Preferensi ' + window.UI.formatNumber(best.preferensi) + (best.peringkat == null ? '' : ' · Peringkat ' + best.peringkat);
        } else {
          $('stat-best-name').textContent = 'Belum tersedia';
          $('stat-best-score').textContent = 'Hasil muncul setelah data penilaian lengkap.';
        }
        renderRanking(ranking);
        if (Array.isArray(saw.tidakLengkap) && saw.tidakLengkap.length) {
          window.UI.setAlert('dashboard-alert', saw.tidakLengkap.length + ' smartphone belum memiliki penilaian lengkap dan belum dapat dipertimbangkan.', 'warning');
        }
      } else {
        $('stat-best-name').textContent = 'Belum tersedia';
        $('stat-best-score').textContent = results[2].reason.message || 'Hasil perhitungan belum tersedia.';
        window.UI.showEmpty('dashboard-ranking', 'Hasil belum tersedia', results[2].reason.message || 'Periksa bobot dan kelengkapan data penilaian.');
        window.UI.setAlert('dashboard-alert', results[2].reason.message || 'Hasil perhitungan SAW belum tersedia.', 'warning');
      }
    } catch (error) {
      window.UI.setAlert('dashboard-alert', error.message || 'Data dashboard gagal dimuat.', 'error');
      window.UI.showEmpty('dashboard-ranking', 'Data belum dapat dimuat', 'Periksa koneksi ke server lalu muat ulang halaman.');
      window.UI.showEmpty('dashboard-weights', 'Data belum dapat dimuat', 'Periksa koneksi ke server lalu muat ulang halaman.');
    }
  }

  loadDashboard();
})();
