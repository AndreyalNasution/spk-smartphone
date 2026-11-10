/* Menyajikan matriks nilai dan menyimpan seluruh nilai satu smartphone sekaligus. */
(function () {
  'use strict';

  const $ = function (id) { return document.getElementById(id); };
  const head = $('assessment-head');
  const body = $('assessment-body');
  const modal = $('assessment-modal');
  const form = $('assessment-form');
  let smartphones = [];
  let criteria = [];
  let scores = [];
  let selectedPhone = null;

  function scoreFor(phoneId, criterionId) {
    return scores.find(function (score) { return String(score.smartphone_id) === String(phoneId) && String(score.criteria_id) === String(criterionId); });
  }

  function isComplete(phone) {
    return criteria.length > 0 && criteria.every(function (criterion) {
      const score = scoreFor(phone.id, criterion.id);
      return score && Number(score.nilai) > 0;
    });
  }

  function renderMatrix() {
    if (!criteria.length) {
      head.innerHTML = '<tr><th>Smartphone</th></tr>';
      body.innerHTML = '<tr><td><div class="empty-state table-empty"><strong>Belum ada data</strong><span>Tambahkan kriteria sebelum mengisi penilaian.</span></div></td></tr>';
      $('assessment-summary').textContent = 'Kriteria belum tersedia';
      return;
    }
    head.innerHTML = '<tr><th class="matrix-name-col">Alternatif smartphone</th>' + criteria.map(function (item) {
      return '<th><span class="matrix-code">' + window.UI.escapeHTML(item.kode) + '</span><span class="matrix-heading-name">' + window.UI.escapeHTML(item.nama) + '</span><span class="matrix-unit">' + window.UI.escapeHTML(item.satuan || '') + '</span></th>';
    }).join('') + '<th>Status</th></tr>';

    if (!smartphones.length) {
      body.innerHTML = '<tr><td colspan="' + (criteria.length + 2) + '"><div class="empty-state table-empty"><strong>Belum ada data</strong><span>Tambahkan smartphone untuk mulai mengisi penilaian.</span></div></td></tr>';
      $('assessment-summary').textContent = 'Belum ada alternatif untuk dinilai';
      return;
    }

    body.innerHTML = smartphones.map(function (phone) {
      const complete = isComplete(phone);
      const values = criteria.map(function (criterion) {
        const score = scoreFor(phone.id, criterion.id);
        return '<td>' + (score ? window.UI.escapeHTML(window.UI.formatCriterionValue(score.nilai, criterion)) : '<span class="unfilled-value">—</span>') + '</td>';
      }).join('');
      return '<tr class="clickable-row" tabindex="0" role="button" aria-label="Isi penilaian ' + window.UI.escapeHTML(phone.nama) + '" data-phone-id="' + window.UI.escapeHTML(phone.id) + '"><td class="matrix-name-cell"><div class="entity-cell"><span class="entity-monogram">' + window.UI.escapeHTML(String(phone.nama || '?').trim().charAt(0).toUpperCase()) + '</span><span><strong>' + window.UI.escapeHTML(phone.nama) + '</strong><small>' + window.UI.escapeHTML(phone.merek || '') + '</small></span></div></td>' + values + '<td><span class="completion-pill ' + (complete ? 'completion-done' : 'completion-missing') + '"><i></i>' + (complete ? 'Lengkap' : 'Belum lengkap') + '</span></td></tr>';
    }).join('');
    const completeCount = smartphones.filter(isComplete).length;
    $('assessment-summary').textContent = smartphones.length + ' smartphone · ' + completeCount + ' penilaian lengkap';
  }

  function openAssessment(phone) {
    selectedPhone = phone;
    $('assessment-modal-title').textContent = 'Nilai smartphone';
    $('assessment-modal-subtitle').textContent = phone.nama + (phone.merek ? ' · ' + phone.merek : '');
    $('assessment-fields').innerHTML = criteria.map(function (criterion) {
      const score = scoreFor(phone.id, criterion.id);
      return '<label class="assessment-field" for="score-' + window.UI.escapeHTML(criterion.id) + '"><span><strong>' + window.UI.escapeHTML(criterion.kode) + ' · ' + window.UI.escapeHTML(criterion.nama) + '</strong><small>' + window.UI.escapeHTML(criterion.tipe === 'cost' ? 'Cost' : 'Benefit') + (criterion.satuan ? ' · ' + window.UI.escapeHTML(criterion.satuan) : '') + '</small></span><input class="text-input" id="score-' + window.UI.escapeHTML(criterion.id) + '" name="score-' + window.UI.escapeHTML(criterion.id) + '" type="number" min="0.000001" step="any" inputmode="decimal" value="' + (score ? window.UI.escapeHTML(score.nilai) : '') + '" placeholder="Isi nilai" required></label>';
    }).join('');
    window.UI.setAlert('assessment-form-alert', '');
    modal.hidden = false;
    document.body.classList.add('modal-is-open');
    const firstInput = $('assessment-fields').querySelector('input');
    if (firstInput) window.setTimeout(function () { firstInput.focus(); }, 20);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('modal-is-open');
    selectedPhone = null;
  }

  async function loadAssessment() {
    body.innerHTML = '<tr><td colspan="2"><div class="loading-state"><span class="loader"></span>Memuat matriks penilaian…</div></td></tr>';
    try {
      const result = await Promise.all([
        window.API.request('/api/smartphones'),
        window.API.request('/api/criteria'),
        window.API.request('/api/scores')
      ]);
      smartphones = Array.isArray(result[0]) ? result[0] : [];
      criteria = result[1] && Array.isArray(result[1].kriteria) ? result[1].kriteria : [];
      scores = Array.isArray(result[2]) ? result[2] : [];
      window.UI.setAlert('assessment-alert', '');
      renderMatrix();
    } catch (error) {
      body.innerHTML = '<tr><td colspan="2"><div class="empty-state table-empty"><strong>Data belum dapat dimuat</strong><span>' + window.UI.escapeHTML(error.message) + '</span></div></td></tr>';
      window.UI.setAlert('assessment-alert', error.message || 'Gagal memuat penilaian.', 'error');
    }
  }

  function selectRow(event) {
    const row = event.target.closest('[data-phone-id]');
    if (!row) return;
    const phone = smartphones.find(function (item) { return String(item.id) === row.dataset.phoneId; });
    if (phone) openAssessment(phone);
  }

  body.addEventListener('click', selectRow);
  body.addEventListener('keydown', function (event) {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-phone-id]')) {
      event.preventDefault();
      const phone = smartphones.find(function (item) { return String(item.id) === event.target.dataset.phoneId; });
      if (phone) openAssessment(phone);
    }
  });
  modal.addEventListener('click', function (event) { if (event.target === modal || event.target.closest('[data-close-modal]')) closeModal(); });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && !modal.hidden) closeModal(); });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!selectedPhone || !form.reportValidity()) return;
    const payload = criteria.map(function (criterion) {
      const input = $('score-' + criterion.id);
      return { criteria_id: criterion.id, nilai: Number(input.value) };
    });
    if (payload.some(function (item) { return !Number.isFinite(item.nilai) || item.nilai <= 0; })) {
      window.UI.setAlert('assessment-form-alert', 'Setiap nilai harus lebih besar dari 0.', 'error');
      return;
    }
    const button = $('save-assessment');
    button.disabled = true;
    button.textContent = 'Menyimpan…';
    try {
      await window.API.request('/api/scores/' + encodeURIComponent(selectedPhone.id), { method: 'PUT', body: JSON.stringify(payload) });
      closeModal();
      window.UI.showToast('Penilaian smartphone berhasil disimpan.', 'success');
      await loadAssessment();
    } catch (error) {
      window.UI.setAlert('assessment-form-alert', error.message || 'Penilaian gagal disimpan.', 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Simpan penilaian';
    }
  });

  loadAssessment();
})();
