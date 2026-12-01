/* Interaksi landing page: loader, progress gulir, nav, reveal, slider fitur, parallax hero, hitung angka. */
(function () {
  'use strict';

  const $ = function (selector) { return document.querySelector(selector); };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Loader ----------
  const loader = $('#loader');
  const bar = $('#loaderBar');
  let loaded = 0;
  const tick = window.setInterval(function () {
    loaded = Math.min(loaded + Math.random() * 28, 92);
    if (bar) bar.style.width = loaded + '%';
  }, 120);

  function finishLoading() {
    window.clearInterval(tick);
    if (bar) bar.style.width = '100%';
    window.setTimeout(function () {
      if (loader) loader.classList.add('hide');
      document.body.classList.add('is-ready');
    }, reduceMotion ? 0 : 350);
  }
  if (document.readyState === 'complete') finishLoading();
  else window.addEventListener('load', finishLoading);
  window.setTimeout(finishLoading, 2500); // pengaman bila font lambat

  // ---------- Progress & nav ----------
  const progress = $('#progress');
  const nav = $('#mainNav');
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Menu mobile ----------
  const burger = $('#burger');
  const links = $('#navLinks');
  if (burger && links) {
    burger.addEventListener('click', function () {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open));
      links.classList.toggle('open', open);
    });
    links.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        burger.setAttribute('aria-expanded', 'false');
        links.classList.remove('open');
      }
    });
  }

  // ---------- Reveal saat gulir + hitung angka ----------
  function countUp(element) {
    const target = Number(element.dataset.count) || 0;
    const suffix = element.dataset.suffix || '';
    if (reduceMotion) { element.textContent = target + suffix; return; }
    const start = performance.now();
    const duration = 1200;
    (function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      element.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    })(start);
  }

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        const counter = entry.target.querySelector('[data-count]');
        if (counter) countUp(counter);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add('visible'); });
  }

  // ---------- Slider fitur ----------
  const track = $('#sigTrack');
  function slide(direction) {
    if (!track) return;
    const card = track.querySelector('.l-card');
    const step = card ? card.getBoundingClientRect().width + 18 : 260;
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  }
  const prev = $('#sigPrev');
  const next = $('#sigNext');
  if (prev) prev.addEventListener('click', function () { slide(-1); });
  if (next) next.addEventListener('click', function () { slide(1); });

  // ---------- Parallax ringan di hero ----------
  const stage = $('#heroStage');
  if (stage && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    const layers = stage.querySelectorAll('[data-depth]');
    stage.parentElement.addEventListener('mousemove', function (event) {
      const rect = stage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      layers.forEach(function (layer) {
        const depth = Number(layer.dataset.depth) || 1;
        layer.style.transform = 'translate(' + (x * 22 * depth) + 'px,' + (y * 22 * depth) + 'px)';
      });
    });
    stage.parentElement.addEventListener('mouseleave', function () {
      layers.forEach(function (layer) { layer.style.transform = ''; });
    });
  }
})();
