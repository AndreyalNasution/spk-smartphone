/* Menyediakan navigasi bersama dan validasi sesi untuk halaman internal. */
(function () {
  'use strict';

  const iconPaths = {
    dashboard: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.8"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/>',
    smartphone: '<rect x="6" y="2.8" width="12" height="18.4" rx="2.4"/><path d="M10 17.8h4"/>',
    criteria: '<path d="M4 5.5h16M4 12h16M4 18.5h16"/><circle cx="8" cy="5.5" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="18.5" r="2"/>',
    score: '<path d="M4 19.5V11M10 19.5V5M16 19.5v-7M22 19.5H2"/><path d="m3 8 5-4 5 5 7-6"/>',
    ranking: '<path d="M8 5h12M8 12h12M8 19h12"/><path d="M3 5h.01M3 12h.01M3 19h.01"/><path d="m3 5 1 1 2-2"/>',
    calculation: '<path d="M7 3.5h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z"/><path d="M8.5 7.5h7M8.5 11.5h2M14 11.5h2M8.5 15.5h2M14 15.5h2"/>'
  };

  const navItems = [
    { key: 'dashboard', label: 'Ringkasan', href: './dashboard.html' },
    { key: 'smartphone', label: 'Data smartphone', href: './smartphone.html' },
    { key: 'kriteria', label: 'Data kriteria', href: './kriteria.html', icon: 'criteria' },
    { key: 'penilaian', label: 'Penilaian', href: './penilaian.html', icon: 'score' },
    { key: 'ranking', label: 'Hasil ranking', href: './ranking.html', icon: 'ranking' },
    { key: 'perhitungan', label: 'Detail perhitungan', href: './perhitungan.html', icon: 'calculation' }
  ];

  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + iconPaths[name] + '</svg>';
  }

  function renderLayout() {
    const currentPage = document.body.dataset.page || '';
    const sidebar = document.getElementById('sidebar');
    const topbar = document.getElementById('topbar');
    if (!sidebar || !topbar) return;

    sidebar.innerHTML = '<div class="sidebar-inner">' +
      '<a class="sidebar-brand" href="./dashboard.html" aria-label="Nalar SAW, ringkasan"><span class="brand-mark"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 21l6 6 12-14"/></svg></span><span><strong>Nalar</strong><small>SPK SMARTPHONE</small></span></a>' +
      '<div class="nav-caption">MENU UTAMA</div><nav class="primary-nav" aria-label="Navigasi utama">' +
      navItems.map(function (item) {
        const active = currentPage === item.key;
        return '<a class="nav-link' + (active ? ' is-active' : '') + '" href="' + item.href + '"' + (active ? ' aria-current="page"' : '') + '>' + icon(item.icon || item.key) + '<span>' + item.label + '</span>' + (active ? '<i class="nav-current" aria-hidden="true"></i>' : '') + '</a>';
      }).join('') + '</nav>' +
      '<div class="sidebar-bottom"><div class="sidebar-note"><span class="sidebar-note-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5c0 4.4 2.8 7.6 7 10 4.2-2.4 7-5.6 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg></span><span><strong>Analisis transparan</strong><small>Keputusan berbasis kriteria</small></span></div><a class="sidebar-logout" href="../index.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z"/></svg><span>Beranda</span></a><a class="sidebar-logout" href="#keluar" id="logout-button">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10M14 8l4 4-4 4M18 12H9"/></svg><span>Keluar</span></a><p class="sidebar-version">Sistem Pendukung Keputusan</p></div></div>';

    topbar.innerHTML = '<button class="mobile-menu-toggle" id="mobile-menu-toggle" type="button" aria-label="Buka navigasi" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><div class="topbar-context"><span class="topbar-dot"></span><span>Ruang analisis</span></div><div class="topbar-user"><span class="user-avatar" aria-hidden="true">N</span><span class="user-meta"><strong id="user-email">Memeriksa sesi…</strong><small>Pengelola</small></span></div>';

    const logout = document.getElementById('logout-button');
    logout.addEventListener('click', function (event) {
      event.preventDefault();
      window.API.logout();
    });

    const toggle = document.getElementById('mobile-menu-toggle');
    toggle.addEventListener('click', function () {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      sidebar.classList.toggle('sidebar-open', !expanded);
      document.body.classList.toggle('menu-open', !expanded);
    });

    document.addEventListener('click', function (event) {
      if (window.innerWidth <= 760 && sidebar.classList.contains('sidebar-open') && !sidebar.contains(event.target) && !toggle.contains(event.target)) {
        sidebar.classList.remove('sidebar-open');
        document.body.classList.remove('menu-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    window.API.checkSession().then(function (user) {
      const email = user && user.email ? user.email : (localStorage.getItem(window.API.emailKey) || 'Pengelola');
      const label = document.getElementById('user-email');
      if (label) label.textContent = email;
      const avatar = document.querySelector('.user-avatar');
      if (avatar && email) avatar.textContent = String(email).trim().charAt(0).toUpperCase();
    }).catch(function (error) {
      if (!(error && error.status === 401)) window.UI.showToast(error.message || 'Sesi tidak dapat diperiksa.', 'error');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderLayout);
  else renderLayout();
})();
