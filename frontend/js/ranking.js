/* Hasil peringkat hanya dibaca dari endpoint SAW; frontend tidak menyusun ranking sendiri. */
(function () {
  'use strict';

  const $ = function (id) { return document.getElementById(id); };

  function renderRanking(ranking) {
    const target = $('ranking-list');
    if (!ranking.length) {
      window.UI.showEmpty(target, 'Belum ada data', 'Periksa bobot dan lengkapi penilaian sebelum melihat hasil.');
      return;
    }
    target.innerHTML = ranking.map(function (item, index) {
      const first = index === 0;
      const value = Number(item.preferensi);
      const width = Number.isFinite(value) ? Math.max(0, Math.min(100, value * 100)) : 0;
      const rankLabel = item.peringkat == null ? '—' : item.peringkat;
      return '<article class="ranking-card' + (first ? ' ranking-card-first' : '') + '"><div class="ranking-position ' + (first ? 'position-first' : '') + '"><span>' + window.UI.escapeHTML(rankLabel) + '</span><small>' + (first ? 'TERBAIK' : 'PERINGKAT') + '</small></div><div class="ranking-device"><span class="ranking-device-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="6" y="2.8" width="12" height="18.4" rx="2.4"/><path d="M10 17.8h4"/></svg></span><div><h3>' + window.UI.escapeHTML(item.nama) + '</h3><p>' + window.UI.escapeHTML(item.merek || '—') + '</p></div></div><div class="ranking-score"><div class="ranking-score-label"><span>Nilai preferensi</span><strong>' + window.UI.formatNumber(item.preferensi) + '</strong></div><div class="ranking-bar"><span style="width:' + width + '%"></span></div></div>' + (first ? '<div class="winner-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/></svg>Rekomendasi</div>' : '') + '</article>';
    }).join('');
  }

  function renderIncomplete(items) {
    const target = $('incomplete-list');
    if (!items.length) {
      target.innerHTML = '';
      return;
    }
    target.innerHTML = '<section class="incomplete-notice"><span class="notice-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3 2.8 19h18.4L12 3Z"/><path d="M12 9v4M12 16.5h.01"/></svg></span><div><h2>Ada smartphone dengan penilaian belum lengkap</h2><p>' + items.length + ' alternatif belum masuk ke perhitungan. Lengkapi nilainya pada halaman Penilaian.</p><ul>' + items.map(function (item) { return '<li>' + window.UI.escapeHTML(item.nama) + (item.merek ? ' <span>· ' + window.UI.escapeHTML(item.merek) + '</span>' : '') + '</li>'; }).join('') + '</ul></div><a class="notice-link" href="./penilaian.html">Lengkapi penilaian <span aria-hidden="true">→</span></a></section>';
  }

  async function loadRanking() {
    try {
      const data = await window.API.request('/api/saw');
      const ranking = data && Array.isArray(data.ranking) ? data.ranking : [];
      const incomplete = data && Array.isArray(data.tidakLengkap) ? data.tidakLengkap : [];
      $('ranking-summary').textContent = ranking.length + ' smartphone dalam hasil peringkat · Diurutkan oleh backend';
      renderRanking(ranking);
      renderIncomplete(incomplete);
    } catch (error) {
      $('ranking-summary').textContent = 'Hasil SAW belum tersedia';
      window.UI.showEmpty('ranking-list', 'Hasil belum dapat ditampilkan', error.message || 'Pastikan bobot valid dan data penilaian tersedia.');
      window.UI.setAlert('ranking-alert', error.message || 'Gagal memuat hasil ranking.', 'error');
      $('incomplete-list').innerHTML = '';
    }
  }

  loadRanking();
})();
