/* Mengelola kriteria dan bobot persen dengan endpoint backend yang persis ditentukan. */
(function () {
  'use strict';

  const $ = function (id) { return document.getElementById(id); };
  const table = $('criteria-table');
  const modal = $('criteria-modal');
  const form = $('criteria-form');
  let criteria = [];

  function percent(value) {
    const number = Number(value) * 100;
    if (!Number.isFinite(number)) return '—';
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(number) + '%';
  }

  function renderCriteria() {
    $('criteria-summary').textContent = criteria.length + ' kriteria terdaftar';
    if (!criteria.length) {
      table.innerHTML = '<tr><td colspan="6"><div class="empty-state table-empty"><strong>Belum ada data</strong><span>Tambahkan kriteria untuk menetapkan dasar perbandingan.</span></div></td></tr>';
      return;
    }
    table.innerHTML = criteria.map(function (item) {
      const typeLabel = item.tipe === 'benefit' ? 'Benefit' : 'Cost';
      return '<tr><td><span class="criterion-code">' + window.UI.escapeHTML(item.kode) + '</span></td><td><strong>' + window.UI.escapeHTML(item.nama) + '</strong></td><td><span class="type-pill ' + (item.tipe === 'benefit' ? 'type-benefit' : 'type-cost') + '"><i></i>' + typeLabel + '</span></td><td class="muted-cell">' + window.UI.escapeHTML(item.satuan || '—') + '</td><td><strong class="table-weight">' + percent(item.bobot) + '</strong></td><td class="align-right"><div class="row-actions"><button class="row-action" type="button" data-action="edit" data-id="' + window.UI.escapeHTML(item.id) + '">Ubah</button><button class="row-action row-action-danger" type="button" data-action="delete" data-id="' + window.UI.escapeHTML(item.id) + '">Hapus</button></div></td></tr>';
    }).join('');
  }

  function renderWeightFields() {
    const target = $('weights-fields');
    if (!criteria.length) {
      target.innerHTML = '<div class="empty-state compact-empty"><strong>Belum ada data</strong><span>Tambahkan kriteria sebelum mengatur bobot.</span></div>';
      $('weight-total').textContent = '0%';
      $('weights-hint').textContent = 'Tambahkan kriteria terlebih dahulu.';
      $('save-weights').disabled = true;
      return;
    }
    target.innerHTML = criteria.map(function (item) {
      const val = Number(item.bobot) * 100;
      return '<label class="weight-field" for="weight-' + window.UI.escapeHTML(item.id) + '"><span class="weight-field-criterion"><span class="weight-code">' + window.UI.escapeHTML(item.kode) + '</span><strong>' + window.UI.escapeHTML(item.nama) + '</strong></span><span class="percent-input"><input id="weight-' + window.UI.escapeHTML(item.id) + '" type="number" min="0" max="100" step="0.01" inputmode="decimal" value="' + (Number.isFinite(val) ? String(val) : '0') + '" data-weight-id="' + window.UI.escapeHTML(item.id) + '" aria-label="Bobot ' + window.UI.escapeHTML(item.nama) + ' dalam persen"><span>%</span></span></label>';
    }).join('');
    updateTotal();
  }

  function readPercentValues() {
    return Array.from(document.querySelectorAll('[data-weight-id]')).map(function (input) {
      return { input: input, id: input.dataset.weightId, value: input.value === '' ? NaN : Number(input.value) };
    });
  }

  function updateTotal() {
    const values = readPercentValues();
    const sum = values.reduce(function (total, item) { return total + (Number.isFinite(item.value) ? item.value : 0); }, 0);
    const validFields = values.length > 0 && values.every(function (item) { return Number.isFinite(item.value) && item.value >= 0 && item.value <= 100; });
    const validTotal = validFields && Math.abs(sum - 100) < 0.0000001;
    $('weight-total').textContent = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(sum) + '%';
    $('weight-total').classList.toggle('total-valid', validTotal);
    $('weight-total').classList.toggle('total-invalid', !validTotal);
    $('save-weights').disabled = !validTotal;
    $('weights-hint').textContent = validTotal ? 'Total sudah tepat 100%. Bobot siap disimpan.' : 'Total bobot harus sama dengan 100% untuk menyimpan.';
    $('weights-hint').classList.toggle('hint-valid', validTotal);
    return validTotal;
  }

  function openModal(item) {
    form.reset();
    form.elements.id.value = item ? item.id : '';
    form.elements.kode.value = item ? item.kode : '';
    form.elements.nama.value = item ? item.nama : '';
    form.elements.tipe.value = item ? item.tipe : 'benefit';
    form.elements.bobotPersen.value = item ? String(Number(item.bobot) * 100) : '0';
    form.elements.satuan.value = item ? item.satuan : '';
    $('criteria-modal-title').textContent = item ? 'Ubah kriteria' : 'Tambah kriteria';
    $('save-criterion').textContent = item ? 'Simpan perubahan' : 'Simpan kriteria';
    window.UI.setAlert('criteria-form-alert', '');
    modal.hidden = false;
    document.body.classList.add('modal-is-open');
    window.setTimeout(function () { $('criterion-code').focus(); }, 20);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('modal-is-open');
  }

  async function loadCriteria() {
    table.innerHTML = '<tr><td colspan="6"><div class="loading-state"><span class="loader"></span>Memuat kriteria…</div></td></tr>';
    try {
      const result = await window.API.request('/api/criteria');
      criteria = result && Array.isArray(result.kriteria) ? result.kriteria : [];
      $('criteria-summary').textContent = criteria.length + ' kriteria terdaftar · Total bobot ' + (result && Number.isFinite(Number(result.totalBobot)) ? window.UI.formatNumber(result.totalBobot) : '—');
      window.UI.setAlert('criteria-alert', '');
      renderCriteria();
      renderWeightFields();
    } catch (error) {
      table.innerHTML = '<tr><td colspan="6"><div class="empty-state table-empty"><strong>Data belum dapat dimuat</strong><span>' + window.UI.escapeHTML(error.message) + '</span></div></td></tr>';
      $('weights-fields').innerHTML = '';
      window.UI.setAlert('criteria-alert', error.message || 'Gagal memuat kriteria.', 'error');
    }
  }

  $('add-criterion').addEventListener('click', function () { openModal(null); });
  modal.addEventListener('click', function (event) { if (event.target === modal || event.target.closest('[data-close-modal]')) closeModal(); });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && !modal.hidden) closeModal(); });

  table.addEventListener('click', async function (event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const item = criteria.find(function (row) { return String(row.id) === button.dataset.id; });
    if (!item) return;
    if (button.dataset.action === 'edit') {
      openModal(item);
      return;
    }
    if (button.dataset.action === 'delete') {
      if (!window.confirm('Hapus kriteria ' + item.nama + '? Tindakan ini tidak dapat dibatalkan.')) return;
      button.disabled = true;
      try {
        await window.API.request('/api/criteria/' + encodeURIComponent(item.id), { method: 'DELETE' });
        window.UI.showToast('Kriteria berhasil dihapus.', 'success');
        await loadCriteria();
      } catch (error) {
        button.disabled = false;
        window.UI.showToast(error.message || 'Kriteria gagal dihapus.', 'error');
      }
    }
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const id = form.elements.id.value;
    const percentValue = Number(form.elements.bobotPersen.value);
    const body = {
      kode: form.elements.kode.value.trim(),
      nama: form.elements.nama.value.trim(),
      tipe: form.elements.tipe.value,
      bobot: percentValue / 100,
      satuan: form.elements.satuan.value.trim()
    };
    const button = $('save-criterion');
    button.disabled = true;
    button.textContent = 'Menyimpan…';
    try {
      await window.API.request(id ? '/api/criteria/' + encodeURIComponent(id) : '/api/criteria', { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
      closeModal();
      window.UI.showToast(id ? 'Perubahan kriteria berhasil disimpan.' : 'Kriteria berhasil ditambahkan.', 'success');
      await loadCriteria();
    } catch (error) {
      window.UI.setAlert('criteria-form-alert', error.message || 'Kriteria gagal disimpan.', 'error');
    } finally {
      button.disabled = false;
      button.textContent = id ? 'Simpan perubahan' : 'Simpan kriteria';
    }
  });

  $('weights-fields').addEventListener('input', function (event) {
    if (event.target.matches('[data-weight-id]')) updateTotal();
  });
  $('weights-form').addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!updateTotal()) return;
    const body = readPercentValues().map(function (item) { return { id: item.id, bobot: item.value / 100 }; });
    const button = $('save-weights');
    button.disabled = true;
    button.textContent = 'Menyimpan…';
    try {
      await window.API.request('/api/criteria/bobot', { method: 'PUT', body: JSON.stringify(body) });
      window.UI.showToast('Seluruh bobot berhasil disimpan.', 'success');
      await loadCriteria();
    } catch (error) {
      window.UI.showToast(error.message || 'Bobot gagal disimpan.', 'error');
      updateTotal();
    } finally {
      button.textContent = 'Simpan bobot';
    }
  });

  loadCriteria();
})();
