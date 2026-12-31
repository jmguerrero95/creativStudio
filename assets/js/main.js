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
  const reveals = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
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
     4. Tactile 3D Ceramic Hero Sculpture (#hero-sculpture)
        Studio-lit matte off-white disc + orbiting coral / cobalt / obsidian spheres
     ------------------------------------------------------------------------ */
  const heroCanvas = document.getElementById('hero-sculpture');
  if (heroCanvas && heroCanvas.getContext) {
    const ctx = heroCanvas.getContext('2d');
    const wrap = heroCanvas.parentElement;
    let w = 520, h = 440, dpr = 1;
    let pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let t = 0.6;
    let visible = true;
    let raf = null;

    function sizeHeroCanvas() {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(200, Math.round(rect.width));
      h = Math.max(180, Math.round(rect.height));
      heroCanvas.width = w * dpr;
      heroCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawSculpture();
    }

    function drawSphere(cx, cy, r, palette) {
      const g = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.36, r * 0.08, cx, cy, r);
      g.addColorStop(0, palette.hi);
      g.addColorStop(0.55, palette.mid);
      g.addColorStop(1, palette.lo);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawSculpture() {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const R = Math.min(w, h) * 0.37;

      // Soft ambient ground shadow
      const shGrad = ctx.createRadialGradient(cx + 12, cy + R * 0.98, 4, cx + 12, cy + R * 0.98, R * 0.92);
      shGrad.addColorStop(0, 'rgba(13, 14, 18, 0.08)');
      shGrad.addColorStop(1, 'rgba(13, 14, 18, 0)');
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.ellipse(cx + 12, cy + R * 0.98, R * 0.9, R * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dynamic 3D rotation driven gently by time & pointer
      const yaw = -0.35 + pointer.x * 0.42 + Math.sin(t * 0.5) * 0.12;
      const pitch = 0.22 + pointer.y * 0.32 + Math.cos(t * 0.42) * 0.08;

      const orbiters = [
        { angle: t * 0.85 + 0.5, rad: R * 1.18, yOff: -R * 0.44, r: R * 0.18, pal: { hi: '#FF8A65', mid: '#E5482B', lo: '#9E2311' } },
        { angle: t * 0.72 + 2.65, rad: R * 1.15, yOff: R * 0.42, r: R * 0.145, pal: { hi: '#8EA8FF', mid: '#3B5BDB', lo: '#1D2F87' } },
        { angle: t * 0.62 + 4.8, rad: R * 1.08, yOff: -R * 0.06, r: R * 0.095, pal: { hi: '#525866', mid: '#1D2028', lo: '#090A0D' } },
      ].map((o) => {
        const x3 = Math.cos(o.angle) * o.rad;
        const z3 = Math.sin(o.angle) * o.rad;
        const y3 = o.yOff + Math.sin(o.angle * 1.3) * (R * 0.16);
        const rx = x3 * Math.cos(yaw) - z3 * Math.sin(yaw);
        const rz = x3 * Math.sin(yaw) + z3 * Math.cos(yaw);
        const ry = y3 * Math.cos(pitch) - rz * Math.sin(pitch);
        const depth = y3 * Math.sin(pitch) + rz * Math.cos(pitch);
        const scale = 1 + depth / (R * 4.5);
        return { sx: cx + rx, sy: cy + ry, sr: o.r * scale, depth, pal: o.pal };
      });

      // Back spheres
      orbiters.filter((o) => o.depth < 0).sort((a, b) => a.depth - b.depth).forEach((o) => {
        drawSphere(o.sx, o.sy, o.sr, o.pal);
      });

      // Tilted matte-ceramic sculptural disc
      ctx.save();
      ctx.translate(cx + pointer.x * 10, cy + pointer.y * 8);
      ctx.rotate(-0.28 + pointer.x * 0.14);

      // Outer chamfer rim (gives real 3D thickness)
      const rimGrad = ctx.createLinearGradient(-R, -R, R, R);
      rimGrad.addColorStop(0, '#E8E9EE');
      rimGrad.addColorStop(0.55, '#F4F5F8');
      rimGrad.addColorStop(1, '#D3D6DF');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.ellipse(R * 0.12, 0, R * 0.88, R * 0.96, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main front ceramic face
      const faceGrad = ctx.createRadialGradient(-R * 0.34, -R * 0.36, R * 0.08, 0, 0, R * 1.05);
      faceGrad.addColorStop(0, '#FFFFFF');
      faceGrad.addColorStop(0.58, '#F6F7FA');
      faceGrad.addColorStop(1, '#E2E4EC');
      ctx.fillStyle = faceGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 0.84, R * 0.95, 0, 0, Math.PI * 2);
      ctx.fill();

      // Inner sculpted concave dish
      const dishGrad = ctx.createLinearGradient(-R * 0.5, -R * 0.5, R * 0.55, R * 0.65);
      dishGrad.addColorStop(0, '#E4E6EE');
      dishGrad.addColorStop(0.5, '#F2F3F7');
      dishGrad.addColorStop(1, '#FFFFFF');
      ctx.fillStyle = dishGrad;
      ctx.beginPath();
      ctx.ellipse(R * 0.02, R * 0.02, R * 0.52, R * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle architectural center jewel
      ctx.fillStyle = '#0D0E12';
      ctx.beginPath();
      ctx.arc(R * 0.02, R * 0.02, R * 0.07, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Delicate orbital hairline arc
      ctx.save();
      ctx.strokeStyle = 'rgba(13, 14, 18, 0.09)';
      ctx.lineWidth = 1;
      ctx.translate(cx, cy);
      ctx.rotate(-0.28 + pointer.x * 0.14);
      ctx.beginPath();
      ctx.ellipse(0, 0, R * 1.18, R * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Front spheres
      orbiters.filter((o) => o.depth >= 0).sort((a, b) => a.depth - b.depth).forEach((o) => {
        // Subtle shadow cast onto ceramic surface
        const sh = ctx.createRadialGradient(o.sx + 4, o.sy + 14, 1, o.sx + 4, o.sy + 14, o.sr * 1.2);
        sh.addColorStop(0, 'rgba(13, 14, 18, 0.12)');
        sh.addColorStop(1, 'rgba(13, 14, 18, 0)');
        ctx.fillStyle = sh;
        ctx.beginPath();
        ctx.arc(o.sx + 4, o.sy + 14, o.sr * 1.2, 0, Math.PI * 2);
        ctx.fill();

        drawSphere(o.sx, o.sy, o.sr, o.pal);
      });
    }

    function tickHero() {
      if (!visible || document.hidden) { raf = null; return; }
      t += 0.014;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      drawSculpture();
      raf = requestAnimationFrame(tickHero);
    }

    if (isFinePointer && !prefersReducedMotion) {
      document.getElementById('inicio')?.addEventListener('pointermove', (e) => {
        pointer.tx = (e.clientX / window.innerWidth - 0.5) * 1.6;
        pointer.ty = (e.clientY / window.innerHeight - 0.5) * 1.6;
      }, { passive: true });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !prefersReducedMotion && !raf) raf = requestAnimationFrame(tickHero);
      }, { threshold: 0.01 }).observe(heroCanvas);
    }

    window.addEventListener('resize', sizeHeroCanvas, { passive: true });
    sizeHeroCanvas();
    if (!prefersReducedMotion) raf = requestAnimationFrame(tickHero);
  }

  /* ------------------------------------------------------------------------
     5. NoctuaFlow Dark 3D Modular Sculpture (#noctua-sculpture)
     ------------------------------------------------------------------------ */
  const noctuaCanvas = document.getElementById('noctua-sculpture');
  if (noctuaCanvas && noctuaCanvas.getContext) {
    const ctx = noctuaCanvas.getContext('2d');
    const wrap = noctuaCanvas.parentElement;
    let w = 480, h = 410, dpr = 1;
    let t = 0.4;
    let pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let visible = true;
    let raf = null;

    function sizeNoctua() {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(240, Math.min(480, Math.round(rect.width - 24)));
      h = Math.round(w * 0.85);
      noctuaCanvas.width = w * dpr;
      noctuaCanvas.height = h * dpr;
      noctuaCanvas.style.width = `${w}px`;
      noctuaCanvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawNoctua();
    }

    function drawIsoBlock(cx, cy, s, shade) {
      const dx = s * 0.866;
      const dy = s * 0.5;
      // Top face
      const topG = ctx.createLinearGradient(cx - dx, cy - s, cx + dx, cy);
      topG.addColorStop(0, shade.topA);
      topG.addColorStop(1, shade.topB);
      ctx.fillStyle = topG;
      ctx.beginPath();
      ctx.moveTo(cx, cy - s);
      ctx.lineTo(cx + dx, cy - dy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx - dx, cy - dy);
      ctx.closePath();
      ctx.fill();
      // Left face
      ctx.fillStyle = shade.left;
      ctx.beginPath();
      ctx.moveTo(cx - dx, cy - dy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + s * 0.86);
      ctx.lineTo(cx - dx, cy + s * 0.36);
      ctx.closePath();
      ctx.fill();
      // Right face
      ctx.fillStyle = shade.right;
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - dy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + s * 0.86);
      ctx.lineTo(cx + dx, cy + s * 0.36);
      ctx.closePath();
      ctx.fill();
      // Crisp specular top-edge highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - dx, cy - dy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx, cy - dy);
      ctx.stroke();
    }

    function drawNoctua() {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5 + pointer.x * 10;
      const cy = h * 0.54 + pointer.y * 8;
      const s = Math.min(w, h) * 0.19;

      // Subtle atmospheric backdrop halo behind sculpture only
      const halo = ctx.createRadialGradient(cx, cy - s * 0.4, 8, cx, cy - s * 0.4, s * 3.1);
      halo.addColorStop(0, 'rgba(59, 91, 219, 0.22)');
      halo.addColorStop(0.5, 'rgba(229, 72, 43, 0.08)');
      halo.addColorStop(1, 'rgba(13, 14, 18, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy - s * 0.4, s * 3.1, 0, Math.PI * 2);
      ctx.fill();

      const dark = { topA: '#303441', topB: '#222630', left: '#171920', right: '#0F1116' };
      const mid = { topA: '#3D4254', topB: '#2A2F3D', left: '#1E212B', right: '#12141B' };
      const bob1 = Math.sin(t * 1.1) * 5;
      const bob2 = Math.sin(t * 1.1 + 1.8) * 6;
      const bob3 = Math.sin(t * 1.1 + 3.4) * 5;

      // Three interlocking modular prisms (Mesas, Caja, Inventario)
      drawIsoBlock(cx - s * 0.96, cy + s * 0.35 + bob1, s * 0.96, dark);
      drawIsoBlock(cx + s * 0.96, cy + s * 0.35 + bob2, s * 0.96, dark);
      drawIsoBlock(cx, cy - s * 0.38 + bob3, s * 1.02, mid);

      // Orbiting coral node symbolizing synced branches
      const ang = t * 0.9;
      const ox = cx + Math.cos(ang) * (s * 1.68);
      const oy = cy - s * 0.92 + Math.sin(ang) * (s * 0.44);
      const g = ctx.createRadialGradient(ox - 5, oy - 5, 2, ox, oy, s * 0.28);
      g.addColorStop(0, '#FF9675');
      g.addColorStop(0.55, '#E5482B');
      g.addColorStop(1, '#8C1D0D');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, oy, s * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }

    function tickNoctua() {
      if (!visible || document.hidden) { raf = null; return; }
      t += 0.015;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      drawNoctua();
      raf = requestAnimationFrame(tickNoctua);
    }

    if (isFinePointer && !prefersReducedMotion) {
      document.getElementById('software')?.addEventListener('pointermove', (e) => {
        const rect = document.getElementById('software').getBoundingClientRect();
        pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 1.5;
        pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 1.5;
      }, { passive: true });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !prefersReducedMotion && !raf) raf = requestAnimationFrame(tickNoctua);
      }, { threshold: 0.01 }).observe(noctuaCanvas);
    }

    window.addEventListener('resize', sizeNoctua, { passive: true });
    sizeNoctua();
    if (!prefersReducedMotion) raf = requestAnimationFrame(tickNoctua);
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
     8. NoctuaFlow Module Switcher & Work Filter
     ------------------------------------------------------------------------ */
  const nTabs = Array.from(document.querySelectorAll('[data-module]'));
  const nPanels = Array.from(document.querySelectorAll('[data-module-panel]'));
  nTabs.forEach((tab) => tab.addEventListener('click', () => {
    const key = tab.dataset.module;
    nTabs.forEach((t) => { const a = t === tab; t.classList.toggle('is-active', a); t.setAttribute('aria-pressed', String(a)); });
    nPanels.forEach((p) => { p.hidden = p.dataset.modulePanel !== key; });
  }));

  const fTabs = Array.from(document.querySelectorAll('[data-filter]'));
  const pTiles = Array.from(document.querySelectorAll('.project-tile'));
  fTabs.forEach((tab) => tab.addEventListener('click', () => {
    const filter = tab.dataset.filter;
    fTabs.forEach((t) => { const a = t === tab; t.classList.toggle('is-active', a); t.setAttribute('aria-pressed', String(a)); });
    if (filter === 'software') {
      document.getElementById('software')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else {
      pTiles.forEach((tile) => { tile.classList.remove('is-hidden'); tile.classList.add('is-visible'); });
    }
  }));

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
    if (e.key === 'Escape') {
      if (activeDialog) closeDialog(true);
      else if (mobileMenu?.classList.contains('is-open')) setMobileMenu(false);
    } else if (e.key === 'Tab') {
      if (activeDialog) trapFocus(activeDialog, e);
      else if (mobileMenu?.classList.contains('is-open')) trapFocus(mobileMenu, e);
    }
  });
})();
