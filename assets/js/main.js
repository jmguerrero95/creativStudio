/* ==========================================================================
   CreativStudio — Interactive 3D Sculptures & Editorial Interactions
   ========================================================================== */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '573208246257';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. Footer Year & Header Scroll State
     ------------------------------------------------------------------------ */
  const footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  const header = document.getElementById('site-header');
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 14);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     2. Below-the-Fold Reveal & Active Nav Scroll-Spy
     ------------------------------------------------------------------------ */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach((el) => io.observe(el));

    // Also reveal any element skipped during very fast scroll or anchor jumps
    const revealPassed = () => {
      reveals.forEach((el) => {
        if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top < window.innerHeight + 40) {
          el.classList.add('is-visible');
          io.unobserve(el);
        }
      });
    };
    window.addEventListener('scroll', revealPassed, { passive: true });
    revealPassed();
  }

  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    const map = navLinks
      .map((link) => {
        const el = document.getElementById(link.getAttribute('href').slice(1));
        return el ? { link, el } : null;
      })
      .filter(Boolean);
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          map.forEach(({ link, el }) => link.classList.toggle('is-current', el.id === entry.target.id));
        });
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
    );
    map.forEach(({ el }) => spy.observe(el));
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Overlay
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  function setMobileMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('lock-scroll', open);
    if (!open) menuToggle.focus();
  }
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => setMobileMenu(!mobileMenu.classList.contains('is-open')));
    mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMobileMenu(false)));
  }

  /* ------------------------------------------------------------------------
     4. Creative 60fps Animated 3D Brand Logo (#hero-logo-motion)
        Real CreativStudio emblem: extruded obsidian < > brackets +
        16-facet low-poly amber/gold crystal star + electric cyan lightning bolt
        + orbiting 3D diamond sparks + click/tap spring pulse
     ------------------------------------------------------------------------ */
  const logoCanvas = document.getElementById('hero-logo-motion');
  if (logoCanvas && logoCanvas.getContext) {
    const ctx = logoCanvas.getContext('2d');
    const wrap = logoCanvas.parentElement;
    let w = 540, h = 440, dpr = 1;
    let t = 0.8;
    let pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let hovered = false;
    let hoverMix = 0;
    let pulse = 0;
    let visible = true;
    let raf = null;

    function sizeLogoCanvas() {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(220, Math.round(rect.width));
      h = Math.max(180, Math.round(rect.height));
      logoCanvas.width = w * dpr;
      logoCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawLogo();
    }

    // 3D rotation helper around Y (yaw) and X (pitch)
    function rot3(p, yaw, pitch) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cx = Math.cos(pitch), sx = Math.sin(pitch);
      const x1 = p[0] * cy + p[2] * sy;
      const z1 = -p[0] * sy + p[2] * cy;
      const y2 = p[1] * cx - z1 * sx;
      const z2 = p[1] * sx + z1 * cx;
      return [x1, y2, z2];
    }

    function proj(p, cx, cy, unit) {
      const persp = 4.8 / (4.8 - p[2] * 0.55);
      return [cx + p[0] * unit * persp, cy + p[1] * unit * persp, p[2]];
    }

    function normalize3(v) {
      const len = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / len, v[1] / len, v[2] / len];
    }

    function drawPoly(pts, fill, stroke, lw = 0.6) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
    }

    // Draw extruded 3D bracket (< or >) faithful to user's real emblem
    function drawBracket(dir, spread, yaw, pitch, cx, cy, unit, depth) {
      // Base polygon for right bracket ">" (mirror X by dir = -1 for "<")
      const basePts = [
        [0.46 + spread, -0.58],
        [0.80 + spread, -0.58],
        [1.46 + spread, 0.0],
        [0.80 + spread, 0.58],
        [0.46 + spread, 0.58],
        [1.04 + spread, 0.0],
      ].map(([x, y]) => [x * dir, y]);

      const front = basePts.map(([x, y]) => proj(rot3([x, y, depth], yaw, pitch), cx, cy, unit));
      const back = basePts.map(([x, y]) => proj(rot3([x, y, -depth], yaw, pitch), cx, cy, unit));

      // Extruded side faces
      for (let i = 0; i < basePts.length; i++) {
        const j = (i + 1) % basePts.length;
        const sideZ = (front[i][2] + back[j][2]) * 0.5;
        const shade = sideZ > 0 ? '#242938' : '#181C26';
        drawPoly([front[i], front[j], back[j], back[i]], shade, 'rgba(255,255,255,0.06)', 0.5);
      }

      // Main obsidian front face with subtle satin gradient
      const xs = front.map((p) => p[0]);
      const ys = front.map((p) => p[1]);
      const g = ctx.createLinearGradient(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
      g.addColorStop(0, '#1B1E26');
      g.addColorStop(0.55, '#0D0E12');
      g.addColorStop(1, '#1E2330');
      drawPoly(front, g, 'rgba(255,255,255,0.14)', 0.8);
    }

    // Build 3D low-poly 4-point faceted crystal star matching the logo
    function drawCrystalStar(cx, cy, unit, yaw, pitch, liftY, pulseGlow) {
      const rTip = 0.98;
      const rMid = 0.34;
      const rSide = 0.84;
      const zPeak = 0.36;
      const ring = [
        [0, -rTip, 0],
        [rMid * 0.82, -rMid * 0.82, 0.04],
        [rSide, 0, 0],
        [rMid * 0.82, rMid * 0.82, 0.04],
        [0, rTip, 0],
        [-rMid * 0.82, rMid * 0.82, 0.04],
        [-rSide, 0, 0],
        [-rMid * 0.82, -rMid * 0.82, 0.04],
      ];
      const apexF = [0, 0, zPeak];
      const apexB = [0, 0, -zPeak * 0.72];

      const light = normalize3([-0.42 + Math.sin(t * 0.9) * 0.32, -0.58 + Math.cos(t * 0.7) * 0.16, 0.78]);
      const rRing = ring.map((p) => {
        const r = rot3(p, yaw, pitch);
        return [r[0], r[1] + liftY, r[2]];
      });
      const rApexF = (() => { const r = rot3(apexF, yaw, pitch); return [r[0], r[1] + liftY, r[2]]; })();
      const rApexB = (() => { const r = rot3(apexB, yaw, pitch); return [r[0], r[1] + liftY, r[2]]; })();

      // Soft crystal warmth halo on pure white canvas
      const halo = ctx.createRadialGradient(cx, cy + liftY * unit, unit * 0.15, cx, cy + liftY * unit, unit * 1.15);
      halo.addColorStop(0, `rgba(255, 140, 0, ${(0.18 + pulseGlow * 0.16).toFixed(3)})`);
      halo.addColorStop(0.55, `rgba(0, 229, 255, ${(0.06 + pulseGlow * 0.1).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy + liftY * unit, unit * 1.15, 0, Math.PI * 2);
      ctx.fill();

      const faces = [];
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8;
        faces.push([rApexF, rRing[i], rRing[j], i, true]);
        faces.push([rApexB, rRing[j], rRing[i], i, false]);
      }

      const shaded = faces.map(([a, b, c, idx, isFront]) => {
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;
        const n = normalize3([nx, ny, nz]);
        const dot = Math.max(0, n[0] * light[0] + n[1] * light[1] + n[2] * light[2]);
        const spec = Math.pow(Math.max(0, dot), 6) * 0.35 + pulseGlow * 0.25;
        const depth = (a[2] + b[2] + c[2]) / 3;
        return { pts: [proj(a, cx, cy, unit), proj(b, cx, cy, unit), proj(c, cx, cy, unit)], dot, spec, depth, idx, isFront };
      }).sort((f1, f2) => f1.depth - f2.depth);

      shaded.forEach((f) => {
        if (f.pts[0][2] < -0.5 && !f.isFront) return;
        const l = Math.min(1, 0.36 + f.dot * 0.62 + f.spec);
        // Faceted palette faithful to the user's real orange-amber crystal
        const r = Math.round(218 + l * 37);
        const g = Math.round(74 + l * 145 + (f.idx % 2 === 0 ? 18 : -8));
        const b = Math.round(6 + Math.pow(l, 2.2) * 95);
        const color = `rgb(${Math.min(255, r)},${Math.min(238, Math.max(40, g))},${Math.min(120, b)})`;
        drawPoly(f.pts, color, 'rgba(255, 224, 150, 0.24)', 0.65);
      });

      // Signature diagonal electric cyan lightning bolt cutting through the crystal
      const bolt3 = [
        [0.26, -0.44, zPeak * 0.88],
        [-0.22, 0.04, zPeak * 1.02],
        [0.01, 0.04, zPeak * 1.06],
        [-0.14, 0.48, zPeak * 0.84],
        [0.28, -0.06, zPeak * 1.0],
        [0.06, -0.06, zPeak * 1.05],
      ].map((p) => {
        const r = rot3(p, yaw, pitch);
        return proj([r[0], r[1] + liftY, r[2]], cx, cy, unit);
      });

      ctx.save();
      ctx.shadowColor = '#00E5FF';
      ctx.shadowBlur = 14 + pulseGlow * 18;
      const sweep = (Math.sin(t * 2.2) + 1) * 0.5;
      const boltG = ctx.createLinearGradient(bolt3[0][0], bolt3[0][1], bolt3[3][0], bolt3[3][1]);
      boltG.addColorStop(0, '#00C8F5');
      boltG.addColorStop(Math.max(0.05, Math.min(0.95, sweep)), '#E0FFFF');
      boltG.addColorStop(1, '#00B8E6');
      drawPoly(bolt3, boltG, 'rgba(255,255,255,0.75)', 0.7);
      ctx.restore();
    }

    function drawSpark(x, y, size, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size * 0.65, y);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size * 0.65, y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawLogo() {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.49;
      const unit = Math.min(w, h) * 0.31;

      const yaw = pointer.x * 0.34 + Math.sin(t * 0.62) * 0.16;
      const pitch = pointer.y * 0.24 + Math.cos(t * 0.48) * 0.09;
      const liftY = Math.sin(t * 1.15) * 0.045;
      const breathe = (Math.sin(t * 1.1) + 1) * 0.025;
      const spread = breathe + hoverMix * 0.11 + pulse * 0.22;

      // Grounded soft studio shadow on pure white
      const shY = cy + unit * 1.24;
      const shW = unit * (1.28 + spread * 0.3 - liftY * 0.5);
      const shG = ctx.createRadialGradient(cx, shY, 4, cx, shY, shW);
      shG.addColorStop(0, 'rgba(13, 14, 18, 0.11)');
      shG.addColorStop(0.6, 'rgba(13, 14, 18, 0.03)');
      shG.addColorStop(1, 'rgba(13, 14, 18, 0)');
      ctx.fillStyle = shG;
      ctx.beginPath();
      ctx.ellipse(cx, shY, shW, unit * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Delicate editorial orbital ring
      ctx.save();
      ctx.strokeStyle = 'rgba(13, 14, 18, 0.065)';
      ctx.lineWidth = 1;
      ctx.translate(cx, cy);
      ctx.rotate(-0.14 + pointer.x * 0.08);
      ctx.beginPath();
      ctx.ellipse(0, 0, unit * 1.62, unit * 0.58, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Orbiting geometric crystal sparks (true Z-depth sort)
      const sparks = [0, 1, 2, 3].map((i) => {
        const ang = t * (0.7 + i * 0.12) + i * (Math.PI / 2);
        const rx = 1.56 + (i % 2) * 0.12 + pulse * 0.28;
        const p3 = rot3([Math.cos(ang) * rx, Math.sin(ang * 1.4) * 0.42, Math.sin(ang) * rx * 0.65], yaw * 0.4, pitch * 0.5);
        const s2 = proj(p3, cx, cy, unit);
        return { x: s2[0], y: s2[1], z: p3[2], color: i % 2 === 0 ? '#00D4FF' : '#FF8F00', size: unit * (i % 2 === 0 ? 0.075 : 0.06) };
      });

      // Back sparks
      sparks.filter((s) => s.z < 0).forEach((s) => drawSpark(s.x, s.y, s.size, s.color, 0.55));

      // Extruded 3D obsidian brackets < and >
      const depth = 0.085;
      drawBracket(-1, spread, yaw, pitch, cx, cy, unit, depth);
      drawBracket(1, spread, yaw, pitch, cx, cy, unit, depth);

      // Center 3D faceted orange crystal star + electric cyan lightning bolt
      drawCrystalStar(cx, cy, unit, yaw * 1.25, pitch * 1.25, liftY, pulse);

      // Front sparks
      sparks.filter((s) => s.z >= 0).forEach((s) => drawSpark(s.x, s.y, s.size * 1.15, s.color, 0.92));

      // Click/tap shockwave ring
      if (pulse > 0.02) {
        ctx.save();
        ctx.strokeStyle = `rgba(0, 229, 255, ${(pulse * 0.45).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, unit * (0.55 + (1 - pulse) * 1.35), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    function tickLogo() {
      if (!visible || document.hidden) { raf = null; return; }
      t += 0.016;
      pointer.x += (pointer.tx - pointer.x) * 0.07;
      pointer.y += (pointer.ty - pointer.y) * 0.07;
      hoverMix += ((hovered ? 1 : 0) - hoverMix) * 0.09;
      pulse *= 0.91;
      drawLogo();
      raf = requestAnimationFrame(tickLogo);
    }

    if (isFinePointer && !prefersReducedMotion) {
      document.getElementById('inicio')?.addEventListener('pointermove', (e) => {
        pointer.tx = (e.clientX / window.innerWidth - 0.5) * 1.6;
        pointer.ty = (e.clientY / window.innerHeight - 0.5) * 1.4;
      }, { passive: true });
      logoCanvas.addEventListener('pointerenter', () => { hovered = true; });
      logoCanvas.addEventListener('pointerleave', () => { hovered = false; });
    }

    logoCanvas.addEventListener('click', () => {
      pulse = 1;
      if (!prefersReducedMotion && !raf) raf = requestAnimationFrame(tickLogo);
      else drawLogo();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !prefersReducedMotion && !raf) raf = requestAnimationFrame(tickLogo);
      }, { threshold: 0.01 }).observe(logoCanvas);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && visible && !prefersReducedMotion && !raf) raf = requestAnimationFrame(tickLogo);
    });

    window.addEventListener('resize', sizeLogoCanvas, { passive: true });
    sizeLogoCanvas();
    if (!prefersReducedMotion) raf = requestAnimationFrame(tickLogo);
  }

  /* ------------------------------------------------------------------------
     6. Hero Spotlight Project Switcher (Uncropped Color-Matte)
     ------------------------------------------------------------------------ */
  const HERO_DATA = [
    { matte: 'aliso', url: 'https://jmguerrero95.github.io/Aliso-glamping/', aria: 'Abrir ALISO Glamping en vivo' },
    { matte: 'aurea', url: 'https://jmguerrero95.github.io/odontologia-aurea-dental/', aria: 'Abrir Aurea Dental en vivo' },
    { matte: 'sanlucas', url: 'https://jmguerrero95.github.io/HospVeterinaria-sanlucas/', aria: 'Abrir Hospital Veterinario San Lucas en vivo' },
    { matte: 'soliva', url: 'https://jmguerrero95.github.io/soliva-spa/', aria: 'Abrir SÓLIVA Casa Termal y Spa en vivo' },
  ];
  const heroSpotlight = document.getElementById('hero-spotlight');
  const heroStageLink = document.getElementById('hero-stage-link');
  const heroOpenLink = document.getElementById('hero-open-link');
  const heroTabs = Array.from(document.querySelectorAll('[data-hero-tab]'));
  const heroSlides = Array.from(document.querySelectorAll('[data-hero-slide]'));

  let hIdx = 0;
  let hTimer = null;
  let hPaused = false;

  function setHeroSlide(i) {
    const d = HERO_DATA[i];
    if (!d) return;
    hIdx = i;
    if (heroSpotlight) heroSpotlight.dataset.matte = d.matte;
    if (heroStageLink) { heroStageLink.href = d.url; heroStageLink.setAttribute('aria-label', d.aria); }
    if (heroOpenLink) heroOpenLink.href = d.url;
    heroSlides.forEach((s) => s.classList.toggle('is-active', Number(s.dataset.heroSlide) === i));
    heroTabs.forEach((b) => {
      const act = Number(b.dataset.heroTab) === i;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-pressed', String(act));
    });
  }

  heroTabs.forEach((b) => b.addEventListener('click', () => {
    hPaused = true;
    if (hTimer) { clearInterval(hTimer); hTimer = null; }
    setHeroSlide(Number(b.dataset.heroTab));
  }));

  if (heroSpotlight && !prefersReducedMotion) {
    const startCycle = () => {
      if (hPaused || hTimer) return;
      hTimer = setInterval(() => { if (!document.hidden) setHeroSlide((hIdx + 1) % HERO_DATA.length); }, 5200);
    };
    const stopCycle = () => { if (hTimer) { clearInterval(hTimer); hTimer = null; } };
    heroSpotlight.addEventListener('mouseenter', stopCycle);
    heroSpotlight.addEventListener('mouseleave', startCycle);
    startCycle();
  }

  /* ------------------------------------------------------------------------
     7. Capabilities Clean Expandable List
     ------------------------------------------------------------------------ */
  const capRows = Array.from(document.querySelectorAll('.cap-row'));
  capRows.forEach((row) => {
    const btn = row.querySelector('.cap-trigger');
    btn?.addEventListener('click', () => {
      const willOpen = !row.classList.contains('is-open');
      capRows.forEach((r) => {
        r.classList.remove('is-open');
        r.querySelector('.cap-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        row.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     8. NoctuaFlow Full-Bleed Dynamic Carousel & Lightbox
     ------------------------------------------------------------------------ */
  const NOCTUA_SLIDES = [
    {
      src: 'assets/img/projects/noctuaflow-dashboard.webp',
      alt: 'Captura real del Panel del Dueño en NoctuaFlow con ventas netas, utilidad bruta y top productos',
      indexLabel: '01 / 07 · Panel del Dueño',
      title: 'Control financiero en vivo',
      desc: 'Ventas netas, utilidad bruta, costo COGS y curva horaria del turno en una sola vista.',
      isMobile: false,
    },
    {
      src: 'assets/img/projects/noctuaflow-mob-tables.webp',
      alt: 'Captura móvil real de Salón y Barra en NoctuaFlow desde el celular del mesero',
      indexLabel: '02 / 07 · App Mesero',
      title: 'Salón desde el celular',
      desc: 'Zonas, mesas libres u ocupadas y cuentas abiertas sin depender de un computador fijo.',
      isMobile: true,
    },
    {
      src: 'assets/img/projects/noctuaflow-mesas.webp',
      alt: 'Captura real del módulo de Salón y Barra en NoctuaFlow con mesas por zona y cuentas abiertas',
      indexLabel: '03 / 07 · Salón y Barra',
      title: 'Mesas, zonas y plano 2D',
      desc: 'Gestión de Salón Principal, Barra y VIP con unión de cuentas y botón de Barra Rápida.',
      isMobile: false,
    },
    {
      src: 'assets/img/projects/noctuaflow-taquilla.webp',
      alt: 'Captura real de Taquilla Express y Cover Consumible QR en NoctuaFlow',
      indexLabel: '04 / 07 · Taquilla Express',
      title: 'Cover consumible con QR',
      desc: 'Emisión de pases únicos con PDF instantáneo, control de aforo y promotores RRPP.',
      isMobile: false,
    },
    {
      src: 'assets/img/projects/noctuaflow-mob-order.webp',
      alt: 'Captura móvil real de Barra Rápida y toma de comandas en NoctuaFlow',
      indexLabel: '05 / 07 · Barra Rápida',
      title: 'Comandas al instante',
      desc: 'Toma de pedidos táctil por categoría con stock visible, pre-cuenta y cobro directo.',
      isMobile: true,
    },
    {
      src: 'assets/img/projects/noctuaflow-reportes.webp',
      alt: 'Captura real del módulo de Reportes y Rentabilidad en NoctuaFlow con margen bruto y recaudo por método',
      indexLabel: '06 / 07 · Reportes',
      title: 'Rentabilidad y recaudo real',
      desc: 'Margen bruto porcentual, cierre por Efectivo, Nequi o datáfono y ventas por categoría.',
      isMobile: false,
    },
    {
      src: 'assets/img/projects/noctuaflow-admin.webp',
      alt: 'Captura real de la consola Multi-Sede y Franquicias de NoctuaFlow',
      indexLabel: '07 / 07 · Multi-Sede',
      title: 'Consola de locales y franquicias',
      desc: 'Administración central de sedes, planes, módulos activos y credenciales en todo el país.',
      isMobile: false,
    },
  ];

  const nfTrack = document.getElementById('nf-carousel-track');
  const nfSection = document.getElementById('software');
  const nfCounter = document.getElementById('nf-counter');
  const nfProgress = document.getElementById('nf-progress-fill');
  const nfPrevBtn = document.getElementById('nf-prev');
  const nfNextBtn = document.getElementById('nf-next');
  const nfSlides = nfTrack ? Array.from(nfTrack.querySelectorAll('.nf-slide')) : [];

  const nfLb = document.getElementById('nf-lightbox');
  const nfLbImg = document.getElementById('nf-lb-img');
  const nfLbFig = document.getElementById('nf-lb-figure');
  const nfLbIndex = document.getElementById('nf-lb-index');
  const nfLbTitle = document.getElementById('nf-lb-title');
  const nfLbDesc = document.getElementById('nf-lb-desc');
  const nfLbClose = document.getElementById('nf-lb-close');
  const nfLbPrev = document.getElementById('nf-lb-prev');
  const nfLbNext = document.getElementById('nf-lb-next');

  let nfActiveIdx = 0;
  let nfScrollRaf = null;
  let nfUserTookControl = false;
  let nfIsHovered = false;
  let nfIsDragging = false;
  let nfInView = false;
  let nfDragDist = 0;
  let nfAutoTimer = null;
  let nfLbIdx = 0;
  let nfLbPrevFocus = null;

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function nfLeadPad() {
    if (!nfTrack) return 0;
    return parseFloat(getComputedStyle(nfTrack).paddingLeft) || 0;
  }

  function updateNfHud() {
    nfScrollRaf = null;
    if (!nfTrack || !nfSlides.length) return;
    const maxScroll = Math.max(1, nfTrack.scrollWidth - nfTrack.clientWidth);
    const ratio = Math.min(1, Math.max(0, nfTrack.scrollLeft / maxScroll));
    const minBar = 100 / nfSlides.length;
    if (nfProgress) nfProgress.style.width = `${(minBar + (100 - minBar) * ratio).toFixed(2)}%`;

    const lead = nfTrack.scrollLeft + nfLeadPad();
    let best = 0;
    let bestDist = Infinity;
    nfSlides.forEach((s, i) => {
      const dist = Math.abs(s.offsetLeft - lead);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    if (nfTrack.scrollLeft >= maxScroll - 8) best = nfSlides.length - 1;
    nfActiveIdx = best;
    if (nfCounter) nfCounter.textContent = `${pad2(best + 1)} / ${pad2(nfSlides.length)}`;
  }

  function scrollToNfSlide(idx) {
    if (!nfTrack || !nfSlides.length) return;
    const total = nfSlides.length;
    const target = ((idx % total) + total) % total;
    const slide = nfSlides[target];
    const maxScroll = Math.max(0, nfTrack.scrollWidth - nfTrack.clientWidth);
    const dest = target === total - 1
      ? maxScroll
      : Math.min(maxScroll, Math.max(0, slide.offsetLeft - nfLeadPad()));
    nfTrack.scrollTo({ left: dest, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    nfActiveIdx = target;
    if (nfCounter) nfCounter.textContent = `${pad2(target + 1)} / ${pad2(total)}`;
  }

  function stopNfAuto() {
    if (nfAutoTimer) {
      clearInterval(nfAutoTimer);
      nfAutoTimer = null;
    }
  }

  function takeNfControl() {
    nfUserTookControl = true;
    stopNfAuto();
  }

  function maybeStartNfAuto() {
    if (prefersReducedMotion || nfUserTookControl || !nfInView || nfIsHovered || nfIsDragging || (nfLb && !nfLb.hidden)) {
      return;
    }
    if (nfAutoTimer) return;
    nfAutoTimer = setInterval(() => {
      if (document.hidden || nfUserTookControl || !nfInView || nfIsHovered || nfIsDragging || (nfLb && !nfLb.hidden)) return;
      scrollToNfSlide(nfActiveIdx + 1);
    }, 5500);
  }

  if (nfTrack) {
    nfTrack.addEventListener('scroll', () => {
      if (!nfScrollRaf) nfScrollRaf = requestAnimationFrame(updateNfHud);
    }, { passive: true });

    nfTrack.addEventListener('pointerenter', () => { nfIsHovered = true; stopNfAuto(); });
    nfTrack.addEventListener('pointerleave', () => { nfIsHovered = false; maybeStartNfAuto(); });
    nfTrack.addEventListener('touchstart', takeNfControl, { passive: true });
    nfTrack.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) > 4) takeNfControl();
    }, { passive: true });

    nfTrack.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); takeNfControl(); scrollToNfSlide(nfActiveIdx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); takeNfControl(); scrollToNfSlide(nfActiveIdx - 1); }
    });

    if (isFinePointer) {
      let startX = 0;
      let startScroll = 0;
      let pointerActive = false;

      nfTrack.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        pointerActive = true;
        nfDragDist = 0;
        startX = e.clientX;
        startScroll = nfTrack.scrollLeft;
      });

      window.addEventListener('pointermove', (e) => {
        if (!pointerActive) return;
        const dx = e.clientX - startX;
        nfDragDist = Math.max(nfDragDist, Math.abs(dx));
        if (nfDragDist > 6 && !nfIsDragging) {
          nfIsDragging = true;
          nfTrack.classList.add('is-dragging');
          takeNfControl();
        }
        if (nfIsDragging) {
          nfTrack.scrollLeft = startScroll - dx;
        }
      });

      window.addEventListener('pointerup', () => {
        if (!pointerActive) return;
        pointerActive = false;
        if (nfIsDragging) {
          nfIsDragging = false;
          nfTrack.classList.remove('is-dragging');
        }
      });
    }

    nfPrevBtn?.addEventListener('click', () => { takeNfControl(); scrollToNfSlide(nfActiveIdx - 1); });
    nfNextBtn?.addEventListener('click', () => { takeNfControl(); scrollToNfSlide(nfActiveIdx + 1); });

    if (nfSection && 'IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        nfInView = entries[0].isIntersecting;
        if (nfInView) maybeStartNfAuto();
        else stopNfAuto();
      }, { threshold: 0.25 }).observe(nfSection);
    }

    window.addEventListener('resize', updateNfHud, { passive: true });
    updateNfHud();
  }

  function renderNfLightbox(idx) {
    const total = NOCTUA_SLIDES.length;
    nfLbIdx = ((idx % total) + total) % total;
    const item = NOCTUA_SLIDES[nfLbIdx];
    if (!item || !nfLbImg) return;
    nfLbImg.src = item.src;
    nfLbImg.alt = item.alt;
    nfLbFig?.classList.toggle('is-mobile', item.isMobile);
    if (nfLbIndex) nfLbIndex.textContent = item.indexLabel;
    if (nfLbTitle) nfLbTitle.textContent = item.title;
    if (nfLbDesc) nfLbDesc.textContent = item.desc;
  }

  function openNfLightbox(idx, trigger) {
    if (!nfLb) return;
    takeNfControl();
    nfLbPrevFocus = trigger || document.activeElement;
    renderNfLightbox(idx);
    nfLb.hidden = false;
    document.body.classList.add('lock-scroll');
    setTimeout(() => nfLbClose?.focus(), 40);
  }

  function closeNfLightbox() {
    if (!nfLb || nfLb.hidden) return;
    nfLb.hidden = true;
    document.body.classList.remove('lock-scroll');
    const prev = nfLbPrevFocus;
    nfLbPrevFocus = null;
    if (prev?.focus) prev.focus();
  }

  document.querySelectorAll('[data-nf-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (nfDragDist > 8) {
        e.preventDefault();
        nfDragDist = 0;
        return;
      }
      openNfLightbox(Number(btn.dataset.nfOpen), btn);
    });
  });

  document.querySelectorAll('[data-nf-close]').forEach((el) => {
    el.addEventListener('click', closeNfLightbox);
  });
  nfLbPrev?.addEventListener('click', () => renderNfLightbox(nfLbIdx - 1));
  nfLbNext?.addEventListener('click', () => renderNfLightbox(nfLbIdx + 1));

  /* ------------------------------------------------------------------------
     9. Configurator Engine (NO PUBLIC PRICES)
     ------------------------------------------------------------------------ */
  const cfg = {
    sector: 'Empresa / Servicios',
    typeKey: 'interactiva',
    typeLabel: 'Web interactiva (reservas, calculadoras, flujos)',
    min: 10,
    max: 15,
    extras: new Map(),
  };
  const sectorBtns = Array.from(document.querySelectorAll('[data-sector]'));
  const typeBtns = Array.from(document.querySelectorAll('[data-type]'));
  const extraBtns = Array.from(document.querySelectorAll('[data-extra]'));
  const bizInput = document.getElementById('cfg-business-name');
  const estEl = document.getElementById('cfg-estimate');
  const estSub = document.getElementById('cfg-estimate-sub');
  const sumSec = document.getElementById('cfg-summary-sector');
  const sumType = document.getElementById('cfg-summary-type');
  const sumExt = document.getElementById('cfg-summary-extras');
  const waBtn = document.getElementById('cfg-whatsapp-btn');

  function formatRange(minD, maxD) {
    if (maxD > 20) {
      const a = Math.ceil(minD / 5), b = Math.ceil(maxD / 5);
      return a === b ? `${a} semanas` : `${a} a ${b} semanas`;
    }
    return minD === maxD ? `${minD} días hábiles` : `${minD} a ${maxD} días hábiles`;
  }

  function renderCfg() {
    let extra = 0;
    cfg.extras.forEach((d) => { extra += d; });
    const range = formatRange(cfg.min + extra, cfg.max + extra);
    const exList = Array.from(cfg.extras.keys());
    const biz = bizInput ? bizInput.value.trim() : '';

    if (estEl) estEl.textContent = range;
    if (estSub) estSub.hidden = cfg.typeKey !== 'software';
    if (sumSec) sumSec.textContent = cfg.sector;
    if (sumType) sumType.textContent = cfg.typeLabel;
    if (sumExt) sumExt.textContent = exList.length ? exList.join(', ') : 'Ninguno seleccionado';

    const lines = [
      'Hola CreativStudio, armé mi resumen en el configurador:',
      biz ? `• Negocio: ${biz}` : null,
      `• Sector: ${cfg.sector}`,
      `• Tipo de proyecto: ${cfg.typeLabel}`,
      `• Extras: ${exList.length ? exList.join(', ') : 'Ninguno'}`,
      `• Plazo máximo estimado: ${range}`,
      '',
      'Me gustaría validar la vista previa inicial y disponibilidad.',
    ].filter((l) => l !== null);

    if (waBtn) waBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function setSector(name) {
    cfg.sector = name;
    sectorBtns.forEach((b) => { const a = b.dataset.sector === name; b.classList.toggle('is-selected', a); b.setAttribute('aria-pressed', String(a)); });
    renderCfg();
  }
  function setType(key) {
    const match = typeBtns.find((b) => b.dataset.type === key);
    if (!match) return;
    cfg.typeKey = key;
    cfg.typeLabel = match.dataset.label;
    cfg.min = Number(match.dataset.min) || 10;
    cfg.max = Number(match.dataset.max) || 15;
    typeBtns.forEach((b) => { const a = b === match; b.classList.toggle('is-selected', a); b.setAttribute('aria-pressed', String(a)); });
    renderCfg();
  }

  sectorBtns.forEach((b) => b.addEventListener('click', () => setSector(b.dataset.sector)));
  typeBtns.forEach((b) => b.addEventListener('click', () => setType(b.dataset.type)));
  extraBtns.forEach((b) => b.addEventListener('click', () => {
    const label = b.dataset.extra;
    const days = Number(b.dataset.days) || 0;
    const sel = !cfg.extras.has(label);
    if (sel) cfg.extras.set(label, days); else cfg.extras.delete(label);
    b.classList.toggle('is-selected', sel);
    b.setAttribute('aria-pressed', String(sel));
    renderCfg();
  }));
  bizInput?.addEventListener('input', renderCfg);
  document.querySelectorAll('[data-prefill-sector][data-prefill-type]').forEach((link) => {
    link.addEventListener('click', () => {
      setSector(link.dataset.prefillSector);
      setType(link.dataset.prefillType);
    });
  });
  renderCfg();

  /* ------------------------------------------------------------------------
     10. Case Study Drawer & Legal Modals (z-index: 9999)
     ------------------------------------------------------------------------ */
  const CASES = {
    aliso: {
      code: 'CASO 01 / 04', title: 'ALISO Glamping', sector: 'Hotelería y Turismo · Sitio en vivo',
      url: 'https://jmguerrero95.github.io/Aliso-glamping/',
      dImg: 'assets/img/projects/aliso-desktop.webp', dAlt: 'Escritorio de ALISO Glamping',
      mImg: 'assets/img/projects/aliso-mobile.webp', mAlt: 'Móvil de ALISO Glamping',
      mCopy: 'Barra inferior fija con tarifa de referencia y acceso inmediato a reserva manteniendo legible el selector de fechas.',
      challenge: 'Reducir la dependencia de intermediarios ofreciendo una experiencia clara para cotizar y reservar refugios en segundos desde el celular.',
      features: ['Motor de reservas por fechas, huéspedes y refugio', 'Multimoneda COP / USD e idioma ES / EN', 'Cupones y cálculo automático de IVA', 'Mapa interactivo y bonos regalo'],
      sec: 'Hotelería / Turismo', typ: 'interactiva',
    },
    aurea: {
      code: 'CASO 02 / 04', title: 'Aurea Dental', sector: 'Salud y Estética · Sitio en vivo',
      url: 'https://jmguerrero95.github.io/odontologia-aurea-dental/',
      dImg: 'assets/img/projects/aurea-desktop.webp', dAlt: 'Escritorio de Aurea Dental',
      mImg: 'assets/img/projects/aurea-mobile.webp', mAlt: 'Móvil de Aurea Dental',
      mCopy: 'Acciones inferiores rápidas para agendar valoración, escribir por WhatsApp o llamar a urgencias desde un pulgar.',
      challenge: 'Transmitir rigor clínico y permitir que el paciente calcule cuotas estimadas antes de solicitar valoración.',
      features: ['Calculadora interactiva de cuotas en COP', 'Agendamiento por tratamiento y especialista', 'Acceso rápido a urgencias y WhatsApp', 'Documentación legal integrada'],
      sec: 'Salud / Clínica', typ: 'interactiva',
    },
    sanlucas: {
      code: 'CASO 03 / 04', title: 'Hospital Veterinario San Lucas', sector: 'Servicios Médicos 24/7 · Sitio en vivo',
      url: 'https://jmguerrero95.github.io/HospVeterinaria-sanlucas/',
      dImg: 'assets/img/projects/sanlucas-desktop.webp', dAlt: 'Escritorio del Hospital Veterinario San Lucas',
      mImg: 'assets/img/projects/sanlucas-mobile.webp', mAlt: 'Móvil del Hospital Veterinario San Lucas',
      mCopy: 'Prioridad visual a urgencias 24/7, WhatsApp y cita en línea visibles al instante desde el teléfono.',
      challenge: 'Guiar en segundos a tutores de perros y gatos para distinguir urgencias reales de consultas preventivas.',
      features: ['Triaje de urgencias con orientación inmediata', 'Calendario preventivo separado por especie', 'Descarga directa de citas .ics', 'Accesos fijos de guardia 24/7'],
      sec: 'Veterinaria', typ: 'interactiva',
    },
    soliva: {
      code: 'CASO 04 / 04', title: 'SÓLIVA Casa Termal & Spa', sector: 'Bienestar y Lujo · Sitio en vivo',
      url: 'https://jmguerrero95.github.io/soliva-spa/',
      dImg: 'assets/img/projects/soliva-desktop.webp', dAlt: 'Escritorio de SÓLIVA Casa Termal & Spa',
      mImg: 'assets/img/projects/soliva-mobile.webp', mAlt: 'Móvil de SÓLIVA Casa Termal & Spa',
      mCopy: 'Ritmo visual sereno adaptado a pantalla vertical con reserva directa y acceso limpio a la carta de rituales.',
      challenge: 'Traducir la calma de una casa termal en una web que recomiende rituales, facilite bonos regalo y presente membresías.',
      features: ['Circuito termal interactivo de 5 salas', 'Concierge sensorial para elegir experiencias', 'Bonos regalo con dedicatoria', 'Membresías y horarios claros'],
      sec: 'Spa / Bienestar', typ: 'interactiva',
    },
  };

  const backdrop = document.getElementById('backdrop');
  const drawer = document.getElementById('case-drawer');
  const dBtns = Array.from(document.querySelectorAll('[data-drawer-view]'));
  const dPrevD = document.getElementById('drawer-preview-desktop');
  const dPrevM = document.getElementById('drawer-preview-mobile');
  let activeDialog = null, lastTrigger = null, activeCaseKey = null;

  function setDrawerView(v) {
    const mob = v === 'mobile';
    if (dPrevD) dPrevD.hidden = mob;
    if (dPrevM) dPrevM.hidden = !mob;
    dBtns.forEach((b) => { const a = b.dataset.drawerView === v; b.classList.toggle('is-active', a); b.setAttribute('aria-pressed', String(a)); });
  }
  dBtns.forEach((b) => b.addEventListener('click', () => setDrawerView(b.dataset.drawerView)));

  function openDialog(el, trig) {
    if (!el || !backdrop) return;
    lastTrigger = trig || document.activeElement;
    activeDialog = el;
    backdrop.classList.add('is-open'); backdrop.setAttribute('aria-hidden', 'false');
    el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock-scroll');
    setTimeout(() => el.querySelector('[data-close-dialog]')?.focus(), 50);
  }
  function closeDialog(restore = true) {
    if (!activeDialog || !backdrop) return;
    activeDialog.classList.remove('is-open'); activeDialog.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('is-open'); backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock-scroll');
    const prev = lastTrigger; activeDialog = null; lastTrigger = null;
    if (restore && prev?.focus) prev.focus();
  }

  document.querySelectorAll('[data-open-case]').forEach((btn) => btn.addEventListener('click', () => {
    const c = CASES[btn.dataset.openCase];
    if (!c) return;
    activeCaseKey = btn.dataset.openCase;
    document.getElementById('drawer-code').textContent = c.code;
    document.getElementById('drawer-title').textContent = c.title;
    document.getElementById('drawer-sector').textContent = c.sector;
    const imgD = document.getElementById('drawer-img-desktop'); imgD.src = c.dImg; imgD.alt = c.dAlt;
    const imgM = document.getElementById('drawer-img-mobile'); imgM.src = c.mImg; imgM.alt = c.mAlt;
    const preloadMobile = new Image(); preloadMobile.src = c.mImg;
    document.getElementById('drawer-mobile-copy').textContent = c.mCopy;
    document.getElementById('drawer-challenge').textContent = c.challenge;
    document.getElementById('drawer-features').innerHTML = c.features.map((f) => `<li>${f}</li>`).join('');
    document.getElementById('drawer-live-link').href = c.url;
    setDrawerView('desktop');
    openDialog(drawer, btn);
  }));

  document.getElementById('drawer-similar-btn')?.addEventListener('click', () => {
    const c = CASES[activeCaseKey];
    closeDialog(false);
    if (c) { setSector(c.sec); setType(c.typ); }
    document.getElementById('cotizador')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  document.querySelectorAll('[data-open-modal]').forEach((btn) => btn.addEventListener('click', () => {
    const m = document.getElementById(btn.dataset.openModal);
    if (m) openDialog(m, btn);
  }));
  document.querySelectorAll('[data-close-dialog]').forEach((btn) => btn.addEventListener('click', () => closeDialog(true)));
  backdrop?.addEventListener('click', () => closeDialog(true));

  function trapFocus(container, e) {
    const items = Array.from(container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items[items.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === items[items.length - 1]) { e.preventDefault(); items[0].focus(); }
  }

  document.addEventListener('keydown', (e) => {
    if (nfLb && !nfLb.hidden) {
      if (e.key === 'Escape') { closeNfLightbox(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); renderNfLightbox(nfLbIdx + 1); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); renderNfLightbox(nfLbIdx - 1); return; }
      if (e.key === 'Tab') { trapFocus(nfLb, e); return; }
    }
    if (e.key === 'Escape') {
      if (activeDialog) closeDialog(true);
      else if (mobileMenu?.classList.contains('is-open')) setMobileMenu(false);
    } else if (e.key === 'Tab') {
      if (activeDialog) trapFocus(activeDialog, e);
      else if (mobileMenu?.classList.contains('is-open')) trapFocus(mobileMenu, e);
    }
  });
})();
