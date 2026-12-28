/* ==========================================================================
   IRON CORE — Interfaz (header, menú móvil, reloj)
   ========================================================================== */
window.IronCore = window.IronCore || {};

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

  /* ---------- Logo: chispas de soldadura reales (canvas) ----------
     Mientras la chispa del logo recorre el nombre (animación CSS weldSpark), se lee su
     posición y se lanzan chispas finas hacia abajo y a los lados: caen con gravedad,
     dejan estela en la dirección del movimiento y se enfrían (blanco → amarillo →
     naranja → rojo) hasta apagarse. */
  MF.initLogoSparks = function () {
    const text = document.querySelector('.header .logo__text');
    const canvas = text && text.querySelector('.logo__fx');
    if (!canvas || MF.prefersReducedMotion()) { if (canvas) canvas.remove(); return; }

    const ctx = canvas.getContext('2d');
    const OX = 60, OY = 10;                       // desplazamiento del canvas respecto al texto (ver CSS)
    const G = 1400;                               // gravedad (px/s²)
    let W = 0, H = 0, parts = [], last = 0, prevX = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rand = (a, b) => a + Math.random() * (b - a);

    const emit = (x, y, n) => {
      for (let i = 0; i < n; i++) {
        // ángulo: sobre todo hacia abajo, con algunas que salen a los lados y hacia arriba
        const a = Math.random() < .8 ? rand(Math.PI * .1, Math.PI * .9) : rand(-Math.PI * .15, Math.PI * 1.15);
        const v = rand(90, 330);
        const life = rand(.25, .75);
        parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - rand(0, 60), life, age: 0, w: rand(.6, 1.5) });
      }
    };

    // color según "temperatura": 1 = recién salida (blanca), 0 = apagándose (roja)
    const color = (t, alpha) => {
      const r = 255, g = Math.round(80 + 175 * Math.min(1, t * 1.3)), b = Math.round(40 + 200 * Math.max(0, t - .55) / .45);
      return `rgba(${r},${g},${b},${alpha})`;
    };

    const frame = (now) => {
      const dt = Math.min(.033, (now - (last || now)) / 1000); last = now;

      // posición y estado actuales de la chispa principal (pseudo-elemento ::before)
      const cs = getComputedStyle(text, '::before');
      const op = parseFloat(cs.opacity), left = parseFloat(cs.left);
      if (op > .6 && !isNaN(left)) {
        const x = left + OX, y = text.offsetHeight + 4 + OY;
        // varias por cuadro, con ráfagas ocasionales; repartidas en el tramo recorrido
        const n = (Math.random() < .12 ? 10 : 2) + Math.floor(Math.random() * 3);
        const from = prevX == null ? x : prevX;
        for (let k = 0; k < n; k++) emit(from + (x - from) * Math.random(), y + rand(-1.5, 1.5), 1);
        prevX = x;
      } else prevX = null;

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      parts = parts.filter(p => {
        p.age += dt;
        if (p.age >= p.life || p.y > H + 10) return false;
        p.vx *= .985; p.vy = p.vy * .985 + G * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const t = 1 - p.age / p.life;                    // temperatura restante
        const k = .022 + .018 * t;                       // largo de la estela según velocidad
        const tx = p.x - p.vx * k, ty = p.y - p.vy * k;
        // halo
        ctx.strokeStyle = color(t * .8, .22 * t);
        ctx.lineWidth = p.w * 3.2;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x, p.y); ctx.stroke();
        // núcleo brillante
        ctx.strokeStyle = color(t, Math.min(1, .35 + t));
        ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x, p.y); ctx.stroke();
        return true;
      });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  /* ---------- Galería: cada foto abre WhatsApp con su propio mensaje ----------
     WhatsApp no permite adjuntar imágenes desde un enlace web (wa.me solo
     acepta texto), así que el mensaje incluye el enlace directo a la foto.
     El enlace solo se agrega cuando el sitio está publicado (http/https). */
  MF.WHATSAPP = '50684285544';

  MF.initGalleryWhatsApp = function () {
    document.querySelectorAll('.gal[data-wa]').forEach(fig => {
      const open = () => {
        let text = fig.dataset.wa;
        const img = fig.querySelector('img');
        if (img && /^https?:$/.test(location.protocol)) {
          text += '\n\nFoto: ' + new URL(img.getAttribute('src'), location.href).href;
        }
        window.open(`https://wa.me/${MF.WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      };

      fig.setAttribute('role', 'link');
      fig.setAttribute('tabindex', '0');
      fig.addEventListener('click', open);
      fig.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
  };
})(window.IronCore);
