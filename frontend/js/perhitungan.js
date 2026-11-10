/* Menyajikan kembali tahap perhitungan dari /api/saw tanpa kalkulasi lokal. */
(function () {
  'use strict';

  const $ = function (id) { return document.getElementById(id); };

  function renderHeader(criteria, includeWeights) {
    return '<tr><th class="matrix-name-col">Alternatif smartphone</th>' + criteria.map(function (criterion) {
      const weight = includeWeights ? '<span class="matrix-unit">Wj = ' + window.UI.escapeHTML(window.UI.formatNumber(criterion.bobot)) + '</span>' : '';
      return '<th><span class="matrix-code">' + window.UI.escapeHTML(criterion.kode) + '</span><span class="matrix-heading-name">' + window.UI.escapeHTML(criterion.nama) + '</span>' + weight + '</th>';
    }).join('') + '</tr>';
  }

  function renderMatrixRows(items, criteria, property) {
    if (!items.length) return '<tr><td colspan="' + (criteria.length + 1) + '"><div class="empty-state compact-empty"><strong>Belum ada data</strong><span>Belum ada nilai untuk tahap perhitungan ini.</span></div></td></tr>';
    return items.map(function (item) {
      const cells = criteria.map(function (criterion) {
        const values = item[property] || {};
        // Matriks X memakai format asli (Rupiah/GB/...), matriks R dan terbobot memakai 4 desimal
        const teks = property === 'nilai'
          ? window.UI.formatCriterionValue(values[criterion.id], criterion)
          : window.UI.formatNumber(values[criterion.id]);
        return '<td>' + window.UI.escapeHTML(teks) + '</td>';
      }).join('');
      return '<tr><td class="matrix-name-cell"><div class="entity-cell"><span class="entity-monogram">' + window.UI.escapeHTML(String(item.nama || '?').trim().charAt(0).toUpperCase()) + '</span><span><strong>' + window.UI.escapeHTML(item.nama) + '</strong><small>' + window.UI.escapeHTML(item.merek || '') + '</small></span></div></td>' + cells + '</tr>';
    }).join('');
  }

  function renderPreferenceRows(ranking) {
    if (!ranking.length) return '<tr><td colspan="3"><div class="empty-state compact-empty"><strong>Belum ada data</strong><span>Nilai preferensi akan tampil saat hasil tersedia.</span></div></td></tr>';
    return ranking.map(function (item) {
      const first = Number(item.peringkat) === 1;
      return '<tr' + (first ? ' class="preference-winner-row"' : '') + '><td><span class="rank-chip ' + (first ? 'rank-chip-first' : '') + '">' + window.UI.escapeHTML(item.peringkat == null ? '—' : item.peringkat) + '</span></td><td><div class="entity-cell"><span class="entity-monogram">' + window.UI.escapeHTML(String(item.nama || '?').trim().charAt(0).toUpperCase()) + '</span><span><strong>' + window.UI.escapeHTML(item.nama) + '</strong><small>' + window.UI.escapeHTML(item.merek || '') + '</small></span></div></td><td><strong class="preference-value">' + window.UI.formatNumber(item.preferensi) + '</strong></td></tr>';
    }).join('');
  }

  function showCalculationError(message) {
    ['matrix-x-body', 'matrix-r-body', 'matrix-w-body'].forEach(function (id) {
      $(id).innerHTML = '<tr><td><div class="empty-state compact-empty"><strong>Perhitungan belum tersedia</strong><span>' + window.UI.escapeHTML(message) + '</span></div></td></tr>';
    });
    $('matrix-x-foot').innerHTML = '';
    $('matrix-v-body').innerHTML = '<tr><td colspan="3"><div class="empty-state compact-empty"><strong>Perhitungan belum tersedia</strong><span>' + window.UI.escapeHTML(message) + '</span></div></td></tr>';
  }

  async function loadCalculation() {
    try {
      const data = await window.API.request('/api/saw');
      const criteria = Array.isArray(data && data.kriteria) ? data.kriteria : [];
      const detail = Array.isArray(data && data.detail) ? data.detail : [];
      const ranking = Array.isArray(data && data.ranking) ? data.ranking : [];
      const maxMin = data && data.maxMin ? data.maxMin : {};

      $('matrix-x-head').innerHTML = renderHeader(criteria, false);
      $('matrix-r-head').innerHTML = renderHeader(criteria, false);
      $('matrix-w-head').innerHTML = renderHeader(criteria, true);
      $('matrix-x-body').innerHTML = renderMatrixRows(detail, criteria, 'nilai');
      $('matrix-r-body').innerHTML = renderMatrixRows(detail, criteria, 'normalisasi');
      $('matrix-w-body').innerHTML = renderMatrixRows(detail, criteria, 'terbobot');
      $('matrix-v-head').innerHTML = '<tr><th>Peringkat</th><th>Alternatif smartphone</th><th>Nilai preferensi (Vi)</th></tr>';
      $('matrix-v-body').innerHTML = renderPreferenceRows(ranking);
      if (!criteria.length || !detail.length) {
        $('matrix-x-foot').innerHTML = '';
      } else {
        $('matrix-x-foot').innerHTML = ['max', 'min'].map(function (bound) {
          return '<tr class="summary-row"><th>' + (bound === 'max' ? 'Max' : 'Min') + '</th>' + criteria.map(function (criterion) {
            const item = maxMin[criterion.id] || {};
            return '<td>' + window.UI.escapeHTML(window.UI.formatCriterionValue(item[bound], criterion)) + '</td>';
          }).join('') + '</tr>';
        }).join('');
      }
      if (!criteria.length) window.UI.setAlert('calculation-alert', 'Belum ada kriteria untuk ditampilkan.', 'warning');
      else if (Array.isArray(data.tidakLengkap) && data.tidakLengkap.length) {
        window.UI.setAlert('calculation-alert', data.tidakLengkap.length + ' smartphone belum lengkap dan tidak memiliki hasil perhitungan lengkap.', 'warning');
      }
    } catch (error) {
      window.UI.setAlert('calculation-alert', error.message || 'Perhitungan SAW gagal dimuat.', 'error');
      showCalculationError(error.message || 'Periksa bobot dan data penilaian.');
    }
  }

  loadCalculation();
})();
