/* ==========================================================================
   METAL FORCE — Interfaz (header, menú móvil, reloj)
   ========================================================================== */
window.MetalForce = window.MetalForce || {};

(function (MF) {
  'use strict';

  /* ---------- Header: fondo sólido al hacer scroll ---------- */
  MF.initHeader = function () {
    const header = document.getElementById('header');
    if (!header) return;
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  };

  /* ---------- Menú móvil (hamburguesa) ---------- */
  MF.initMobileMenu = function () {
    const burger = document.getElementById('burger');
    const mnav = document.getElementById('mobileNav');
    if (!burger || !mnav) return;

    const toggle = (open) => {
      burger.classList.toggle('open', open);
      mnav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };

    burger.addEventListener('click', () => toggle(!mnav.classList.contains('open')));
    mnav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggle(false)));
  };

  /* ---------- Reloj en vivo (header y footer) + año del copyright ---------- */
  MF.initClock = function () {
    const c1 = document.getElementById('clock');
    const c2 = document.getElementById('clock2');
    const pad = n => String(n).padStart(2, '0');

    const tick = () => {
      const d = new Date();
      if (c1) c1.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
      if (c2) c2.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
    tick();
    setInterval(tick, 1000);

    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
  };
})(window.MetalForce);
