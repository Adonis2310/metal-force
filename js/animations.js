/* ==========================================================================
   METAL FORCE — Animaciones de scroll
   (revelado, contadores, timeline de proceso, fallback de imágenes)
   ========================================================================== */
window.MetalForce = window.MetalForce || {};

(function (MF) {
  'use strict';

  /* ---------- Revelado al hacer scroll (fade / slide / glitch) ---------- */
  MF.initReveal = function () {
    // En celular (una columna) no se escalona y se revela apenas el elemento asoma en
    // pantalla: la animación se ve, pero rápida, sin huecos vacíos al hacer scroll
    const mobile = window.matchMedia('(max-width: 640px)').matches;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;

        // Escalonar elementos hermanos dentro de las grillas
        const parent = el.parentElement;
        const sibs = [...parent.children].filter(c => c.classList.contains('reveal'));
        const i = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = (!mobile && parent.matches('.svc-grid,.gal-grid,.stats__grid') ? i * 90 : 0) + 'ms';

        // Retraso progresivo para cada palabra con efecto glitch
        el.querySelectorAll('.rg').forEach((r, k) => r.style.animationDelay = (k * 120) + 'ms');

        el.classList.add('in');
        io.unobserve(el);
      });
    }, mobile ? { threshold: 0, rootMargin: '0px 0px -8% 0px' }
              : { threshold: .15, rootMargin: '0px 0px -60px 0px' });

    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  };

  /* ---------- Contadores animados de estadísticas ---------- */
  MF.initCounters = function () {
    const reduce = MF.prefersReducedMotion();
    const fmt = new Intl.NumberFormat('es-MX');

    const countIO = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target, target = +el.dataset.count, dur = 2000, t0 = performance.now();

        const step = (t) => {
          const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 4);
          el.textContent = fmt.format(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(step);
        };

        if (reduce) el.textContent = fmt.format(target);
        else requestAnimationFrame(step);
        countIO.unobserve(el);
      });
    }, { threshold: .5 });

    document.querySelectorAll('[data-count]').forEach(el => countIO.observe(el));
  };

  /* ---------- Timeline de proceso: línea de progreso + pasos activos ---------- */
  MF.initTimeline = function () {
    const tl = document.getElementById('timeline');
    const fill = document.getElementById('timelineFill');
    if (!tl || !fill) return;
    const steps = [...tl.querySelectorAll('.step')];

    const update = () => {
      const r = tl.getBoundingClientRect(), vh = window.innerHeight, mid = vh * 0.55;
      const total = r.height - 16;
      const prog = Math.min(total, Math.max(0, mid - r.top - 8));
      fill.style.height = prog + 'px';
      steps.forEach(s => s.classList.toggle('active', s.getBoundingClientRect().top + 20 < mid));
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  };

  /* ---------- Fallback de imágenes (deja el degradado oscuro si fallan) ---------- */
  MF.initImageFallback = function () {
    document.querySelectorAll('img').forEach(img =>
      img.addEventListener('error', () => img.style.opacity = 0));
  };
})(window.MetalForce);
