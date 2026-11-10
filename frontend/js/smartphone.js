/* Mengelola data alternatif smartphone melalui endpoint yang disediakan backend. */
(function () {
  'use strict';

  const $ = function (id) { return document.getElementById(id); };
  const table = $('smartphone-table');
  const modal = $('smartphone-modal');
  const form = $('smartphone-form');
  let smartphones = [];

  function openModal(item) {
    form.reset();
    form.elements.id.value = item ? item.id : '';
    form.elements.nama.value = item ? item.nama : '';
    form.elements.merek.value = item ? item.merek : '';
    $('smartphone-modal-title').textContent = item ? 'Ubah smartphone' : 'Tambah smartphone';
    $('save-smartphone').textContent = item ? 'Simpan perubahan' : 'Simpan data';
    window.UI.setAlert('smartphone-form-alert', '');
    modal.hidden = false;
    document.body.classList.add('modal-is-open');
    window.setTimeout(function () { $('phone-name').focus(); }, 20);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('modal-is-open');
  }

  function renderRows() {
    $('smartphone-count').textContent = smartphones.length + (smartphones.length === 1 ? ' alternatif terdaftar' : ' alternatif terdaftar');
    if (!smartphones.length) {
      table.innerHTML = '<tr><td colspan="4"><div class="empty-state table-empty"><span class="empty-symbol" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="6" y="2.8" width="12" height="18.4" rx="2.4"/><path d="M10 17.8h4"/></svg></span><strong>Belum ada data</strong><span>Tambahkan smartphone pertama untuk mulai menyusun alternatif.</span></div></td></tr>';
      return;
    }
    table.innerHTML = smartphones.map(function (item) {
      let date = '—';
      if (item.created_at) {
        const parsed = new Date(item.created_at);
        if (!Number.isNaN(parsed.getTime())) date = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(parsed);
      }
      return '<tr><td><div class="entity-cell"><span class="entity-monogram">' + window.UI.escapeHTML(String(item.nama || '?').trim().charAt(0).toUpperCase()) + '</span><strong>' + window.UI.escapeHTML(item.nama) + '</strong></div></td><td><span class="brand-tag">' + window.UI.escapeHTML(item.merek) + '</span></td><td class="muted-cell">' + window.UI.escapeHTML(date) + '</td><td class="align-right"><div class="row-actions"><button class="row-action" type="button" data-action="edit" data-id="' + window.UI.escapeHTML(item.id) + '">Ubah</button><button class="row-action row-action-danger" type="button" data-action="delete" data-id="' + window.UI.escapeHTML(item.id) + '">Hapus</button></div></td></tr>';
    }).join('');
  }

  async function loadSmartphones() {
    table.innerHTML = '<tr><td colspan="4"><div class="loading-state"><span class="loader"></span>Memuat data smartphone…</div></td></tr>';
    try {
      const result = await window.API.request('/api/smartphones');
      smartphones = Array.isArray(result) ? result : [];
      window.UI.setAlert('smartphone-alert', '');
      renderRows();
    } catch (error) {
      table.innerHTML = '<tr><td colspan="4"><div class="empty-state table-empty"><strong>Data belum dapat dimuat</strong><span>' + window.UI.escapeHTML(error.message) + '</span></div></td></tr>';
      window.UI.setAlert('smartphone-alert', error.message || 'Gagal memuat data smartphone.', 'error');
    }
  }

  $('add-smartphone').addEventListener('click', function () { openModal(null); });
  modal.addEventListener('click', function (event) {
    if (event.target === modal || event.target.closest('[data-close-modal]')) closeModal();
  });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && !modal.hidden) closeModal(); });

  table.addEventListener('click', async function (event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const item = smartphones.find(function (phone) { return String(phone.id) === button.dataset.id; });
    if (!item) return;
    if (button.dataset.action === 'edit') {
      openModal(item);
      return;
    }
    if (button.dataset.action === 'delete') {
      if (!window.confirm('Hapus ' + item.nama + ' dari daftar smartphone? Tindakan ini tidak dapat dibatalkan.')) return;
      button.disabled = true;
      try {
        await window.API.request('/api/smartphones/' + encodeURIComponent(item.id), { method: 'DELETE' });
        window.UI.showToast('Data smartphone berhasil dihapus.', 'success');
        await loadSmartphones();
      } catch (error) {
        button.disabled = false;
        window.UI.showToast(error.message || 'Data smartphone gagal dihapus.', 'error');
      }
    }
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const id = form.elements.id.value;
    const body = { nama: form.elements.nama.value.trim(), merek: form.elements.merek.value.trim() };
    const saveButton = $('save-smartphone');
    saveButton.disabled = true;
    saveButton.textContent = 'Menyimpan…';
    try {
      await window.API.request(id ? '/api/smartphones/' + encodeURIComponent(id) : '/api/smartphones', {
        method: id ? 'PUT' : 'POST', body: JSON.stringify(body)
      });
      closeModal();
      window.UI.showToast(id ? 'Perubahan smartphone berhasil disimpan.' : 'Smartphone berhasil ditambahkan.', 'success');
      await loadSmartphones();
    } catch (error) {
      window.UI.setAlert('smartphone-form-alert', error.message || 'Data smartphone gagal disimpan.', 'error');
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = id ? 'Simpan perubahan' : 'Simpan data';
    }
  });

  loadSmartphones();
})();
