/* ==========================================================================
   CreativStudio — Modular Analytics, Conversion Events & Heatmaps
   Safe by default: sends ZERO external requests until real IDs are placed
   inside SITE_CONFIG below (and skips live tracking on localhost).
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Centralized Configuration (edit here for Phase 2 or domain migration)
     ------------------------------------------------------------------------ */
  const SITE_CONFIG = {
    siteName: 'CreativStudio',
    canonicalOrigin: 'https://jmguerrero95.github.io',
    canonicalPath: '/creativStudio/',
    // Paste your real IDs in Phase 2:
    ga4MeasurementId: 'G-SLSPZ5LK05',   // Format: 'G-XXXXXXXXXX'
    clarityProjectId: '101skmd85gp',   // Format: 'abcdefghij'
    allowLocalTracking: false,
  };

  const GA4_RE = /^G-[A-Z0-9]{6,}$/i;
  const CLARITY_RE = /^[a-z0-9]{6,}$/i;
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const UTM_STORAGE_KEY = 'cs_utm_v1';

  const isLocalHost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '';

  const hasValidGA4 = GA4_RE.test(SITE_CONFIG.ga4MeasurementId);
  const hasValidClarity = CLARITY_RE.test(SITE_CONFIG.clarityProjectId);
  const liveAllowed = !isLocalHost || SITE_CONFIG.allowLocalTracking;

  let ga4Ready = false;
  let clarityReady = false;
  const sessionEvents = [];

  /* ------------------------------------------------------------------------
     1. UTM Attribution Capture (persisted cleanly for current session)
     ------------------------------------------------------------------------ */
  function readStoredUtms() {
    try {
      const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function captureUtms() {
    const params = new URLSearchParams(window.location.search);
    const incoming = {};
    let found = false;
    UTM_KEYS.forEach((k) => {
      const val = params.get(k);
      if (val) {
        incoming[k] = val.slice(0, 80);
        found = true;
      }
    });
    if (found) {
      try {
        sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(incoming));
      } catch {
        // Storage blocked or unavailable; keep in-memory only
      }
      return incoming;
    }
    return readStoredUtms();
  }

  const attribution = captureUtms();

  /* ------------------------------------------------------------------------
     2. Non-Blocking Async Loaders (GA4 & Microsoft Clarity)
     ------------------------------------------------------------------------ */
  function loadGA4(id) {
    if (!hasValidGA4 || !liveAllowed || ga4Ready) return;
    ga4Ready = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, {
      anonymize_ip: true,
      transport_type: 'beacon',
      site_domain: SITE_CONFIG.canonicalOrigin,
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
  }

  function loadClarity(id) {
    if (!hasValidClarity || !liveAllowed || clarityReady) return;
    clarityReady = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r);
      t.async = true;
      t.src = `https://www.clarity.ms/tag/${encodeURIComponent(i)}`;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', id);

    if (attribution.utm_source) window.clarity('set', 'utm_source', attribution.utm_source);
    if (attribution.utm_campaign) window.clarity('set', 'utm_campaign', attribution.utm_campaign);
  }

  function scheduleClarity() {
    if (!hasValidClarity || !liveAllowed) return;
    let triggered = false;
    const boot = () => {
      if (triggered) return;
      triggered = true;
      loadClarity(SITE_CONFIG.clarityProjectId);
    };
    ['pointerdown', 'scroll', 'keydown'].forEach((evt) => {
      window.addEventListener(evt, boot, { once: true, passive: true });
    });
    if ('requestIdleCallback' in window) {
      requestIdleCallback(boot, { timeout: 2500 });
    } else {
      setTimeout(boot, 1800);
    }
  }

  /* ------------------------------------------------------------------------
     3. Unified Safe Event Tracker (ZERO PII ever sent)
     ------------------------------------------------------------------------ */
  function cleanParams(raw) {
    const out = {};
    Object.entries({ ...attribution, ...raw }).forEach(([k, v]) => {
      if (v === undefined || v === null || v === '') return;
      out[k] = typeof v === 'string' ? v.slice(0, 100) : v;
    });
    return out;
  }

  function track(eventName, params = {}) {
    const payload = cleanParams(params);
    if (ga4Ready && typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
    if (clarityReady && typeof window.clarity === 'function') {
      if (eventName === 'whatsapp_click' || eventName === 'noctuaflow_demo_request') {
        window.clarity('event', eventName);
      }
    }
    if (isLocalHost) {
      sessionEvents.push({ event: eventName, params: payload, ts: Date.now() });
    }
  }

  /* ------------------------------------------------------------------------
     4. Helpers for Extracting Clean Non-PII Context from Current DOM
     ------------------------------------------------------------------------ */
  function getConfiguratorContext() {
    const sector = document.getElementById('cfg-summary-sector')?.textContent?.trim() || '';
    const type = document.getElementById('cfg-summary-type')?.textContent?.trim() || '';
    const timeline = document.getElementById('cfg-estimate')?.textContent?.trim() || '';
    const extrasCount = document.querySelectorAll('#cotizador [data-extra].is-selected').length;
    const bizInput = document.getElementById('cfg-business-name');
    // Only record boolean flag — never send user-typed business name as event data
    const hasBusinessName = Boolean(bizInput && bizInput.value.trim().length > 0);
    return {
      project_sector: sector,
      project_type: type,
      project_extras_count: extrasCount,
      estimated_timeline: timeline,
      has_business_name: hasBusinessName,
    };
  }

  function detectProjectName(href) {
    if (!href) return 'unknown';
    if (href.includes('Aliso-glamping')) return 'ALISO Glamping';
    if (href.includes('odontologia-aurea-dental')) return 'Aurea Dental';
    if (href.includes('HospVeterinaria-sanlucas')) return 'Hospital Veterinario San Lucas';
    if (href.includes('soliva-spa')) return 'SÓLIVA Casa Termal & Spa';
    return 'unknown';
  }

  function detectWhatsAppLocation(el) {
    if (el.id === 'cfg-whatsapp-btn') return 'configurator';
    if (el.closest('#software')) return 'noctuaflow_demo';
    if (el.closest('#mobile-menu')) return 'mobile_menu';
    if (el.closest('.footer-top')) return 'footer_cta';
    if (el.closest('.footer-directory')) return 'footer_directory';
    return 'other';
  }

  /* ------------------------------------------------------------------------
     5. DOM Event Delegation (Zero interference with native navigation)
     ------------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    // A) WhatsApp conversions
    const waLink = target.closest('a[href*="wa.me"]');
    if (waLink) {
      const loc = detectWhatsAppLocation(waLink);
      const extra = loc === 'configurator' ? getConfiguratorContext() : {};
      track('whatsapp_click', { cta_location: loc, ...extra });
      if (loc === 'noctuaflow_demo') {
        track('noctuaflow_demo_request', { source: 'software_header' });
      }
      return;
    }

    // B) Email & Instagram contact links
    const mailLink = target.closest('a[href^="mailto:"]');
    if (mailLink) {
      track('contact_click', { channel: 'email', cta_location: 'footer_directory' });
      return;
    }
    const igLink = target.closest('a[href*="instagram.com"]');
    if (igLink) {
      track('contact_click', { channel: 'instagram', cta_location: 'footer_directory' });
      return;
    }

    // C) Live portfolio website opens
    const liveDemo = target.closest(
      'a[href*="Aliso-glamping"], a[href*="odontologia-aurea-dental"], a[href*="HospVeterinaria-sanlucas"], a[href*="soliva-spa"]'
    );
    if (liveDemo) {
      const source = liveDemo.closest('#case-drawer')
        ? 'case_drawer'
        : liveDemo.classList.contains('project-matte')
          ? 'work_card_image'
          : 'work_card_link';
      track('project_live_demo_open', {
        project_name: detectProjectName(liveDemo.getAttribute('href')),
        source,
      });
      return;
    }

    // D) Case study drawer interactions
    const caseBtn = target.closest('[data-open-case]');
    if (caseBtn) {
      track('case_study_open', { project_key: caseBtn.dataset.openCase });
      return;
    }
    const dViewBtn = target.closest('[data-drawer-view]');
    if (dViewBtn) {
      track('case_study_view_switch', { view: dViewBtn.dataset.drawerView });
      return;
    }
    if (target.closest('#drawer-similar-btn')) {
      const title = document.getElementById('drawer-title')?.textContent?.trim() || '';
      track('case_study_similar_click', { project_name: title });
      return;
    }

    // E) NoctuaFlow gallery lightbox inspect
    const nfBtn = target.closest('#nf-ticker-track [data-nf-open]');
    if (nfBtn) {
      const idx = Number(nfBtn.dataset.nfOpen);
      const slideTitle = nfBtn.closest('.nf-slide')?.querySelector('h3')?.textContent?.trim() || '';
      track('noctuaflow_screen_inspect', { slide_index: idx + 1, slide_title: slideTitle });
      return;
    }

    // F) Configurator interactions (sector, type, extra, mobile jump)
    const secBtn = target.closest('#cotizador [data-sector]');
    if (secBtn) {
      track('configurator_interact', {
        step: 'sector',
        selection: secBtn.dataset.sector,
        estimated_timeline: document.getElementById('cfg-estimate')?.textContent?.trim() || '',
      });
      return;
    }
    const typeBtn = target.closest('#cotizador [data-type]');
    if (typeBtn) {
      setTimeout(() => {
        track('configurator_interact', {
          step: 'project_type',
          selection: typeBtn.dataset.type,
          estimated_timeline: document.getElementById('cfg-estimate')?.textContent?.trim() || '',
        });
      }, 0);
      return;
    }
    const extraBtn = target.closest('#cotizador [data-extra]');
    if (extraBtn) {
      setTimeout(() => {
        track('configurator_interact', {
          step: 'extra',
          selection: extraBtn.dataset.extra,
          selected: extraBtn.classList.contains('is-selected'),
          estimated_timeline: document.getElementById('cfg-estimate')?.textContent?.trim() || '',
        });
      }, 0);
      return;
    }
    if (target.closest('.cfg-mobile-bar-btn')) {
      track('configurator_mobile_summary_jump', {
        estimated_timeline: document.getElementById('cfg-estimate')?.textContent?.trim() || '',
      });
      return;
    }

    // G) Capabilities accordion (track only when opening)
    const capBtn = target.closest('.cap-trigger');
    if (capBtn) {
      const expanded = capBtn.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        track('capability_expand', {
          item_title: capBtn.querySelector('span')?.textContent?.trim() || '',
        });
      }
      return;
    }

    // H) Legal modal opens
    const modalBtn = target.closest('[data-open-modal]');
    if (modalBtn) {
      track('legal_modal_open', { modal_id: modalBtn.dataset.openModal });
      return;
    }

    // I) Key internal CTAs
    const ctaLink = target.closest(
      '.header-cta, .hero-links a, .hero-scroll-cue, .statement-left .link-arrow, #software .link-arrow'
    );
    if (ctaLink) {
      const loc = ctaLink.closest('header')
        ? 'header'
        : ctaLink.closest('#inicio')
          ? 'hero'
          : ctaLink.closest('#capacidades')
            ? 'capabilities'
            : 'software';
      track('cta_click', {
        cta_location: loc,
        cta_text: ctaLink.textContent.replace(/\s+/g, ' ').trim().slice(0, 60),
        cta_target: ctaLink.getAttribute('href') || '',
      });
    }
  });

  // FAQ native <details> toggle listener (tracks only when opening)
  document.querySelectorAll('.faq-item').forEach((details) => {
    details.addEventListener('toggle', () => {
      if (!details.open) return;
      const question = details.querySelector('summary span')?.textContent?.trim() || '';
      track('faq_expand', { question });
    });
  });

  /* ------------------------------------------------------------------------
     6. Scroll Depth Milestones (25 / 50 / 75 / 90%) & Section Visibility
     ------------------------------------------------------------------------ */
  const hitScrollMarks = new Set();
  const scrollMarks = [25, 50, 75, 90];
  let scrollTicking = false;

  function checkScrollDepth() {
    scrollTicking = false;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return;
    const pct = Math.round((window.scrollY / maxScroll) * 100);
    scrollMarks.forEach((mark) => {
      if (pct >= mark && !hitScrollMarks.has(mark)) {
        hitScrollMarks.add(mark);
        track('scroll_milestone', { percent_scrolled: mark });
      }
    });
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(checkScrollDepth);
    }
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    const seenSections = new Set();
    const secIds = ['hero-showreel', 'capacidades', 'software', 'trabajo', 'proceso', 'estudio', 'cotizador', 'faq'];
    const secIO = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          if (!seenSections.has(id)) {
            seenSections.add(id);
            track('section_view', { section_id: id });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    secIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) secIO.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     7. Boot & Safe Local QA Handle
     ------------------------------------------------------------------------ */
  loadGA4(SITE_CONFIG.ga4MeasurementId);
  scheduleClarity();

  if (isLocalHost) {
    window.CSAnalytics = {
      getConfig: () => ({
        siteName: SITE_CONFIG.siteName,
        canonicalOrigin: SITE_CONFIG.canonicalOrigin,
        canonicalPath: SITE_CONFIG.canonicalPath,
        hasValidGA4,
        hasValidClarity,
        ga4Ready,
        clarityReady,
      }),
      getSessionEvents: () => sessionEvents.slice(),
      getAttribution: () => ({ ...attribution }),
    };
  }
})();
