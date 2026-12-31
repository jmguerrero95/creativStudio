/* ==========================================================================
   CreativStudio — Main Interactive Script (Vanilla JS)
   ========================================================================== */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '573208246257';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const footerYearEl = document.getElementById('footer-year');
  if (footerYearEl) {
    footerYearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Header Scroll State & Top Reading Progress Bar
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  let tickingScroll = false;

  function onScrollUpdate() {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 32);
    }
    if (progressBar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    tickingScroll = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!tickingScroll) {
        tickingScroll = true;
        requestAnimationFrame(onScrollUpdate);
      }
    },
    { passive: true }
  );
  onScrollUpdate();

  /* ------------------------------------------------------------------------
     3. Reveal on Scroll & Scroll-Spy (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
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
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );
    revealItems.forEach((el) => io.observe(el));
  }

  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    const sectionMap = navLinks
      .map((link) => {
        const id = link.getAttribute('href').slice(1);
        const section = document.getElementById(id);
        return section ? { link, section } : null;
      })
      .filter(Boolean);

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          sectionMap.forEach(({ link, section }) => {
            link.classList.toggle('is-current', section.id === id);
          });
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );
    sectionMap.forEach(({ section }) => spy.observe(section));
  }

  /* ------------------------------------------------------------------------
     4. Hero Interactive Canvas (Subtle Reactive Obsidian + Amber Mesh)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('hero-canvas');
  if (canvas && canvas.getContext && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d', { alpha: true });
    const heroSection = document.getElementById('inicio');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isHeroVisible = true;
    let time = 0;

    const pointer = { x: 0.72, y: 0.32, tx: 0.72, ty: 0.32 };
    const isMobile = () => window.innerWidth < 768;

    const blobs = [
      { rx: 0.74, ry: 0.28, r: 0.42, speed: 0.38, phase: 0, color: 'rgba(245, 158, 11, 0.12)' },
      { rx: 0.22, ry: 0.74, r: 0.44, speed: 0.28, phase: 2.2, color: 'rgba(245, 158, 11, 0.05)' },
      { rx: 0.56, ry: 0.54, r: 0.48, speed: 0.24, phase: 4.1, color: 'rgba(35, 42, 62, 0.48)' },
    ];

    function resizeCanvas() {
      if (!heroSection) return;
      const rect = heroSection.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.25 : 1.75);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawFrame() {
      if (!isHeroVisible || document.hidden) {
        rafId = null;
        return;
      }

      time += isMobile() ? 0.007 : 0.01;
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const maxDim = Math.max(width, height);

      blobs.forEach((b, idx) => {
        const swayX = Math.sin(time * b.speed + b.phase) * 0.05;
        const swayY = Math.cos(time * b.speed * 0.9 + b.phase) * 0.05;
        const influence = idx === 0 ? 0.12 : idx === 1 ? -0.04 : 0.03;
        const cx = (b.rx + swayX + (pointer.x - 0.5) * influence) * width;
        const cy = (b.ry + swayY + (pointer.y - 0.5) * influence) * height;
        const radius = b.r * maxDim;

        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        g.addColorStop(0, b.color);
        g.addColorStop(1, 'rgba(12, 14, 20, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!isMobile()) {
        const gap = Math.max(72, Math.round(minDim / 11));
        ctx.strokeStyle = 'rgba(244, 243, 239, 0.024)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = gap; x < width; x += gap) {
          ctx.moveTo(x + 0.5, 0);
          ctx.lineTo(x + 0.5, height);
        }
        for (let y = gap; y < height; y += gap) {
          ctx.moveTo(0, y + 0.5);
          ctx.lineTo(width, y + 0.5);
        }
        ctx.stroke();
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    function startLoop() {
      if (!rafId && isHeroVisible && !document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    if (heroSection && isDesktopPointer) {
      heroSection.addEventListener(
        'pointermove',
        (e) => {
          const rect = heroSection.getBoundingClientRect();
          pointer.tx = (e.clientX - rect.left) / Math.max(1, rect.width);
          pointer.ty = (e.clientY - rect.top) / Math.max(1, rect.height);
        },
        { passive: true }
      );
    }

    if ('IntersectionObserver' in window && heroSection) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0].isIntersecting;
          if (isHeroVisible) startLoop();
        },
        { threshold: 0.01 }
      );
      heroObserver.observe(heroSection);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) startLoop();
    });

    window.addEventListener('resize', resizeCanvas, { passive: true });
    resizeCanvas();
    startLoop();
  }

  /* ------------------------------------------------------------------------
     5. Desktop-only Border Spotlight & Discreet Magnetic Buttons
     ------------------------------------------------------------------------ */
  if (isDesktopPointer && !prefersReducedMotion) {
    document.querySelectorAll('[data-spotlight]').forEach((card) => {
      card.addEventListener(
        'pointermove',
        (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
          card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
        },
        { passive: true }
      );
    });

    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - (rect.left + rect.width / 2);
        const y = e.clientY - (rect.top + rect.height / 2);
        el.style.transform = `translate3d(${(x * 0.14).toFixed(1)}px, ${(y * 0.16).toFixed(1)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMobileMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('lock-scroll', open);
    if (!open) {
      menuToggle.focus();
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('is-open');
      setMobileMenu(!isOpen);
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });
  }

  /* ------------------------------------------------------------------------
     7. Project Filter Pill (Single-line)
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      projectCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          card.classList.add('is-visible');
        }
      });
      onScrollUpdate();
    });
  });

  /* ------------------------------------------------------------------------
     8. Per-Card Escritorio | Móvil View Switch
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.project-card[data-view]').forEach((card) => {
    const viewBtns = Array.from(card.querySelectorAll('[data-view-btn]'));
    viewBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.viewBtn;
        card.dataset.view = view;
        viewBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });
  });

  /* ------------------------------------------------------------------------
     9. NoctuaFlow Interactive Module Explorer (No Fake Metrics)
     ------------------------------------------------------------------------ */
  const moduleTabs = Array.from(document.querySelectorAll('[data-module]'));
  const modulePanels = Array.from(document.querySelectorAll('[data-module-panel]'));

  moduleTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.module;
      moduleTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', String(active));
      });
      modulePanels.forEach((panel) => {
        const active = panel.dataset.modulePanel === target;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });
    });
  });

  /* ------------------------------------------------------------------------
     10. Services Accordion
     ------------------------------------------------------------------------ */
  const serviceItems = Array.from(document.querySelectorAll('.service-item'));
  serviceItems.forEach((item) => {
    const trigger = item.querySelector('.service-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      serviceItems.forEach((other) => {
        const otherBtn = other.querySelector('.service-trigger');
        other.classList.remove('is-open');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     11. Project Configurator Engine (No Prices — Scope + Delivery Time)
     ------------------------------------------------------------------------ */
  const cfgState = {
    sector: 'Empresa / Servicios',
    typeKey: 'interactiva',
    typeLabel: 'Web interactiva (reservas, calculadoras, flujos)',
    minDays: 10,
    maxDays: 15,
    extras: new Map(),
  };

  const sectorBtns = Array.from(document.querySelectorAll('[data-sector]'));
  const typeBtns = Array.from(document.querySelectorAll('[data-type]'));
  const extraBtns = Array.from(document.querySelectorAll('[data-extra]'));
  const businessInput = document.getElementById('cfg-business-name');
  const cfgEstimate = document.getElementById('cfg-estimate');
  const cfgEstimateSub = document.getElementById('cfg-estimate-sub');
  const cfgSumSector = document.getElementById('cfg-summary-sector');
  const cfgSumType = document.getElementById('cfg-summary-type');
  const cfgSumExtras = document.getElementById('cfg-summary-extras');
  const cfgWhatsappBtn = document.getElementById('cfg-whatsapp-btn');

  function formatDuration(minDays, maxDays) {
    if (maxDays > 20) {
      const minW = Math.ceil(minDays / 5);
      const maxW = Math.ceil(maxDays / 5);
      return minW === maxW ? `${minW} semanas` : `${minW} a ${maxW} semanas`;
    }
    return minDays === maxDays ? `${minDays} días hábiles` : `${minDays} a ${maxDays} días hábiles`;
  }

  function updateConfiguratorUI() {
    let extraDays = 0;
    cfgState.extras.forEach((d) => {
      extraDays += d;
    });
    const totalMin = cfgState.minDays + extraDays;
    const totalMax = cfgState.maxDays + extraDays;
    const durationText = formatDuration(totalMin, totalMax);
    const extrasList = Array.from(cfgState.extras.keys());
    const extrasText = extrasList.length ? extrasList.join(', ') : 'Ninguno seleccionado';
    const businessName = businessInput ? businessInput.value.trim() : '';

    if (cfgEstimate) cfgEstimate.textContent = durationText;
    if (cfgEstimateSub) cfgEstimateSub.hidden = cfgState.typeKey !== 'software';
    if (cfgSumSector) cfgSumSector.textContent = cfgState.sector;
    if (cfgSumType) cfgSumType.textContent = cfgState.typeLabel;
    if (cfgSumExtras) cfgSumExtras.textContent = extrasText;

    const lines = [
      'Hola CreativStudio, armé mi resumen en el configurador:',
      businessName ? `• Negocio: ${businessName}` : null,
      `• Sector: ${cfgState.sector}`,
      `• Tipo de proyecto: ${cfgState.typeLabel}`,
      `• Extras: ${extrasList.length ? extrasList.join(', ') : 'Ninguno'}`,
      `• Tiempo estimado: ${durationText}`,
      '',
      'Me gustaría revisar la vista previa inicial y disponibilidad.',
    ].filter((line) => line !== null);

    if (cfgWhatsappBtn) {
      cfgWhatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    }
  }

  function selectSector(sectorName) {
    cfgState.sector = sectorName;
    sectorBtns.forEach((b) => {
      const active = b.dataset.sector === sectorName;
      b.classList.toggle('is-selected', active);
      b.setAttribute('aria-pressed', String(active));
    });
    updateConfiguratorUI();
  }

  function selectType(typeKey) {
    const match = typeBtns.find((b) => b.dataset.type === typeKey);
    if (!match) return;
    cfgState.typeKey = typeKey;
    cfgState.typeLabel = match.dataset.label;
    cfgState.minDays = Number(match.dataset.min) || 10;
    cfgState.maxDays = Number(match.dataset.max) || 15;
    typeBtns.forEach((b) => {
      const active = b === match;
      b.classList.toggle('is-selected', active);
      b.setAttribute('aria-pressed', String(active));
    });
    updateConfiguratorUI();
  }

  sectorBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectSector(btn.dataset.sector));
  });

  typeBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectType(btn.dataset.type));
  });

  extraBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const label = btn.dataset.extra;
      const days = Number(btn.dataset.days) || 0;
      const selected = !cfgState.extras.has(label);
      if (selected) {
        cfgState.extras.set(label, days);
      } else {
        cfgState.extras.delete(label);
      }
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', String(selected));
      updateConfiguratorUI();
    });
  });

  if (businessInput) {
    businessInput.addEventListener('input', updateConfiguratorUI);
  }

  document.querySelectorAll('[data-prefill-sector][data-prefill-type]').forEach((link) => {
    link.addEventListener('click', () => {
      selectSector(link.dataset.prefillSector);
      selectType(link.dataset.prefillType);
    });
  });

  updateConfiguratorUI();

  /* ------------------------------------------------------------------------
     12. Accessible Case Study Drawer & Legal Modals (z-index: 9999)
     ------------------------------------------------------------------------ */
  const CASE_STUDIES = {
    aliso: {
      code: 'CASO 01 / 04',
      title: 'ALISO Glamping',
      sector: 'Hotelería y Turismo · Sitio en vivo',
      url: 'https://jmguerrero95.github.io/Aliso-glamping/',
      desktopImg: 'assets/img/projects/aliso-desktop.webp',
      desktopAlt: 'Captura de escritorio de ALISO Glamping',
      mobileImg: 'assets/img/projects/aliso-mobile.webp',
      mobileAlt: 'Captura móvil de ALISO Glamping',
      challenge:
        'Reducir la dependencia de intermediarios ofreciendo una experiencia clara que permite cotizar y reservar refugios en segundos desde el celular.',
      features: [
        'Motor de reservas por fechas, huéspedes y refugio',
        'Multimoneda COP / USD y cambio de idioma ES / EN',
        'Cupones de descuento y desglose automático de IVA',
        'Mapa interactivo de la finca y bonos de regalo',
      ],
      prefillSector: 'Hotelería / Turismo',
      prefillType: 'interactiva',
    },
    aurea: {
      code: 'CASO 02 / 04',
      title: 'Aurea Dental',
      sector: 'Salud y Estética · Sitio en vivo',
      url: 'https://jmguerrero95.github.io/odontologia-aurea-dental/',
      desktopImg: 'assets/img/projects/aurea-desktop.webp',
      desktopAlt: 'Captura de escritorio de Aurea Dental',
      mobileImg: 'assets/img/projects/aurea-mobile.webp',
      mobileAlt: 'Captura móvil de Aurea Dental',
      challenge:
        'Generar confianza clínica inmediata y permitir que el paciente calcule sus cuotas estimadas antes de agendar valoración.',
      features: [
        'Calculadora de cuotas en COP según tratamiento',
        'Agendamiento por procedimiento y especialista',
        'Acceso directo a urgencias odontológicas y WhatsApp',
        'Documentación legal y privacidad integrada',
      ],
      prefillSector: 'Salud / Clínica',
      prefillType: 'interactiva',
    },
    sanlucas: {
      code: 'CASO 03 / 04',
      title: 'Hospital Veterinario San Lucas',
      sector: 'Servicios Médicos 24/7 · Sitio en vivo',
      url: 'https://jmguerrero95.github.io/HospVeterinaria-sanlucas/',
      desktopImg: 'assets/img/projects/sanlucas-desktop.webp',
      desktopAlt: 'Captura de escritorio del Hospital Veterinario San Lucas',
      mobileImg: 'assets/img/projects/sanlucas-mobile.webp',
      mobileAlt: 'Captura móvil del Hospital Veterinario San Lucas',
      challenge:
        'Ayudar a tutores a distinguir una urgencia real de una consulta programada, con navegación clara en momentos críticos.',
      features: [
        'Triaje de urgencias en vivo con orientación inmediata',
        'Calendario preventivo para perro y gato',
        'Descarga directa de citas en formato .ics',
        'Accesos fijos de urgencia 24/7 en móvil',
      ],
      prefillSector: 'Veterinaria',
      prefillType: 'interactiva',
    },
    soliva: {
      code: 'CASO 04 / 04',
      title: 'SÓLIVA Casa Termal & Spa',
      sector: 'Bienestar y Lujo · Sitio en vivo',
      url: 'https://jmguerrero95.github.io/soliva-spa/',
      desktopImg: 'assets/img/projects/soliva-desktop.webp',
      desktopAlt: 'Captura de escritorio de SÓLIVA Casa Termal y Spa',
      mobileImg: 'assets/img/projects/soliva-mobile.webp',
      mobileAlt: 'Captura móvil de SÓLIVA Casa Termal y Spa',
      challenge:
        'Traducir la calma de una casa termal en una web que guíe hacia el ritual ideal, bonos regalo y membresías.',
      features: [
        'Circuito termal interactivo de 5 salas',
        'Concierge sensorial para recomendar tratamientos',
        'Bonos regalo con dedicatoria personalizada',
        'Planes de membresía y horarios claros',
      ],
      prefillSector: 'Spa / Bienestar',
      prefillType: 'interactiva',
    },
  };

  const backdrop = document.getElementById('backdrop');
  const caseDrawer = document.getElementById('case-drawer');
  const drawerCode = document.getElementById('drawer-code');
  const drawerTitle = document.getElementById('drawer-title');
  const drawerSector = document.getElementById('drawer-sector');
  const drawerDesktopImg = document.getElementById('drawer-img-desktop');
  const drawerMobileImg = document.getElementById('drawer-img-mobile');
  const drawerChallenge = document.getElementById('drawer-challenge');
  const drawerFeatures = document.getElementById('drawer-features');
  const drawerLiveLink = document.getElementById('drawer-live-link');
  const drawerSimilarBtn = document.getElementById('drawer-similar-btn');

  let activeDialog = null;
  let lastTriggerEl = null;
  let currentCaseKey = null;

  function openDialog(dialogEl, triggerEl) {
    if (!dialogEl || !backdrop) return;
    lastTriggerEl = triggerEl || document.activeElement;
    activeDialog = dialogEl;
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    dialogEl.classList.add('is-open');
    dialogEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock-scroll');
    const closeBtn = dialogEl.querySelector('[data-close-dialog]');
    if (closeBtn) {
      setTimeout(() => closeBtn.focus(), 60);
    }
  }

  function closeActiveDialog(restoreFocus = true) {
    if (!activeDialog || !backdrop) return;
    activeDialog.classList.remove('is-open');
    activeDialog.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock-scroll');
    const toFocus = lastTriggerEl;
    activeDialog = null;
    lastTriggerEl = null;
    if (restoreFocus && toFocus && typeof toFocus.focus === 'function') {
      toFocus.focus();
    }
  }

  document.querySelectorAll('[data-open-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.openCase;
      const data = CASE_STUDIES[key];
      if (!data || !caseDrawer) return;
      currentCaseKey = key;
      if (drawerCode) drawerCode.textContent = data.code;
      if (drawerTitle) drawerTitle.textContent = data.title;
      if (drawerSector) drawerSector.textContent = data.sector;
      if (drawerDesktopImg) {
        drawerDesktopImg.src = data.desktopImg;
        drawerDesktopImg.alt = data.desktopAlt;
      }
      if (drawerMobileImg) {
        drawerMobileImg.src = data.mobileImg;
        drawerMobileImg.alt = data.mobileAlt;
      }
      if (drawerChallenge) drawerChallenge.textContent = data.challenge;
      if (drawerFeatures) {
        drawerFeatures.innerHTML = data.features.map((f) => `<li>${f}</li>`).join('');
      }
      if (drawerLiveLink) {
        drawerLiveLink.href = data.url;
      }
      openDialog(caseDrawer, btn);
    });
  });

  if (drawerSimilarBtn) {
    drawerSimilarBtn.addEventListener('click', () => {
      const data = CASE_STUDIES[currentCaseKey];
      closeActiveDialog(false);
      if (data) {
        selectSector(data.prefillSector);
        selectType(data.prefillType);
      }
      const target = document.getElementById('cotizador');
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modal = document.getElementById(btn.dataset.openModal);
      if (modal) openDialog(modal, btn);
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => closeActiveDialog(true));
  });

  if (backdrop) {
    backdrop.addEventListener('click', () => closeActiveDialog(true));
  }

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);
  }

  function trapFocus(container, e) {
    const focusables = getFocusable(container);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (activeDialog) {
        closeActiveDialog(true);
      } else if (mobileMenu && mobileMenu.classList.contains('is-open')) {
        setMobileMenu(false);
      }
      return;
    }
    if (e.key === 'Tab') {
      if (activeDialog) {
        trapFocus(activeDialog, e);
      } else if (mobileMenu && mobileMenu.classList.contains('is-open')) {
        trapFocus(mobileMenu, e);
      }
    }
  });
})();
