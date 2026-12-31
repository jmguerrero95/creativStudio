/* ==========================================================================
   CreativStudio — Main Interactive Script (Vanilla JS)
   ========================================================================== */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '573208246257';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. Live Colombia Clock (America/Bogota)
     ------------------------------------------------------------------------ */
  const liveClockEl = document.getElementById('live-clock');
  const mobileClockEl = document.getElementById('mobile-clock');
  const footerYearEl = document.getElementById('footer-year');

  function updateClock() {
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat('es-CO', {
        timeZone: 'America/Bogota',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(now);
      const label = `CO · ${formatted}`;
      if (liveClockEl) liveClockEl.textContent = label;
      if (mobileClockEl) mobileClockEl.textContent = label;
    } catch {
      if (liveClockEl) liveClockEl.textContent = 'CO · GMT-5';
    }
  }

  updateClock();
  setInterval(updateClock, 30000);
  if (footerYearEl) {
    footerYearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Header scroll state & Top reading progress bar
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  const parallaxFrames = Array.from(document.querySelectorAll('[data-parallax]'));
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

    if (!prefersReducedMotion && parallaxFrames.length && window.innerWidth >= 768) {
      const vh = window.innerHeight;
      parallaxFrames.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        const speed = Number(el.dataset.parallax) || 20;
        const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const offset = Math.max(-speed, Math.min(speed, progress * speed));
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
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
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );
    revealItems.forEach((el) => io.observe(el));
  }

  // Active nav link scroll-spy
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
     4. Hero Interactive Canvas (Organic Obsidian + Amber Light Mesh)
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

    const pointer = { x: 0.68, y: 0.34, tx: 0.68, ty: 0.34 };
    const isMobile = () => window.innerWidth < 768;

    const blobs = [
      { rx: 0.72, ry: 0.28, r: 0.42, speed: 0.42, phase: 0, color: 'rgba(245, 158, 11, 0.14)' },
      { rx: 0.24, ry: 0.72, r: 0.46, speed: 0.31, phase: 2.1, color: 'rgba(245, 158, 11, 0.06)' },
      { rx: 0.56, ry: 0.58, r: 0.5, speed: 0.26, phase: 4.3, color: 'rgba(35, 42, 62, 0.55)' },
    ];

    function resizeCanvas() {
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

      time += isMobile() ? 0.008 : 0.011;
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;

      ctx.clearRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const maxDim = Math.max(width, height);

      // Soft organic glowing orbs
      blobs.forEach((b, idx) => {
        const swayX = Math.sin(time * b.speed + b.phase) * 0.06;
        const swayY = Math.cos(time * b.speed * 0.9 + b.phase) * 0.06;
        const influence = idx === 0 ? 0.14 : idx === 1 ? -0.05 : 0.04;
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

      // Architectural subtle grid lines drifting gently on desktop
      if (!isMobile()) {
        const gap = Math.max(68, Math.round(minDim / 11));
        ctx.strokeStyle = 'rgba(244, 243, 239, 0.028)';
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

        // Crisp subtle interactive light ring following cursor
        const px = pointer.x * width;
        const py = pointer.y * height;
        const cursorGrad = ctx.createRadialGradient(px, py, 0, px, py, 240);
        cursorGrad.addColorStop(0, 'rgba(245, 158, 11, 0.09)');
        cursorGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = cursorGrad;
        ctx.beginPath();
        ctx.arc(px, py, 240, 0, Math.PI * 2);
        ctx.fill();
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
     5. Desktop-only Custom Cursor, Magnetic Buttons & 3D Tilt Cards
     ------------------------------------------------------------------------ */
  if (isDesktopPointer && !prefersReducedMotion) {
    const cursorEl = document.getElementById('custom-cursor');
    const cursorLabelEl = document.getElementById('cursor-label');
    if (cursorEl && cursorLabelEl) {
      let cx = window.innerWidth / 2;
      let cy = window.innerHeight / 2;
      let tx = cx;
      let ty = cy;

      const animateCursor = () => {
        cx += (tx - cx) * 0.18;
        cy += (ty - cy) * 0.18;
        cursorEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        requestAnimationFrame(animateCursor);
      };
      requestAnimationFrame(animateCursor);

      window.addEventListener(
        'pointermove',
        (e) => {
          tx = e.clientX;
          ty = e.clientY;
          cursorEl.classList.add('is-visible');
        },
        { passive: true }
      );

      document.addEventListener('pointerleave', () => {
        cursorEl.classList.remove('is-visible');
      });

      document.addEventListener('mouseover', (e) => {
        const pillTarget = e.target.closest('[data-cursor]');
        if (pillTarget) {
          const text = pillTarget.getAttribute('data-cursor') || '';
          cursorLabelEl.textContent = text;
          cursorEl.classList.add('is-pill');
          cursorEl.classList.remove('is-hover');
          return;
        }
        const interactive = e.target.closest('a, button, summary');
        if (interactive) {
          cursorEl.classList.add('is-hover');
          cursorEl.classList.remove('is-pill');
          cursorLabelEl.textContent = '';
          return;
        }
        cursorEl.classList.remove('is-pill', 'is-hover');
        cursorLabelEl.textContent = '';
      });
    }

    // Magnetic buttons
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - (rect.left + rect.width / 2);
        const y = e.clientY - (rect.top + rect.height / 2);
        el.style.transform = `translate3d(${(x * 0.18).toFixed(1)}px, ${(y * 0.2).toFixed(1)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });

    // Subtle 3D tilt on project cards
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-py * 3.4).toFixed(2);
        const ry = (px * 3.4).toFixed(2);
        card.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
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
      link.addEventListener('click', () => {
        setMobileMenu(false);
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Project Filter Tabs
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const projectsGrid = document.getElementById('projects-grid');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (projectsGrid) {
        projectsGrid.classList.toggle('is-filtered', filter !== 'all');
      }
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
     8. NoctuaFlow Interactive SaaS Branch Switcher
     ------------------------------------------------------------------------ */
  const NOCTUA_DATA = {
    cabecera: {
      sales: '$8.420.000',
      salesDelta: '+18% vs. viernes',
      tables: '14 / 18',
      tablesDelta: '78% ocupación',
      ticket: '$184.500',
      ticketDelta: 'Tiempo barra 3m 20s',
      stock: '2 insumos',
      stockDelta: 'Reposición pendiente',
      zone: 'Salón + Terraza',
      queue: '4 abiertas',
      bars: [26, 38, 54, 68, 96, 88, 72, 49],
      tiles: [
        ['M-01', '$412k', 'busy'],
        ['M-02', '$285k', 'busy'],
        ['M-03', 'Cuenta', 'pay'],
        ['M-04', 'Libre', ''],
        ['T-01', '$640k', 'busy'],
        ['T-02', '$198k', 'busy'],
        ['T-03', 'Libre', ''],
        ['T-04', 'Cuenta', 'pay'],
      ],
      tickets: [
        ['Mesa T-01 · 3× Negroni', 'Barra central · hace 1 min', 'Preparando', ''],
        ['Mesa M-02 · Tabla de carnes', 'Cocina · hace 4 min', 'Lista', 'ok'],
        ['Ginebra London Dry', 'Inventario · quedan 2 bot.', 'Stock bajo', 'alert'],
        ['Cierre de turno · Sede 1', 'Arqueo sin diferencias', 'Conciliado', 'ok'],
      ],
    },
    provenza: {
      sales: '$11.960.000',
      salesDelta: '+24% vs. viernes',
      tables: '19 / 22',
      tablesDelta: '86% ocupación',
      ticket: '$218.000',
      ticketDelta: 'Tiempo barra 2m 50s',
      stock: '1 insumo',
      stockDelta: 'Hielo artesanal bajo',
      zone: 'Rooftop + Barra',
      queue: '6 abiertas',
      bars: [34, 48, 66, 82, 92, 100, 84, 62],
      tiles: [
        ['R-01', '$890k', 'busy'],
        ['R-02', '$510k', 'busy'],
        ['R-03', '$340k', 'busy'],
        ['R-04', 'Cuenta', 'pay'],
        ['B-01', '$260k', 'busy'],
        ['B-02', 'Libre', ''],
        ['B-03', '$720k', 'busy'],
        ['B-04', 'Cuenta', 'pay'],
      ],
      tickets: [
        ['Mesa R-01 · Botella Mezcal', 'Rooftop · hace 30 seg', 'En camino', 'ok'],
        ['Mesa R-03 · 4× Old Fashioned', 'Barra norte · hace 2 min', 'Preparando', ''],
        ['Hielo cristal cubo', 'Cava · 18% restante', 'Stock bajo', 'alert'],
        ['Corte parcial 23:00', 'Datafonos sincronizados', 'Al día', 'ok'],
      ],
    },
    all: {
      sales: '$20.380.000',
      salesDelta: '2 sedes conectadas',
      tables: '33 / 40',
      tablesDelta: '83% ocupación total',
      ticket: '$201.200',
      ticketDelta: 'Promedio red',
      stock: '3 insumos',
      stockDelta: 'Orden sugerida lista',
      zone: 'Vista ejecutiva',
      queue: '10 abiertas',
      bars: [30, 44, 61, 76, 94, 98, 79, 55],
      tiles: [
        ['CAB', '$8.4M', 'busy'],
        ['PRV', '$12.0M', 'busy'],
        ['BAR', '3m 05s', 'pay'],
        ['CAJA', 'OK', 'pay'],
        ['MESA', '33/40', 'busy'],
        ['ORD', '104', 'busy'],
        ['ALERT', '3', ''],
        ['DESC', '0%', ''],
      ],
      tickets: [
        ['Cabecera · Turno noche', '14 mesas abiertas · $8.4M', 'Activa', 'ok'],
        ['Provenza · Turno noche', '19 mesas abiertas · $12.0M', 'Activa', 'ok'],
        ['Reposición consolidada', '3 insumos bajo mínimo', 'Revisar', 'alert'],
        ['Reporte gerencial', 'Envío automático 04:00', 'Programado', ''],
      ],
    },
  };

  const nfTabs = Array.from(document.querySelectorAll('[data-branch]'));
  const nfSales = document.getElementById('nf-sales');
  const nfSalesDelta = document.getElementById('nf-sales-delta');
  const nfTables = document.getElementById('nf-tables');
  const nfTablesDelta = document.getElementById('nf-tables-delta');
  const nfTicket = document.getElementById('nf-ticket');
  const nfTicketDelta = document.getElementById('nf-ticket-delta');
  const nfStock = document.getElementById('nf-stock');
  const nfStockDelta = document.getElementById('nf-stock-delta');
  const nfZone = document.getElementById('nf-zone-label');
  const nfQueue = document.getElementById('nf-queue-count');
  const nfTablesGrid = document.getElementById('nf-tables-grid');
  const nfTickets = document.getElementById('nf-tickets');
  const nfChart = document.getElementById('nf-chart');

  function renderBranch(key) {
    const d = NOCTUA_DATA[key];
    if (!d) return;
    if (nfSales) nfSales.textContent = d.sales;
    if (nfSalesDelta) nfSalesDelta.textContent = d.salesDelta;
    if (nfTables) nfTables.textContent = d.tables;
    if (nfTablesDelta) nfTablesDelta.textContent = d.tablesDelta;
    if (nfTicket) nfTicket.textContent = d.ticket;
    if (nfTicketDelta) nfTicketDelta.textContent = d.ticketDelta;
    if (nfStock) nfStock.textContent = d.stock;
    if (nfStockDelta) nfStockDelta.textContent = d.stockDelta;
    if (nfZone) nfZone.textContent = d.zone;
    if (nfQueue) nfQueue.textContent = d.queue;

    if (nfTablesGrid) {
      nfTablesGrid.innerHTML = d.tiles
        .map(([code, meta, cls]) => `<div class="table-tile ${cls}"><strong>${code}</strong>${meta}</div>`)
        .join('');
    }
    if (nfTickets) {
      nfTickets.innerHTML = d.tickets
        .map(
          ([title, sub, badge, cls]) =>
            `<div class="ticket-item"><div><span class="name">${title}</span><span class="sub">${sub}</span></div><span class="ticket-badge ${cls}">${badge}</span></div>`
        )
        .join('');
    }
    if (nfChart) {
      const bars = nfChart.querySelectorAll('.saas-bar');
      bars.forEach((bar, i) => {
        const val = d.bars[i] ?? 40;
        bar.style.height = `${val}%`;
        bar.classList.toggle('peak', val >= 88);
      });
    }
  }

  nfTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      nfTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', String(active));
      });
      renderBranch(tab.dataset.branch);
    });
  });

  /* ------------------------------------------------------------------------
     9. Services Accordion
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
     10. Project Configurator Engine (No Prices — Scope + Delivery Time)
     ------------------------------------------------------------------------ */
  const cfgState = {
    sector: 'Empresa / Servicios',
    typeKey: 'interactiva',
    typeLabel: 'Web interactiva (reservas, calculadoras, flujos)',
    minDays: 10,
    maxDays: 15,
    extras: new Map(), // label -> days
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

  // Prefill links (e.g. NoctuaFlow "Cotizar software similar")
  document.querySelectorAll('[data-prefill-sector][data-prefill-type]').forEach((link) => {
    link.addEventListener('click', () => {
      selectSector(link.dataset.prefillSector);
      selectType(link.dataset.prefillType);
    });
  });

  updateConfiguratorUI();

  /* ------------------------------------------------------------------------
     11. Accessible Case Study Drawer & Legal Modals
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
        'Reducir la dependencia de intermediarios y comisiones de plataformas externas ofreciendo una experiencia editorial serena que permita cotizar y reservar refugios en segundos desde el celular.',
      features: [
        'Motor de reservas con selección de fechas, huéspedes y refugio',
        'Conversión multimoneda COP / USD y cambio de idioma ES / EN',
        'Aplicación de cupones de descuento y desglose automático de IVA',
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
        'Generar confianza clínica inmediata en tratamientos de alta inversión y facilitar que el paciente entienda sus opciones de pago antes de agendar valoración.',
      features: [
        'Calculadora interactiva de cuotas en COP según tratamiento',
        'Agendamiento por tipo de procedimiento y especialista',
        'Acceso rápido a urgencias odontológicas 24/7 y WhatsApp',
        'Secciones de cumplimiento legal y privacidad de pacientes',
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
        'Ayudar a tutores de perros y gatos a distinguir en segundos una urgencia real de una consulta programada, manteniendo una navegación clara en momentos de estrés.',
      features: [
        'Triaje interactivo de urgencias en vivo con orientación inmediata',
        'Calendario preventivo y accesos separados para perro y gato',
        'Descarga directa de citas en formato .ics para el calendario del celular',
        'Botones fijos de llamada de urgencia 24/7 y WhatsApp en móvil',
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
        'Traducir la calma sensorial de una casa termal de piedra en una web que guíe al visitante hacia su ritual ideal, aumente la compra de bonos regalo y fomente membresías recurrentes.',
      features: [
        'Recorrido interactivo del circuito termal de 5 salas',
        'Concierge sensorial para recomendar tratamientos según intención',
        'Compra digital de bonos regalo con dedicación personalizada',
        'Presentación clara de planes de membresía y disponibilidad en tiempo real',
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
