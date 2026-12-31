/* ==========================================================================
   CreativStudio — Editorial Product & Engineering Studio Interactions
   ========================================================================== */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '573208246257';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Footer Year & Header Scroll State
     ------------------------------------------------------------------------ */
  const footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  const header = document.getElementById('site-header');
  const onScroll = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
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
      { threshold: 0.06, rootMargin: '0px 0px -28px 0px' }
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
     4. Hero Interactive Showcase Switcher
     ------------------------------------------------------------------------ */
  const HERO_PROJECTS = [
    {
      label: 'Hotelería y Turismo · Abrir en vivo',
      url: 'https://jmguerrero95.github.io/Aliso-glamping/',
      aria: 'Abrir ALISO Glamping en vivo',
    },
    {
      label: 'Salud y Estética · Abrir en vivo',
      url: 'https://jmguerrero95.github.io/odontologia-aurea-dental/',
      aria: 'Abrir Aurea Dental en vivo',
    },
    {
      label: 'Servicios Médicos 24/7 · Abrir en vivo',
      url: 'https://jmguerrero95.github.io/HospVeterinaria-sanlucas/',
      aria: 'Abrir Hospital Veterinario San Lucas en vivo',
    },
    {
      label: 'Bienestar y Lujo · Abrir en vivo',
      url: 'https://jmguerrero95.github.io/soliva-spa/',
      aria: 'Abrir SÓLIVA Casa Termal y Spa en vivo',
    },
  ];

  const heroTabs = Array.from(document.querySelectorAll('[data-hero-tab]'));
  const heroSlides = Array.from(document.querySelectorAll('[data-hero-slide]'));
  const heroFrameLink = document.getElementById('hero-frame-link');
  const heroLiveLink = document.getElementById('hero-live-link');
  const heroLiveLabel = document.getElementById('hero-live-label');
  const heroShowcase = document.getElementById('hero-showcase');

  let heroIdx = 0;
  let heroTimer = null;
  let heroPausedByUser = false;

  function setHeroSlide(idx) {
    const data = HERO_PROJECTS[idx];
    if (!data) return;
    heroIdx = idx;
    heroSlides.forEach((s) => s.classList.toggle('is-active', Number(s.dataset.heroSlide) === idx));
    heroTabs.forEach((t) => {
      const active = Number(t.dataset.heroTab) === idx;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-pressed', String(active));
    });
    if (heroFrameLink) {
      heroFrameLink.href = data.url;
      heroFrameLink.setAttribute('aria-label', data.aria);
    }
    if (heroLiveLink) heroLiveLink.href = data.url;
    if (heroLiveLabel) heroLiveLabel.textContent = data.label;
  }

  function startHeroCycle() {
    if (prefersReducedMotion || heroPausedByUser || heroTimer) return;
    heroTimer = setInterval(() => {
      if (!document.hidden) setHeroSlide((heroIdx + 1) % HERO_PROJECTS.length);
    }, 5200);
  }

  function stopHeroCycle() {
    if (heroTimer) {
      clearInterval(heroTimer);
      heroTimer = null;
    }
  }

  heroTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      heroPausedByUser = true;
      stopHeroCycle();
      setHeroSlide(Number(tab.dataset.heroTab));
    });
  });

  if (heroShowcase) {
    heroShowcase.addEventListener('mouseenter', stopHeroCycle);
    heroShowcase.addEventListener('mouseleave', startHeroCycle);
    startHeroCycle();
  }

  /* ------------------------------------------------------------------------
     5. Selected Work Filter (Todos / Webs en vivo / Software a medida)
     ------------------------------------------------------------------------ */
  const filterTabs = Array.from(document.querySelectorAll('[data-filter]'));
  const workItems = Array.from(document.querySelectorAll('.work-item'));
  const softwareSection = document.getElementById('software');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', String(active));
      });
      if (filter === 'software') {
        workItems.forEach((item) => item.classList.add('is-hidden'));
        if (softwareSection) {
          softwareSection.classList.remove('is-filtered-out');
          softwareSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      } else {
        workItems.forEach((item) => {
          item.classList.remove('is-hidden');
          item.classList.add('is-visible');
        });
        if (softwareSection) {
          softwareSection.classList.remove('is-filtered-out');
        }
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. NoctuaFlow Module Switcher (Honest — No Fake Metrics)
     ------------------------------------------------------------------------ */
  const moduleTabs = Array.from(document.querySelectorAll('[data-module]'));
  const modulePanels = Array.from(document.querySelectorAll('[data-module-panel]'));

  moduleTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.module;
      moduleTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', String(active));
      });
      modulePanels.forEach((p) => {
        p.hidden = p.dataset.modulePanel !== key;
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Scope & Timeline Configurator (NO PUBLIC PRICES)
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
    cfgState.extras.forEach((d) => { extraDays += d; });
    const duration = formatDuration(cfgState.minDays + extraDays, cfgState.maxDays + extraDays);
    const extrasList = Array.from(cfgState.extras.keys());
    const business = businessInput ? businessInput.value.trim() : '';

    if (cfgEstimate) cfgEstimate.textContent = duration;
    if (cfgEstimateSub) cfgEstimateSub.hidden = cfgState.typeKey !== 'software';
    if (cfgSumSector) cfgSumSector.textContent = cfgState.sector;
    if (cfgSumType) cfgSumType.textContent = cfgState.typeLabel;
    if (cfgSumExtras) cfgSumExtras.textContent = extrasList.length ? extrasList.join(', ') : 'Ninguno seleccionado';

    const lines = [
      'Hola CreativStudio, armé mi resumen en el configurador:',
      business ? `• Negocio: ${business}` : null,
      `• Sector: ${cfgState.sector}`,
      `• Tipo de proyecto: ${cfgState.typeLabel}`,
      `• Extras: ${extrasList.length ? extrasList.join(', ') : 'Ninguno'}`,
      `• Plazo máximo estimado: ${duration}`,
      '',
      'Me gustaría validar la vista previa inicial y disponibilidad.',
    ].filter((l) => l !== null);

    if (cfgWhatsappBtn) {
      cfgWhatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    }
  }

  function selectSector(name) {
    cfgState.sector = name;
    sectorBtns.forEach((b) => {
      const active = b.dataset.sector === name;
      b.classList.toggle('is-selected', active);
      b.setAttribute('aria-pressed', String(active));
    });
    updateConfiguratorUI();
  }

  function selectType(key) {
    const match = typeBtns.find((b) => b.dataset.type === key);
    if (!match) return;
    cfgState.typeKey = key;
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

  sectorBtns.forEach((b) => b.addEventListener('click', () => selectSector(b.dataset.sector)));
  typeBtns.forEach((b) => b.addEventListener('click', () => selectType(b.dataset.type)));
  extraBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const label = b.dataset.extra;
      const days = Number(b.dataset.days) || 0;
      const selected = !cfgState.extras.has(label);
      if (selected) cfgState.extras.set(label, days);
      else cfgState.extras.delete(label);
      b.classList.toggle('is-selected', selected);
      b.setAttribute('aria-pressed', String(selected));
      updateConfiguratorUI();
    });
  });
  if (businessInput) businessInput.addEventListener('input', updateConfiguratorUI);

  document.querySelectorAll('[data-prefill-sector][data-prefill-type]').forEach((link) => {
    link.addEventListener('click', () => {
      selectSector(link.dataset.prefillSector);
      selectType(link.dataset.prefillType);
    });
  });

  updateConfiguratorUI();

  /* ------------------------------------------------------------------------
     8. Accessible Case Study Drawer (Escritorio | Móvil) & Legal Modals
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
      mobileCopy: 'Barra fija inferior con tarifa de referencia y acceso inmediato a reserva sin perder legibilidad en el selector de fechas.',
      challenge: 'Reducir la dependencia de intermediarios ofreciendo una experiencia clara para cotizar y reservar refugios en segundos desde el celular.',
      features: [
        'Motor de reservas por fechas, huéspedes y refugio',
        'Conversión multimoneda COP / USD e idioma ES / EN',
        'Validación de cupones y cálculo automático de IVA',
        'Mapa interactivo de la finca y bonos regalo',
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
      mobileCopy: 'Navegación inferior con acciones rápidas para agendar valoración, escribir por WhatsApp o llamar a urgencias desde un pulgar.',
      challenge: 'Transmitir rigor clínico y permitir que el paciente entienda sus cuotas estimadas antes de solicitar valoración.',
      features: [
        'Calculadora interactiva de cuotas en COP',
        'Agendamiento por tratamiento y especialista',
        'Acceso rápido a urgencias odontológicas y WhatsApp',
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
      mobileCopy: 'Prioridad total a urgencias 24/7, WhatsApp y cita en línea visibles al instante cuando el tutor consulta desde el teléfono.',
      challenge: 'Guiar en segundos a tutores de perros y gatos para distinguir urgencias reales de consultas preventivas.',
      features: [
        'Triaje de urgencias con orientación inmediata',
        'Calendario preventivo separado por especie',
        'Descarga directa de citas en formato .ics',
        'Accesos permanentes a guardia 24/7 en móvil',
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
      desktopAlt: 'Captura de escritorio de SÓLIVA Casa Termal & Spa',
      mobileImg: 'assets/img/projects/soliva-mobile.webp',
      mobileAlt: 'Captura móvil de SÓLIVA Casa Termal & Spa',
      mobileCopy: 'Ritmo visual sereno adaptado a pantalla vertical con reserva directa y acceso limpio a la carta de rituales.',
      challenge: 'Traducir la calma de una casa termal en una web que recomiende rituales, facilite bonos regalo y presente membresías.',
      features: [
        'Circuito termal interactivo de 5 salas',
        'Concierge sensorial para elegir experiencias',
        'Bonos regalo con dedicatoria personalizada',
        'Membresías y horarios visibles en portada',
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
  const drawerPreviewDesktop = document.getElementById('drawer-preview-desktop');
  const drawerPreviewMobile = document.getElementById('drawer-preview-mobile');
  const drawerImgDesktop = document.getElementById('drawer-img-desktop');
  const drawerImgMobile = document.getElementById('drawer-img-mobile');
  const drawerMobileCopy = document.getElementById('drawer-mobile-copy');
  const drawerChallenge = document.getElementById('drawer-challenge');
  const drawerFeatures = document.getElementById('drawer-features');
  const drawerLiveLink = document.getElementById('drawer-live-link');
  const drawerSimilarBtn = document.getElementById('drawer-similar-btn');
  const drawerViewBtns = Array.from(document.querySelectorAll('[data-drawer-view]'));

  let activeDialog = null;
  let lastTrigger = null;
  let currentCaseKey = null;

  function setDrawerView(view) {
    const isMobile = view === 'mobile';
    if (drawerPreviewDesktop) drawerPreviewDesktop.hidden = isMobile;
    if (drawerPreviewMobile) drawerPreviewMobile.hidden = !isMobile;
    drawerViewBtns.forEach((b) => {
      const active = b.dataset.drawerView === view;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  }

  drawerViewBtns.forEach((b) => b.addEventListener('click', () => setDrawerView(b.dataset.drawerView)));

  function openDialog(el, trigger) {
    if (!el || !backdrop) return;
    lastTrigger = trigger || document.activeElement;
    activeDialog = el;
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock-scroll');
    const closeBtn = el.querySelector('[data-close-dialog]');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 50);
  }

  function closeDialog(restore = true) {
    if (!activeDialog || !backdrop) return;
    activeDialog.classList.remove('is-open');
    activeDialog.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock-scroll');
    const toFocus = lastTrigger;
    activeDialog = null;
    lastTrigger = null;
    if (restore && toFocus && typeof toFocus.focus === 'function') toFocus.focus();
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
      if (drawerImgDesktop) { drawerImgDesktop.src = data.desktopImg; drawerImgDesktop.alt = data.desktopAlt; }
      if (drawerImgMobile) { drawerImgMobile.src = data.mobileImg; drawerImgMobile.alt = data.mobileAlt; }
      if (drawerMobileCopy) drawerMobileCopy.textContent = data.mobileCopy;
      if (drawerChallenge) drawerChallenge.textContent = data.challenge;
      if (drawerFeatures) drawerFeatures.innerHTML = data.features.map((f) => `<li>${f}</li>`).join('');
      if (drawerLiveLink) drawerLiveLink.href = data.url;
      setDrawerView('desktop');
      openDialog(caseDrawer, btn);
    });
  });

  if (drawerSimilarBtn) {
    drawerSimilarBtn.addEventListener('click', () => {
      const data = CASE_STUDIES[currentCaseKey];
      closeDialog(false);
      if (data) {
        selectSector(data.prefillSector);
        selectType(data.prefillType);
      }
      document.getElementById('cotizador')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modal = document.getElementById(btn.dataset.openModal);
      if (modal) openDialog(modal, btn);
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => btn.addEventListener('click', () => closeDialog(true)));
  if (backdrop) backdrop.addEventListener('click', () => closeDialog(true));

  function trapFocus(container, e) {
    const focusables = Array.from(
      container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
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
      if (activeDialog) closeDialog(true);
      else if (mobileMenu?.classList.contains('is-open')) setMobileMenu(false);
    } else if (e.key === 'Tab') {
      if (activeDialog) trapFocus(activeDialog, e);
      else if (mobileMenu?.classList.contains('is-open')) trapFocus(mobileMenu, e);
    }
  });
})();
