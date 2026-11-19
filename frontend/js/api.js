/* Utilitas API dan tampilan bersama. Tidak menghitung hasil SAW di frontend. */
(function () {
  'use strict';

  const TOKEN_KEY = 'saw_token';
  const EMAIL_KEY = 'saw_email';

  class ApiError extends Error {
    constructor(message, status, payload) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
      this.payload = payload;
    }
  }

  function redirectToLogin() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
    // Backend static frontend di-mount pada root; halaman login ada di /index.html.
    if (!location.pathname.endsWith('/index.html') && location.pathname !== '/') {
      location.replace('/index.html');
    }
  }
  // Fungsi untuk mendaftar pengguna baru melalui endpoint backend
  async function registerUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Gagal mendaftar');
  }
  return data;
}

  async function request(path, options) {
    const settings = options || {};
    const headers = new Headers(settings.headers || {});
    const isLogin = path === '/api/auth/login';
    if (!isLogin) {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        redirectToLogin();
        throw new ApiError('Sesi tidak ditemukan. Silakan masuk kembali.', 401, null);
      }
      headers.set('Authorization', 'Bearer ' + token);
    }
    if (settings.body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    let response;
    try {
      response = await fetch(path, { ...settings, headers });
    } catch (error) {
      throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.', 0, error);
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch (_) {
      payload = null;
    }

    // Login memakai 401 untuk kredensial yang salah; biarkan halaman login memberi pesan.
    if (response.status === 401 && !isLogin) {
      redirectToLogin();
      throw new ApiError((payload && payload.pesan) || 'Sesi berakhir. Silakan masuk kembali.', 401, payload);
    }
    if (!response.ok) {
      throw new ApiError((payload && payload.pesan) || 'Permintaan gagal. Silakan coba kembali.', response.status, payload);
    }
    return payload;
  }

  function formatNumber(value) {
    if (value === null || value === undefined || value === '') return '—';
    const number = Number(value);
    if (!Number.isFinite(number)) return '—';
    return new Intl.NumberFormat('id-ID', { minimumFractionDigits: 4, maximumFractionDigits: 4 }).format(number);
  }

  function formatCurrency(value) {
    if (value === null || value === undefined || value === '') return '—';
    const number = Number(value);
    if (!Number.isFinite(number)) return '—';
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
  }

  // Angka mentah (RAM, kamera, baterai): tanpa desimal berlebih, contoh 8 → "8", 5000 → "5.000"
  function formatPlain(value) {
    if (value === null || value === undefined || value === '') return '—';
    const number = Number(value);
    if (!Number.isFinite(number)) return '—';
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 4 }).format(number);
  }

  // Dipakai HANYA untuk nilai asli (matriks keputusan X), bukan hasil normalisasi
  function formatCriterionValue(value, criterion) {
    const unit = String((criterion && criterion.satuan) || '').toLowerCase();
    if (unit.includes('rp') || unit.includes('rupiah') || unit.includes('harga')) return formatCurrency(value);
    return formatPlain(value);
  }

  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character];
    });
  }

  function setAlert(target, message, type) {
    const element = typeof target === 'string' ? document.getElementById(target) : target;
    if (!element) return;
    if (!message) {
      element.innerHTML = '';
      return;
    }
    element.innerHTML = '<div class="inline-alert alert-' + (type || 'error') + '" role="' + ((type || 'error') === 'error' ? 'alert' : 'status') + '"><span class="alert-dot"></span><span>' + escapeHTML(message) + '</span></div>';
  }

  function showToast(message, type) {
    const host = document.getElementById('toast-region') || createToastRegion();
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + (type || 'success');
    toast.setAttribute('role', (type || 'success') === 'error' ? 'alert' : 'status');
    toast.innerHTML = '<span class="toast-mark" aria-hidden="true">' + ((type || 'success') === 'error' ? '!' : '✓') + '</span><span>' + escapeHTML(message) + '</span>';
    host.appendChild(toast);
    window.setTimeout(function () {
      toast.classList.add('toast-leave');
      window.setTimeout(function () { toast.remove(); }, 220);
    }, 3600);
  }

  function createToastRegion() {
    const region = document.createElement('div');
    region.id = 'toast-region';
    region.className = 'toast-region';
    region.setAttribute('aria-live', 'polite');
    document.body.appendChild(region);
    return region;
  }

  function showEmpty(target, message, detail) {
    const element = typeof target === 'string' ? document.getElementById(target) : target;
    if (!element) return;
    element.innerHTML = '<div class="empty-state"><span class="empty-symbol" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 7.5h14M7 7.5V19h10V7.5M9.5 7.5V5h5v2.5"/><path d="M10 11v4M14 11v4"/></svg></span><strong>' + escapeHTML(message || 'Belum ada data') + '</strong>' + (detail ? '<span>' + escapeHTML(detail) + '</span>' : '') + '</div>';
  }

  async function checkSession() {
    if (!localStorage.getItem(TOKEN_KEY)) {
      redirectToLogin();
      throw new ApiError('Sesi tidak ditemukan.', 401, null);
    }
    // Setiap halaman internal memvalidasi token melalui endpoint sesi backend.
    return request('/api/auth/me', { method: 'GET' });
  }

  window.API = {
    request: request,
    login: function (email, password) {
      return request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: email, password: password }) });
    },
    checkSession: checkSession,
    logout: redirectToLogin,
    tokenKey: TOKEN_KEY,
    emailKey: EMAIL_KEY,
    ApiError: ApiError
  };

  window.UI = {
    formatNumber: formatNumber,
    formatCurrency: formatCurrency,
    formatPlain: formatPlain,
    formatCriterionValue: formatCriterionValue,
    escapeHTML: escapeHTML,
    setAlert: setAlert,
    showToast: showToast,
    showEmpty: showEmpty
  };
})();
