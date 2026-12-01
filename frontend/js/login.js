/* Mengelola login dan perpindahan ke dashboard setelah autentikasi berhasil. */
(function () {
  'use strict';

  const form = document.getElementById('login-form');
  const message = document.getElementById('login-message');
  const submitButton = form.querySelector('button[type="submit"]');

  // Email dari form "Mulai analisis" di landing page (login.html?email=...)
  const prefill = new URLSearchParams(location.search).get('email');
  if (prefill) {
    form.elements.email.value = prefill;
    window.setTimeout(function () { form.elements.password.focus(); }, 30);
  }

  function showMessage(text) {
    message.textContent = text;
    message.hidden = !text;
  }

  // Jika token lama masih berlaku, pengguna dapat langsung kembali ke dashboard.
  if (localStorage.getItem(window.API.tokenKey)) {
    window.API.checkSession().then(function () {
      location.replace('/pages/dashboard.html');
    }).catch(function () { /* Token kedaluwarsa dibersihkan oleh api.js. */ });
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    showMessage('');
    if (!form.reportValidity()) return;

    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    submitButton.disabled = true;
    submitButton.innerHTML = '<span class="button-spinner" aria-hidden="true"></span><span>Memeriksa akun…</span>';

    try {
      const result = await window.API.login(email, password);
      if (!result || !result.token) throw new Error('Respons login tidak memuat token. Silakan hubungi pengelola sistem.');
      localStorage.setItem(window.API.tokenKey, result.token);
      if (result.email) localStorage.setItem(window.API.emailKey, result.email);
      location.assign('/pages/dashboard.html');
    } catch (error) {
      showMessage(error.message || 'Login gagal. Periksa kembali email dan kata sandi Anda.');
      submitButton.disabled = false;
      submitButton.innerHTML = '<span>Masuk</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    }
  });
})();
