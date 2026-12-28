/* ==========================================================================
   IRON CORE — Punto de entrada
   --------------------------------------------------------------------------
   Orden de carga (todos con defer, en index.html):
     1. js/ui.js          → header, menú móvil, reloj
     2. js/animations.js  → revelado, contadores, timeline, fallback imágenes
     3. js/main.js        → este archivo: inicializa todo
   Se usan scripts clásicos (no módulos ES) para que la página funcione
   también al abrir index.html directamente desde el disco (file://).
   ========================================================================== */
window.IronCore = window.IronCore || {};

(function (MF) {
  'use strict';

  /* ---------- Utilidad compartida: preferencia de movimiento reducido ---------- */
  MF.prefersReducedMotion = function () {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };

  /* ---------- Inicialización ---------- */
  MF.initHeader();
  MF.initMobileMenu();
  MF.initClock();
  MF.initReveal();
  MF.initCounters();
  MF.initTimeline();
  MF.initImageFallback();
  MF.initGalleryWhatsApp();
  MF.initLogoSparks();
})(window.IronCore);
