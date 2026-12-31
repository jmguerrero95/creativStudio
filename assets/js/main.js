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
    document.documentElement.classList.toggle('lock-scroll', open);
    document.body.classList.toggle('menu-open', open);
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
      }, { threshold: 0.25 }).observe(logoCanvas);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && visible && !prefersReducedMotion && !raf) raf = requestAnimationFrame(tickLogo);
    });

    window.addEventListener('resize', sizeLogoCanvas, { passive: true });
    sizeLogoCanvas();
    if (!prefersReducedMotion) raf = requestAnimationFrame(tickLogo);
  }

  /* ------------------------------------------------------------------------
     6. Hero 60-Second Studio Motion-Design Showreel (Deterministic 60fps)
     ------------------------------------------------------------------------ */
  const showreelEl = document.getElementById('hero-showreel');
  if (showreelEl) {
    const SHOWREEL_DURATION = 60.0;
    const SCENES = [
      { start: 0.0,  end: 2.8,  wipe: 'none' },   // 00 Logo Opener
      { start: 2.8,  end: 5.8,  wipe: 'cut' },    // 01 Manifesto (hard cut to white)
      { start: 5.8,  end: 8.2,  wipe: 'curtain' },// 02 Colombia & LATAM reach
      { start: 8.2,  end: 11.2, wipe: 'curtain' },// 03 ALISO A
      { start: 11.2, end: 14.0, wipe: 'cut' },    // 04 ALISO B
      { start: 14.0, end: 16.8, wipe: 'wipeR' },  // 05 Aurea A
      { start: 16.8, end: 19.6, wipe: 'cut' },    // 06 Aurea B
      { start: 19.6, end: 22.4, wipe: 'diag' },   // 07 SÓLIVA A
      { start: 22.4, end: 25.2, wipe: 'cut' },    // 08 SÓLIVA B
      { start: 25.2, end: 28.0, wipe: 'wipeL' },  // 09 San Lucas A
      { start: 28.0, end: 30.6, wipe: 'cut' },    // 10 San Lucas B
      { start: 30.6, end: 33.2, wipe: 'cut' },    // 11 Kinetic Software Interlude
      { start: 33.2, end: 36.2, wipe: 'curtain' },// 12 NoctuaFlow Panel
      { start: 36.2, end: 39.2, wipe: 'cut' },    // 13 NoctuaFlow Mesas + Mobile Fan
      { start: 39.2, end: 42.2, wipe: 'wipeR' },  // 14 NoctuaFlow Taquilla QR
      { start: 42.2, end: 45.2, wipe: 'cut' },    // 15 NoctuaFlow Reportes -> Admin
      { start: 45.2, end: 48.0, wipe: 'cut' },    // 16 Capabilities Cascade (white)
      { start: 48.0, end: 55.6, wipe: 'cut' },    // 17 Commercial Proof (3 sub-beats)
      { start: 55.6, end: 60.0, wipe: 'curtain' },// 18 Flash Mosaic -> Outro
    ];

    const sceneEls = Array.from(showreelEl.querySelectorAll('[data-sr-scene]'));
    const clamp01 = (x) => Math.max(0, Math.min(1, x));
    const easeOutExpo = (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));
    const easeOutQuart = (x) => 1 - Math.pow(1 - x, 4);
    const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

    // Cached references for fast 60fps updates
    const s0BrkL = showreelEl.querySelector('.sr-brk--l');
    const s0BrkR = showreelEl.querySelector('.sr-brk--r');
    const s0Star = showreelEl.querySelector('.sr-star');
    const s0Word = showreelEl.querySelector('.sr-wordmark');
    const s0Sub  = showreelEl.querySelector('.sr-s0 .sr-mono-sub');
    const s1Draws = Array.from(showreelEl.querySelectorAll('.sr-grid-svg .sr-draw'));
    const s1Words = Array.from(showreelEl.querySelectorAll('[data-sr-beat]'));
    const s2Draws = Array.from(showreelEl.querySelectorAll('.sr-network-svg .sr-draw'));
    const s2Copy  = showreelEl.querySelector('.sr-s2-copy');
    const s3Topo  = showreelEl.querySelector('.sr-topo-svg');
    const s3Desk  = showreelEl.querySelector('.sr-s3-desk');
    const s4Desk  = showreelEl.querySelector('.sr-s4-desk');
    const s4Mob   = showreelEl.querySelector('.sr-s4-mob');
    const s4Tag   = showreelEl.querySelector('.sr-s4-tag');
    const s4Cop   = showreelEl.querySelector('[data-curr="COP"]');
    const s4Usd   = showreelEl.querySelector('[data-curr="USD"]');
    const s5Copy  = showreelEl.querySelector('.sr-split-copy');
    const s5Desk  = showreelEl.querySelector('.sr-s5-desk');
    const s6Mob   = showreelEl.querySelector('.sr-s6-mob');
    const s6Cards = Array.from(showreelEl.querySelectorAll('[data-sr-card]'));
    const s7Arcs  = showreelEl.querySelector('.sr-arcs-svg');
    const s7Desk  = showreelEl.querySelector('.sr-s7-desk');
    const s8Desk  = showreelEl.querySelector('.sr-s8-desk');
    const s8Mob   = showreelEl.querySelector('.sr-s8-mob');
    const s8Line  = showreelEl.querySelector('.sr-s8-line');
    const s9Ecg   = showreelEl.querySelector('.sr-draw-ecg');
    const s9Desk  = showreelEl.querySelector('.sr-s9-desk');
    const s10Copy = showreelEl.querySelector('.sr-s10-copy');
    const s10Mob  = showreelEl.querySelector('.sr-s10-mob');
    const s11Top  = showreelEl.querySelector('.sr-krow--top');
    const s11Bot  = showreelEl.querySelector('.sr-krow--bot');
    const s12Desk = showreelEl.querySelector('.sr-s12-desk');
    const s12Sweep = showreelEl.querySelector('.sr-spec-sweep');
    const s13Desk = showreelEl.querySelector('.sr-s13-desk');
    const s13MobL = showreelEl.querySelector('.sr-s13-mob--l');
    const s13MobR = showreelEl.querySelector('.sr-s13-mob--r');
    const s14Desk = showreelEl.querySelector('.sr-s14-desk');
    const s14Scan = showreelEl.querySelector('.sr-scanline');
    const s15Cuts = Array.from(showreelEl.querySelectorAll('[data-sr-cut]'));
    const s16Caps = Array.from(showreelEl.querySelectorAll('[data-sr-cap]'));
    const s17Proofs = Array.from(showreelEl.querySelectorAll('[data-sr-proof]'));
    const s18Mosaic = document.getElementById('sr-mosaic');
    const s18MosaicImgs = s18Mosaic ? Array.from(s18Mosaic.querySelectorAll('img')) : [];
    const s18Outro = document.getElementById('sr-outro');

    const isMobileSr = () => window.innerWidth <= 767;

    function animateScene(idx, p, localT) {
      const enter = easeOutExpo(clamp01(localT / 0.65));
      const mob = isMobileSr();
      switch (idx) {
        case 0: {
          const open = easeOutExpo(clamp01(localT / 0.9));
          const spread = (1 - open) * 28;
          if (s0BrkL) s0BrkL.setAttribute('transform', `translate(${spread.toFixed(1)}, 0)`);
          if (s0BrkR) s0BrkR.setAttribute('transform', `translate(${(-spread).toFixed(1)}, 0)`);
          if (s0Star) {
            const sc = 0.72 + open * 0.28 + Math.sin(localT * 3.2) * 0.02;
            s0Star.setAttribute('transform', `translate(110 60) scale(${sc.toFixed(3)}) translate(-110 -60)`);
          }
          const wm = easeOutExpo(clamp01((localT - 0.35) / 0.7));
          if (s0Word) s0Word.style.transform = `translate3d(0, ${((1 - wm) * 110).toFixed(1)}%, 0)`;
          const sm = easeOutQuart(clamp01((localT - 0.75) / 0.6));
          if (s0Sub) { s0Sub.style.opacity = sm.toFixed(3); s0Sub.style.transform = `translate3d(0, ${((1 - sm) * 10).toFixed(1)}px, 0)`; }
          break;
        }
        case 1: {
          const g = easeOutQuart(clamp01(localT / 0.8));
          s1Draws.forEach((d) => { d.style.strokeDasharray = '100'; d.style.strokeDashoffset = ((1 - g) * 100).toFixed(1); });
          const beat = p < 0.333 ? 0 : p < 0.666 ? 1 : 2;
          const bLocal = ((p % 0.333) / 0.333);
          const bIn = easeOutExpo(clamp01(bLocal / 0.28));
          s1Words.forEach((w, i) => {
            if (i === beat) {
              w.style.opacity = '1';
              w.style.transform = `translate3d(0, ${((1 - bIn) * 28).toFixed(1)}px, 0) scale(${(0.97 + bIn * 0.03).toFixed(3)})`;
            } else {
              w.style.opacity = '0';
            }
          });
          break;
        }
        case 2: {
          const d = easeOutQuart(clamp01(localT / 1.1));
          s2Draws.forEach((el) => { el.style.strokeDasharray = '100'; el.style.strokeDashoffset = ((1 - d) * 100).toFixed(1); });
          if (s2Copy) {
            s2Copy.style.opacity = enter.toFixed(3);
            s2Copy.style.transform = `translate3d(0, ${((1 - enter) * 24).toFixed(1)}px, 0) scale(${(0.98 + p * 0.035).toFixed(3)})`;
          }
          break;
        }
        case 3: {
          if (s3Topo) s3Topo.style.transform = `translate3d(${(-p * 30).toFixed(1)}px, ${(p * 12).toFixed(1)}px, 0)`;
          if (s3Desk) s3Desk.style.transform = `translate3d(0, ${((1 - enter) * 32 - p * 12).toFixed(1)}px, 0) scale(${(1.0 + p * 0.045).toFixed(3)})`;
          break;
        }
        case 4: {
          const mIn = easeOutExpo(clamp01(localT / 0.75));
          if (s4Desk) s4Desk.style.transform = `translate3d(${(-p * (mob ? 18 : 34)).toFixed(1)}px, -50%, 0) scale(${(1.0 + p * 0.03).toFixed(3)})`;
          if (s4Mob) s4Mob.style.transform = `translate3d(0, calc(-50% + ${((1 - mIn) * 65 - p * 18).toFixed(1)}px), 0)`;
          if (s4Tag) { s4Tag.style.opacity = mIn.toFixed(3); s4Tag.style.transform = `translate3d(0, ${((1 - mIn) * 18).toFixed(1)}px, 0)`; }
          const usd = p >= 0.48;
          s4Cop?.classList.toggle('is-on', !usd);
          s4Usd?.classList.toggle('is-on', usd);
          break;
        }
        case 5: {
          const wipe = easeOutExpo(clamp01(localT / 0.8));
          if (s5Copy) { s5Copy.style.opacity = enter.toFixed(3); s5Copy.style.transform = `translate3d(${((1 - enter) * -24).toFixed(1)}px, 0, 0)`; }
          if (s5Desk) {
            s5Desk.style.clipPath = `inset(0 ${((1 - wipe) * 100).toFixed(1)}% 0 0)`;
            s5Desk.style.transform = `scale(${(1.01 + p * 0.04).toFixed(3)})`;
          }
          break;
        }
        case 6: {
          if (s6Mob) s6Mob.style.transform = `translate3d(0, ${((1 - enter) * 44 - p * 12).toFixed(1)}px, 0)`;
          s6Cards.forEach((c, i) => {
            const ct = easeOutExpo(clamp01((p - (0.06 + i * 0.18)) / 0.28));
            c.style.opacity = ct.toFixed(3);
            c.style.transform = `translate3d(${((1 - ct) * 32).toFixed(1)}px, 0, 0)`;
          });
          break;
        }
        case 7: {
          if (s7Arcs) s7Arcs.style.transform = `scale(${(0.95 + p * 0.09).toFixed(3)})`;
          if (s7Desk) s7Desk.style.transform = `translate3d(0, ${((1 - enter) * 28).toFixed(1)}px, 0) scale(${(1.0 + p * 0.045).toFixed(3)})`;
          break;
        }
        case 8: {
          if (s8Desk) s8Desk.style.transform = `translate3d(${((1 - enter) * 42 - p * 22).toFixed(1)}px, -50%, 0) scale(${(1.0 + p * 0.03).toFixed(3)})`;
          if (s8Mob) s8Mob.style.transform = `translate3d(${((1 - enter) * -36 + p * 18).toFixed(1)}px, -50%, 0)`;
          if (s8Line) { s8Line.style.opacity = easeOutQuart(clamp01((p - 0.15) / 0.35)).toFixed(3); }
          break;
        }
        case 9: {
          if (s9Ecg) {
            const e = easeInOutCubic(clamp01(p / 0.85));
            s9Ecg.style.strokeDasharray = '100';
            s9Ecg.style.strokeDashoffset = ((1 - e) * 100).toFixed(1);
          }
          if (s9Desk) s9Desk.style.transform = `translate3d(${((1 - enter) * 46).toFixed(1)}px, 0, 0) scale(${(1.0 + p * 0.04).toFixed(3)})`;
          break;
        }
        case 10: {
          if (s10Copy) { s10Copy.style.opacity = enter.toFixed(3); s10Copy.style.transform = `translate3d(${((1 - enter) * -22).toFixed(1)}px, 0, 0)`; }
          if (s10Mob) s10Mob.style.transform = `translate3d(0, ${((1 - enter) * 52 - p * 10).toFixed(1)}px, 0)`;
          break;
        }
        case 11: {
          const shift = (p - 0.5) * (mob ? 70 : 120);
          if (s11Top) s11Top.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
          if (s11Bot) s11Bot.style.transform = `translate3d(${(-shift * 0.85).toFixed(1)}px, 0, 0)`;
          break;
        }
        case 12: {
          if (s12Desk) s12Desk.style.transform = `translate3d(0, ${((1 - enter) * 26).toFixed(1)}px, 0) scale(${(1.0 + p * 0.055).toFixed(3)})`;
          if (s12Sweep) s12Sweep.style.transform = `translate3d(${(-100 + p * 220).toFixed(1)}%, 0, 0)`;
          break;
        }
        case 13: {
          if (s13Desk) s13Desk.style.transform = `translate(-50%, -50%) scale(${(0.98 + p * 0.045).toFixed(3)})`;
          const fi = easeOutExpo(clamp01(localT / 0.75));
          if (s13MobL) s13MobL.style.transform = `translate3d(${(-p * 14).toFixed(1)}px, ${((1 - fi) * 70 - p * 10).toFixed(1)}px, 0) rotate(${(-5 + fi * 2).toFixed(1)}deg)`;
          if (s13MobR) s13MobR.style.transform = `translate3d(${(p * 14).toFixed(1)}px, ${((1 - fi) * 70 - p * 10).toFixed(1)}px, 0) rotate(${(5 - fi * 2).toFixed(1)}deg)`;
          break;
        }
        case 14: {
          if (s14Desk) s14Desk.style.transform = `translate3d(0, ${((1 - enter) * 20).toFixed(1)}px, 0) scale(${(1.0 + p * 0.04).toFixed(3)})`;
          if (s14Scan) s14Scan.style.top = `${(8 + Math.sin(p * Math.PI * 2 - Math.PI / 2) * 42 + 42).toFixed(1)}%`;
          break;
        }
        case 15: {
          const cut = p < 0.5 ? 0 : 1;
          const cp = cut === 0 ? p / 0.5 : (p - 0.5) / 0.5;
          const cIn = easeOutExpo(clamp01(cp / 0.35));
          s15Cuts.forEach((el, i) => {
            if (i === cut) {
              el.style.opacity = '1';
              el.style.transform = `scale(${(0.98 + cp * 0.04).toFixed(3)}) translate3d(0, ${((1 - cIn) * 18).toFixed(1)}px, 0)`;
            } else {
              el.style.opacity = '0';
            }
          });
          break;
        }
        case 16: {
          s16Caps.forEach((el, i) => {
            const ct = easeOutExpo(clamp01((p - (0.04 + i * 0.17)) / 0.25));
            el.style.opacity = ct.toFixed(3);
            el.style.transform = `translate3d(${((1 - ct) * -28).toFixed(1)}px, 0, 0)`;
          });
          break;
        }
        case 17: {
          const beat = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
          const bp = beat === 0 ? p / 0.34 : beat === 1 ? (p - 0.34) / 0.34 : (p - 0.68) / 0.32;
          const bIn = easeOutExpo(clamp01(bp / 0.26));
          s17Proofs.forEach((el, i) => {
            if (i === beat) {
              el.style.opacity = '1';
              el.style.transform = `translate3d(0, ${((1 - bIn) * 26).toFixed(1)}px, 0)`;
            } else {
              el.style.opacity = '0';
            }
          });
          break;
        }
        case 18: {
          const showOutro = p >= 0.42;
          if (s18Mosaic) {
            const mp = clamp01(p / 0.42);
            s18Mosaic.style.opacity = showOutro ? Math.max(0, 1 - (p - 0.42) / 0.18).toFixed(3) : '1';
            s18MosaicImgs.forEach((im, i) => {
              const dir = i % 2 === 0 ? -1 : 1;
              im.style.transform = `translate3d(${(dir * (1 - mp) * 24 + dir * mp * 12).toFixed(1)}px, ${(dir * mp * 8).toFixed(1)}px, 0) scale(${(1.0 + mp * 0.04).toFixed(3)})`;
            });
          }
          if (s18Outro) {
            const op = easeOutExpo(clamp01((p - 0.42) / 0.24));
            s18Outro.style.opacity = showOutro ? op.toFixed(3) : '0';
            s18Outro.style.transform = `scale(${(0.95 + op * 0.05).toFixed(3)})`;
          }
          break;
        }
      }
    }

    function applyTransitionClip(el, wipe, tIn) {
      const k = easeInOutCubic(tIn);
      if (wipe === 'curtain') el.style.clipPath = `inset(${((1 - k) * 100).toFixed(1)}% 0 0 0)`;
      else if (wipe === 'wipeR') el.style.clipPath = `inset(0 ${((1 - k) * 100).toFixed(1)}% 0 0)`;
      else if (wipe === 'wipeL') el.style.clipPath = `inset(0 0 0 ${((1 - k) * 100).toFixed(1)}%)`;
      else if (wipe === 'diag') {
        const edge = (k * 140).toFixed(1);
        el.style.clipPath = `polygon(0 0, ${edge}% 0, ${(k * 140 - 40).toFixed(1)}% 100%, 0 100%)`;
      } else {
        el.style.clipPath = 'none';
      }
    }

    const preloadedScenes = new Set();
    let lastPreloadIdx = -1;

    function preloadSceneImages(idx) {
      const target = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
      if (preloadedScenes.has(target)) return;
      preloadedScenes.add(target);
      const el = sceneEls[target];
      if (!el) return;
      el.querySelectorAll('img').forEach((img) => {
        if (img.loading === 'lazy') img.loading = 'eager';
        if (img.decode && !img.complete) {
          img.decode().catch(() => {});
        }
      });
    }

    function renderShowreelAt(tSec) {
      const t = ((tSec % SHOWREEL_DURATION) + SHOWREEL_DURATION) % SHOWREEL_DURATION;
      let activeIdx = SCENES.findIndex((s) => t >= s.start && t < s.end);
      if (activeIdx === -1) activeIdx = 0;

      if (activeIdx !== lastPreloadIdx) {
        lastPreloadIdx = activeIdx;
        preloadSceneImages(activeIdx);
        preloadSceneImages(activeIdx + 1);
        preloadSceneImages(activeIdx + 2);
      }

      const cur = SCENES[activeIdx];
      const localT = t - cur.start;
      const p = clamp01(localT / (cur.end - cur.start));
      const transDur = 0.52;
      const inTrans = cur.wipe !== 'none' && cur.wipe !== 'cut' && localT < transDur;
      const prevIdx = (activeIdx - 1 + SCENES.length) % SCENES.length;

      sceneEls.forEach((el, i) => {
        if (i === activeIdx) {
          el.classList.add('is-sr-live');
          el.style.zIndex = '2';
          if (inTrans) applyTransitionClip(el, cur.wipe, localT / transDur);
          else el.style.clipPath = 'none';
          animateScene(i, p, localT);
        } else if (inTrans && i === prevIdx) {
          const prev = SCENES[prevIdx];
          el.classList.add('is-sr-live');
          el.style.zIndex = '1';
          el.style.clipPath = 'none';
          animateScene(i, 1, prev.end - prev.start);
        } else {
          el.classList.remove('is-sr-live');
          el.style.zIndex = '0';
        }
      });
    }

    let srTime = 0;
    let srLastTs = 0;
    let srRaf = null;
    let srInView = false;
    let srDebugPaused = false;

    function tickSr(ts) {
      if (srDebugPaused || !srInView || document.hidden || prefersReducedMotion) {
        srRaf = null;
        srLastTs = 0;
        return;
      }
      if (!srLastTs) srLastTs = ts;
      const dt = Math.min(0.08, (ts - srLastTs) / 1000);
      srLastTs = ts;
      srTime = (srTime + dt) % SHOWREEL_DURATION;
      renderShowreelAt(srTime);
      srRaf = requestAnimationFrame(tickSr);
    }

    function startSr() {
      if (srDebugPaused || !srInView || document.hidden || prefersReducedMotion || srRaf) return;
      srLastTs = 0;
      srRaf = requestAnimationFrame(tickSr);
    }

    function stopSr() {
      if (srRaf) { cancelAnimationFrame(srRaf); srRaf = null; srLastTs = 0; }
    }

    if (prefersReducedMotion) {
      renderShowreelAt(9.6);
    } else {
      renderShowreelAt(0.0);

      // Gently warm up opening scenes on idle without blocking mobile paint
      const warmOpeners = () => {
        preloadSceneImages(0);
        preloadSceneImages(1);
        preloadSceneImages(2);
        preloadSceneImages(3);
      };
      if ('requestIdleCallback' in window) requestIdleCallback(warmOpeners, { timeout: 1200 });
      else setTimeout(warmOpeners, 600);

      const checkSrViewport = () => {
        const rect = showreelEl.getBoundingClientRect();
        const nowInView = rect.top < window.innerHeight + 140 && rect.bottom > -140;
        if (nowInView !== srInView) {
          srInView = nowInView;
          if (srInView) startSr();
          else stopSr();
        }
      };

      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          srInView = entries[0].isIntersecting;
          if (srInView) startSr();
          else stopSr();
        }, { rootMargin: '140px 0px', threshold: 0 }).observe(showreelEl);
      } else {
        srInView = true;
        startSr();
      }
      window.addEventListener('scroll', checkSrViewport, { passive: true });
      checkSrViewport();
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopSr();
        else startSr();
      });
    }

    // Scroll-driven Clay-style expansion (contained → full-bleed edge-to-edge)
    const showreelOuter = document.getElementById('hero-showreel-outer');
    let srExpandRaf = null;

    function applyShowreelExpand() {
      srExpandRaf = null;
      if (!showreelOuter || window.innerWidth <= 767 || prefersReducedMotion) {
        showreelEl.style.transform = '';
        showreelEl.style.borderRadius = '';
        return;
      }
      const rect = showreelOuter.getBoundingClientRect();
      const vh = window.innerHeight;
      const startY = vh * 0.96;
      const endY = 88;
      const raw = clamp01((startY - rect.top) / Math.max(1, startY - endY));
      const k = 1 - Math.pow(1 - raw, 3);
      const scale = 0.86 + k * 0.14;
      const radius = (1 - k) * 20;
      const ty = (1 - k) * 16;
      showreelEl.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      showreelEl.style.borderRadius = `${radius.toFixed(1)}px`;
    }

    function scheduleShowreelExpand() {
      if (!srExpandRaf) srExpandRaf = requestAnimationFrame(applyShowreelExpand);
    }

    window.addEventListener('scroll', scheduleShowreelExpand, { passive: true });
    window.addEventListener('resize', scheduleShowreelExpand, { passive: true });
    applyShowreelExpand();

    // Local-only deterministic scrubber hook for visual QA
    if (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') {
      window.__setShowreelTime = (sec) => {
        srDebugPaused = true;
        stopSr();
        srTime = ((Number(sec) || 0) % SHOWREEL_DURATION + SHOWREEL_DURATION) % SHOWREEL_DURATION;
        renderShowreelAt(srTime);
      };
    }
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
     8. NoctuaFlow Clay-Style Infinite Mouse-Glide Ticker & Lightbox
     ------------------------------------------------------------------------ */
  const NOCTUA_SLIDES = [
    {
      src: 'assets/img/projects/noctuaflow-dashboard.webp',
      alt: 'Captura real del Panel del Dueño en NoctuaFlow con ventas netas, utilidad bruta y top productos',
      indexLabel: '01 / 07 · Panel del Dueño',
      title: 'Control financiero en vivo',
      desc: 'Ventas netas, utilidad bruta, COGS y curva horaria del turno.',
      isMobile: false,
    },
    {
      src: 'assets/img/projects/noctuaflow-mob-tables.webp',
      alt: 'Captura móvil real de Salón y Barra en NoctuaFlow desde el celular del mesero',
      indexLabel: '02 / 07 · App Mesero',
      title: 'Salón desde el celular',
      desc: 'Zonas, mesas ocupadas y cuentas abiertas en la mano.',
      isMobile: true,
    },
    {
      src: 'assets/img/projects/noctuaflow-mesas.webp',
      alt: 'Captura real del módulo de Salón y Barra en NoctuaFlow con mesas por zona y cuentas abiertas',
      indexLabel: '03 / 07 · Salón y Barra',
      title: 'Mesas, zonas y plano 2D',
      desc: 'Salón Principal, Barra y VIP con unión de cuentas y Barra Rápida.',
      isMobile: false,
    },
    {
      src: 'assets/img/projects/noctuaflow-taquilla.webp',
      alt: 'Captura real de Taquilla Express y Cover Consumible QR en NoctuaFlow',
      indexLabel: '04 / 07 · Taquilla Express',
      title: 'Cover consumible con QR',
      desc: 'Pases únicos con PDF instantáneo, aforo y promotores RRPP.',
      isMobile: false,
    },
    {
      src: 'assets/img/projects/noctuaflow-mob-order.webp',
      alt: 'Captura móvil real de Barra Rápida y toma de comandas en NoctuaFlow',
      indexLabel: '05 / 07 · Barra Rápida',
      title: 'Comandas al instante',
      desc: 'Pedidos táctiles con stock visible, pre-cuenta y cobro directo.',
      isMobile: true,
    },
    {
      src: 'assets/img/projects/noctuaflow-reportes.webp',
      alt: 'Captura real del módulo de Reportes y Rentabilidad en NoctuaFlow con margen bruto y recaudo por método',
      indexLabel: '06 / 07 · Reportes',
      title: 'Rentabilidad y recaudo real',
      desc: 'Margen bruto y cierre por Efectivo, Nequi o datáfono.',
      isMobile: false,
    },
    {
      src: 'assets/img/projects/noctuaflow-admin.webp',
      alt: 'Captura real de la consola Multi-Sede y Franquicias de NoctuaFlow',
      indexLabel: '07 / 07 · Multi-Sede',
      title: 'Locales y franquicias',
      desc: 'Control central de sedes, planes, módulos y credenciales.',
      isMobile: false,
    },
  ];

  const nfTicker = document.getElementById('nf-ticker');
  const nfViewport = document.getElementById('nf-ticker-viewport');
  const nfTrack = document.getElementById('nf-ticker-track');
  const nfSet = document.getElementById('nf-ticker-set');
  const nfSection = document.getElementById('software');
  const nfEdgeLeft = document.getElementById('nf-edge-left');
  const nfEdgeRight = document.getElementById('nf-edge-right');

  const nfLb = document.getElementById('nf-lightbox');
  const nfLbImg = document.getElementById('nf-lb-img');
  const nfLbFig = document.getElementById('nf-lb-figure');
  const nfLbIndex = document.getElementById('nf-lb-index');
  const nfLbTitle = document.getElementById('nf-lb-title');
  const nfLbDesc = document.getElementById('nf-lb-desc');
  const nfLbClose = document.getElementById('nf-lb-close');
  const nfLbPrev = document.getElementById('nf-lb-prev');
  const nfLbNext = document.getElementById('nf-lb-next');

  let nfLbIdx = 0;
  let nfLbPrevFocus = null;
  let nfInView = false;
  let nfRaf = null;
  let nfLastTs = 0;
  let nfSetWidth = 0;
  let nfOffset = -60;
  let nfVel = 0;
  let nfTargetVel = -26;
  let nfDesktopActive = false;

  const desktopTickerMQ = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');

  function measureNfSet() {
    if (!nfSet) return;
    nfSetWidth = nfSet.getBoundingClientRect().width;
  }

  function ensureNfClone() {
    if (!nfTrack || !nfSet) return;
    if (nfTrack.querySelector('.nf-ticker-set--clone')) return;
    const clone = nfSet.cloneNode(true);
    clone.removeAttribute('id');
    clone.classList.add('nf-ticker-set--clone');
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('button, a, [tabindex]').forEach((el) => el.setAttribute('tabindex', '-1'));
    nfTrack.appendChild(clone);
  }

  function applyNfTransform() {
    if (!nfTrack || nfSetWidth <= 0) return;
    while (nfOffset <= -nfSetWidth) nfOffset += nfSetWidth;
    while (nfOffset > 0) nfOffset -= nfSetWidth;
    nfTrack.style.transform = `translate3d(${nfOffset.toFixed(2)}px, 0, 0)`;
  }

  function tickNf(ts) {
    if (!nfDesktopActive || !nfInView || document.hidden || (nfLb && !nfLb.hidden)) {
      nfRaf = null;
      nfLastTs = 0;
      return;
    }
    if (!nfLastTs) nfLastTs = ts;
    const dt = Math.min(0.05, (ts - nfLastTs) / 1000);
    nfLastTs = ts;

    if (nfSetWidth <= 0) measureNfSet();
    const ease = 1 - Math.exp(-dt * 5.2);
    nfVel += (nfTargetVel - nfVel) * ease;
    nfOffset += nfVel * dt;
    applyNfTransform();

    nfRaf = requestAnimationFrame(tickNf);
  }

  function startNfLoop() {
    if (!nfDesktopActive || !nfInView || document.hidden || (nfLb && !nfLb.hidden) || nfRaf) return;
    nfLastTs = 0;
    nfRaf = requestAnimationFrame(tickNf);
  }

  function stopNfLoop() {
    if (nfRaf) {
      cancelAnimationFrame(nfRaf);
      nfRaf = null;
      nfLastTs = 0;
    }
  }

  function syncNfMode() {
    nfDesktopActive = desktopTickerMQ.matches && !prefersReducedMotion;
    if (nfDesktopActive) {
      ensureNfClone();
      measureNfSet();
      applyNfTransform();
      startNfLoop();
    } else {
      stopNfLoop();
      nfTicker?.classList.remove('is-gliding-left', 'is-gliding-right');
      if (nfTrack) nfTrack.style.transform = '';
    }
  }

  if (nfTicker && nfTrack && nfSet) {
    const updatePointerGlide = (clientX) => {
      const rect = nfTicker.getBoundingClientRect();
      if (rect.width <= 0) return;
      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
      if (nx > 0.42) {
        const p = Math.pow((nx - 0.42) / 0.58, 1.3);
        nfTargetVel = -p * 540;
        nfTicker.classList.add('is-gliding-right');
        nfTicker.classList.remove('is-gliding-left');
      } else if (nx < -0.42) {
        const p = Math.pow((-nx - 0.42) / 0.58, 1.3);
        nfTargetVel = p * 540;
        nfTicker.classList.add('is-gliding-left');
        nfTicker.classList.remove('is-gliding-right');
      } else {
        nfTargetVel = 0;
        nfTicker.classList.remove('is-gliding-left', 'is-gliding-right');
      }
    };

    nfTrack.addEventListener('pointerdown', () => {
      if (!nfDesktopActive) return;
      nfTargetVel = 0;
      nfVel *= 0.2;
    }, { passive: true });

    nfTicker.addEventListener('pointermove', (e) => {
      if (!nfDesktopActive || e.pointerType !== 'mouse') return;
      updatePointerGlide(e.clientX);
      startNfLoop();
    }, { passive: true });

    nfTicker.addEventListener('pointerleave', () => {
      nfTargetVel = -26;
      nfTicker.classList.remove('is-gliding-left', 'is-gliding-right');
    });

    nfEdgeLeft?.addEventListener('click', () => {
      if (!nfDesktopActive) return;
      nfVel += 750;
      startNfLoop();
    });

    nfEdgeRight?.addEventListener('click', () => {
      if (!nfDesktopActive) return;
      nfVel -= 750;
      startNfLoop();
    });

    nfViewport?.addEventListener('keydown', (e) => {
      if (!nfDesktopActive) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); nfVel -= 750; startNfLoop(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); nfVel += 750; startNfLoop(); }
    });

    if (nfSection && 'IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        nfInView = entries[0].isIntersecting;
        if (nfInView) {
          measureNfSet();
          startNfLoop();
        } else {
          stopNfLoop();
        }
      }, { threshold: 0.08 }).observe(nfSection);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopNfLoop();
      else startNfLoop();
    });

    window.addEventListener('resize', () => {
      measureNfSet();
      syncNfMode();
    }, { passive: true });

    if (desktopTickerMQ.addEventListener) desktopTickerMQ.addEventListener('change', syncNfMode);
    nfSet.querySelectorAll('img').forEach((img) => {
      if (!img.complete) img.addEventListener('load', measureNfSet, { once: true });
    });

    syncNfMode();
  }

  function renderNfLightbox(idx) {
    const total = NOCTUA_SLIDES.length;
    nfLbIdx = ((idx % total) + total) % total;
    const item = NOCTUA_SLIDES[nfLbIdx];
    if (!item || !nfLbImg) return;
    nfLbImg.src = item.src;
    nfLbImg.alt = item.alt;
    nfLbImg.width = item.isMobile ? 780 : 1440;
    nfLbImg.height = item.isMobile ? 1688 : 900;
    nfLbFig?.classList.toggle('is-mobile', item.isMobile);
    if (nfLbIndex) nfLbIndex.textContent = item.indexLabel;
    if (nfLbTitle) nfLbTitle.textContent = item.title;
    if (nfLbDesc) nfLbDesc.textContent = item.desc;
  }

  function openNfLightbox(idx, trigger) {
    if (!nfLb) return;
    stopNfLoop();
    nfLbPrevFocus = trigger || document.activeElement;
    renderNfLightbox(idx);
    nfLb.hidden = false;
    document.documentElement.classList.add('lock-scroll');
    setTimeout(() => nfLbClose?.focus(), 40);
  }

  function closeNfLightbox() {
    if (!nfLb || nfLb.hidden) return;
    nfLb.hidden = true;
    document.documentElement.classList.remove('lock-scroll');
    const prev = nfLbPrevFocus;
    nfLbPrevFocus = null;
    if (prev?.focus) prev.focus();
    startNfLoop();
  }

  // Event delegation works for both original set and cloned seamless loop set
  nfTrack?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-nf-open]');
    if (!btn) return;
    openNfLightbox(Number(btn.dataset.nfOpen), btn);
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
  const mobEstEl = document.getElementById('cfg-mobile-estimate');
  const mobBar = document.getElementById('cfg-mobile-bar');
  const cfgSection = document.getElementById('cotizador');
  const cfgSummary = document.getElementById('cfg-summary');
  const estSub = document.getElementById('cfg-estimate-sub');
  const sumSec = document.getElementById('cfg-summary-sector');
  const sumType = document.getElementById('cfg-summary-type');
  const sumExt = document.getElementById('cfg-summary-extras');
  const waBtn = document.getElementById('cfg-whatsapp-btn');
  let mobPulseTimer = null;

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
    if (mobEstEl && mobEstEl.textContent !== range) {
      mobEstEl.textContent = range;
      if (mobBar?.classList.contains('is-visible')) {
        mobEstEl.classList.add('is-pulsed');
        clearTimeout(mobPulseTimer);
        mobPulseTimer = setTimeout(() => mobEstEl.classList.remove('is-pulsed'), 420);
      }
    }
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

  if (mobBar && cfgSection && cfgSummary && 'IntersectionObserver' in window) {
    let cfgInView = false;
    let sumInView = false;
    const syncMobBar = () => {
      const show = window.innerWidth < 1024 && cfgInView && !sumInView;
      mobBar.classList.toggle('is-visible', show);
      mobBar.setAttribute('aria-hidden', String(!show));
    };
    new IntersectionObserver((entries) => {
      cfgInView = entries[0].isIntersecting;
      syncMobBar();
    }, { threshold: 0.05 }).observe(cfgSection);
    new IntersectionObserver((entries) => {
      sumInView = entries[0].isIntersecting;
      syncMobBar();
    }, { threshold: 0.15 }).observe(cfgSummary);
    window.addEventListener('resize', syncMobBar, { passive: true });
  }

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
    document.documentElement.classList.add('lock-scroll');
    setTimeout(() => el.querySelector('[data-close-dialog]')?.focus(), 50);
  }
  function closeDialog(restore = true) {
    if (!activeDialog || !backdrop) return;
    activeDialog.classList.remove('is-open'); activeDialog.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('is-open'); backdrop.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('lock-scroll');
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
    const featList = document.getElementById('drawer-features');
    featList.replaceChildren(...c.features.map((f) => {
      const li = document.createElement('li');
      li.textContent = f;
      return li;
    }));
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
