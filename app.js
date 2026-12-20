/* ==========================================================================
   Engineered by Studio Mogli — https://studiomogli.com
   Project: Taxi Samaná Las Terrenas (do-terrenas-wany-taxi-samana)
   Core Runtime: Modular i18n Loader, Auto-Hide Switcher, Portal Pickers & WA
   ========================================================================== */

window.StudioMogli = (function () {
  'use strict';

  /* ========================================================================
     BLOCK 01: Configuration, Constants & Application State
     ======================================================================== */
  try {
    console.log(
      '%c STUDIO MOGLI %c Engineered for Taxi Samaná Las Terrenas — https://studiomogli.com ',
      'background:#13382C;color:#F3B39E;font-weight:700;padding:4px 8px;border-radius:4px 0 0 4px;',
      'background:#F6F4EE;color:#13382C;padding:4px 8px;border:1px solid #E5E0D5;border-radius:0 4px 4px 0;'
    );
  } catch (_) {}

  const WHATSAPP_BASE = 'https://wa.me/18092036205';
  const STORAGE_KEY = 'sm_wany_lt_lang';
  const PRIMARY_LANG = 'es';

  const SPANISH_TIMEZONES = new Set([
    'America/Santo_Domingo',
    'America/Mexico_City',
    'Europe/Madrid',
    'America/Bogota',
    'America/Lima',
    'America/Santiago',
    'America/Argentina/Buenos_Aires',
    'America/Caracas',
    'America/Guatemala',
    'America/Tegucigalpa',
    'America/Managua',
    'America/Costa_Rica',
    'America/Panama',
    'America/Havana',
    'America/Puerto_Rico',
    'America/Guayaquil',
    'America/La_Paz',
    'America/Asuncion',
    'America/Montevideo',
    'America/El_Salvador',
    'Atlantic/Canary'
  ]);

  const ROUTE_IDS = [
    { id: 'azs', code: 'AZS' },
    { id: 'sdq', code: 'SDQ' },
    { id: 'puj', code: 'PUJ' },
    { id: 'local', code: 'LT' }
  ];

  const PAX_IDS = [
    { id: '1-5', badge: '1–5' },
    { id: '5-9', badge: '5–9' },
    { id: '10-24', badge: '10–24' },
    { id: '25+', badge: '25+' }
  ];

  let currentLang = PRIMARY_LANG;
  let activePicker = null;
  let selectedRoute = 'azs';
  let selectedPax = '1-5';
  let selectedDate = null;

  const todayLocal = (function () {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  })();
  let calViewYear = todayLocal.getFullYear();
  let calViewMonth = todayLocal.getMonth();

  /* ========================================================================
     BLOCK 02: Modular Language Registry, Auto-Detect & Auto-Hide Switcher
     ======================================================================== */
  function getRegistry() {
    return window.SM_LANGS && typeof window.SM_LANGS === 'object' ? window.SM_LANGS : {};
  }

  function getAvailableLangs() {
    return Object.keys(getRegistry());
  }

  function getPack(lang) {
    const reg = getRegistry();
    return reg[lang] || reg[PRIMARY_LANG] || reg[getAvailableLangs()[0]] || null;
  }

  function getStoredLang() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved && getRegistry()[saved] ? saved : null;
    } catch (_) {
      return null;
    }
  }

  function saveStoredLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
  }

  function syncLanguageSwitcherVisibility() {
    const registry = getRegistry();
    const switcher = document.getElementById('lang-switcher');
    const buttons = document.querySelectorAll('[data-lang-btn]');
    let visibleCount = 0;

    buttons.forEach(function (btn) {
      const code = btn.getAttribute('data-lang-btn');
      if (registry[code]) {
        btn.classList.remove('is-hidden');
        visibleCount += 1;
      } else {
        btn.classList.add('is-hidden');
      }
    });

    if (switcher) {
      if (visibleCount <= 1) {
        switcher.classList.add('is-hidden');
      } else {
        switcher.classList.remove('is-hidden');
      }
    }
  }

  function detectInitialLanguage() {
    const registry = getRegistry();
    const available = getAvailableLangs();
    if (!available.length) return PRIMARY_LANG;

    const saved = getStoredLang();
    if (saved) return saved;

    try {
      const primaryBrowser = (
        (Array.isArray(navigator.languages) && navigator.languages.length > 0 && navigator.languages[0]) ||
        navigator.language ||
        ''
      ).trim().toLowerCase();

      if (primaryBrowser) {
        const shortCode = primaryBrowser.split('-')[0];
        if (registry[shortCode]) return shortCode;
      }
    } catch (_) {}

    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz && SPANISH_TIMEZONES.has(tz) && registry.es) return 'es';
    } catch (_) {}

    if (registry.en) return 'en';
    if (registry[PRIMARY_LANG]) return PRIMARY_LANG;
    return available[0];
  }

  /* ========================================================================
     BLOCK 03: WhatsApp Pre-Fill Engine (Silent Dual-Language Translation)
     ======================================================================== */
  function buildWaUrl(message) {
    return WHATSAPP_BASE + '?text=' + encodeURIComponent(message);
  }

  function combineWithSpanish(activeMsg, spanishMsg, lang) {
    if (!spanishMsg || lang === 'es' || activeMsg === spanishMsg) {
      return activeMsg || spanishMsg || '';
    }
    return activeMsg + '\n\n--- [Español]\n' + spanishMsg;
  }

  function getWaPair(type, key, dest) {
    const activePack = getPack(currentLang);
    const esPack = getRegistry().es || activePack;
    if (!activePack || !activePack.wa) {
      return {
        active: '¡Hola! Quisiera solicitar información sobre un traslado con Taxi Samaná Las Terrenas.',
        es: '¡Hola! Quisiera solicitar información sobre un traslado con Taxi Samaná Las Terrenas.'
      };
    }

    const activeWa = activePack.wa;
    const esWa = (esPack && esPack.wa) || activeWa;

    if (type === 'route') {
      return {
        active: (activeWa.routes && activeWa.routes[key]) || activeWa.general,
        es: (esWa.routes && esWa.routes[key]) || esWa.general
      };
    }

    if (type === 'fleet') {
      return {
        active: (activeWa.fleet && activeWa.fleet[key]) || activeWa.general,
        es: (esWa.fleet && esWa.fleet[key]) || esWa.general
      };
    }

    if (type === 'local') {
      const target = dest || 'Las Terrenas';
      const activeTpl = activeWa.local_prefix || activeWa.general;
      const esTpl = esWa.local_prefix || esWa.general;
      return {
        active: activeTpl.replace('{dest}', target),
        es: esTpl.replace('{dest}', target)
      };
    }

    return {
      active: activeWa.general,
      es: esWa.general
    };
  }

  function updateAllWhatsAppLinks() {
    document.querySelectorAll('[data-wa-type]').forEach(function (el) {
      const type = el.getAttribute('data-wa-type');
      const key = el.getAttribute('data-wa-key');
      const dest = el.getAttribute('data-wa-dest');
      const pair = getWaPair(type, key, dest);
      const finalMsg = combineWithSpanish(pair.active, pair.es, currentLang);
      el.setAttribute('href', buildWaUrl(finalMsg));
    });
  }

  function buildQuickQuoteMessage(pack, langCode) {
    if (!pack || !pack.wa || !pack.pickers) return '';
    const routeData = (pack.pickers.routes && pack.pickers.routes[selectedRoute]) || {};
    const paxData = (pack.pickers.pax && pack.pickers.pax[selectedPax]) || {};
    const q = pack.wa.quote || {};

    const lines = [
      q.intro || '¡Hola! Quisiera cotizar un traslado privado con Taxi Samaná Las Terrenas:',
      '• ' + (q.route_label || 'Ruta') + ': ' + (routeData.full || routeData.label || selectedRoute),
      '• ' + (q.pax_label || 'Pasajeros') + ': ' + (paxData.label || selectedPax) + (paxData.meta ? ' (' + paxData.meta + ')' : '')
    ];

    if (selectedDate) {
      lines.push('• ' + (q.date_label || 'Fecha') + ': ' + formatLocalizedDate(selectedDate, langCode));
    }

    return lines.join('\n');
  }

  /* ========================================================================
     BLOCK 04: Custom Portal Pickers (Route, Passengers & Local Calendar)
     ======================================================================== */
  function formatLocalizedDate(dateObj, langCode) {
    const pack = getPack(langCode);
    const cal = pack && pack.calendar;
    const months = (cal && cal.shortMonths) || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const m = months[dateObj.getMonth()];
    const d = dateObj.getDate();
    const y = dateObj.getFullYear();
    return langCode === 'es' ? d + ' ' + m + ' ' + y : m + ' ' + d + ', ' + y;
  }

  function formatLocalKey(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function renderRoutePicker() {
    const pack = getPack(currentLang);
    const container = document.getElementById('route-options');
    const codeEl = document.getElementById('route-display-code');
    const textEl = document.getElementById('route-display-text');
    if (!pack || !pack.pickers || !container) return;

    const routesDict = pack.pickers.routes || {};
    const activeMeta = ROUTE_IDS.find(function (r) { return r.id === selectedRoute; }) || ROUTE_IDS[0];
    const activeCopy = routesDict[activeMeta.id] || { label: activeMeta.code, meta: '' };

    if (codeEl) codeEl.textContent = activeMeta.code;
    if (textEl) textEl.textContent = activeCopy.label;

    container.innerHTML = ROUTE_IDS.map(function (item) {
      const copy = routesDict[item.id] || { label: item.code, meta: '' };
      const isSelected = item.id === selectedRoute;
      return (
        '<button type="button" role="option" aria-selected="' + isSelected + '" onclick="StudioMogli.selectRoute(\'' + item.id + '\')" class="picker-option">' +
          '<span class="picker-opt-main">' +
            '<span class="picker-opt-badge">' + item.code + '</span>' +
            '<span class="picker-opt-copy">' +
              '<span class="picker-opt-label">' + copy.label + '</span>' +
              '<span class="picker-opt-meta">' + copy.meta + '</span>' +
            '</span>' +
          '</span>' +
          '<span class="picker-opt-check" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>' +
          '</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderPaxPicker() {
    const pack = getPack(currentLang);
    const container = document.getElementById('pax-options');
    const textEl = document.getElementById('pax-display-text');
    if (!pack || !pack.pickers || !container) return;

    const paxDict = pack.pickers.pax || {};
    const activeMeta = PAX_IDS.find(function (p) { return p.id === selectedPax; }) || PAX_IDS[0];
    const activeCopy = paxDict[activeMeta.id] || { label: activeMeta.badge, meta: '' };

    if (textEl) textEl.textContent = activeCopy.label;

    container.innerHTML = PAX_IDS.map(function (item) {
      const copy = paxDict[item.id] || { label: item.badge, meta: '' };
      const isSelected = item.id === selectedPax;
      return (
        '<button type="button" role="option" aria-selected="' + isSelected + '" onclick="StudioMogli.selectPax(\'' + item.id + '\')" class="picker-option">' +
          '<span class="picker-opt-main">' +
            '<span class="picker-opt-badge">' + item.badge + '</span>' +
            '<span class="picker-opt-copy">' +
              '<span class="picker-opt-label">' + copy.label + '</span>' +
              '<span class="picker-opt-meta">' + copy.meta + '</span>' +
            '</span>' +
          '</span>' +
          '<span class="picker-opt-check" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>' +
          '</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderDateDisplay() {
    const el = document.getElementById('date-display-text');
    if (!el) return;

    const pack = getPack(currentLang);
    const placeholder = (pack && pack.calendar && pack.calendar.placeholder) || 'Elegir fecha';

    if (selectedDate) {
      el.textContent = formatLocalizedDate(selectedDate, currentLang);
      el.classList.remove('is-placeholder');
    } else {
      el.textContent = placeholder;
      el.classList.add('is-placeholder');
    }
  }

  function renderCalendar() {
    const pack = getPack(currentLang);
    const monthLabel = document.getElementById('cal-month-label');
    const prevBtn = document.getElementById('cal-prev');
    const weekdaysEl = document.getElementById('cal-weekdays');
    const daysEl = document.getElementById('cal-days');
    if (!pack || !pack.calendar || !daysEl) return;

    const cfg = pack.calendar;
    if (monthLabel) monthLabel.textContent = cfg.months[calViewMonth] + ' ' + calViewYear;

    if (prevBtn) {
      const isCurrentMonth = calViewYear === todayLocal.getFullYear() && calViewMonth === todayLocal.getMonth();
      prevBtn.disabled = isCurrentMonth;
    }

    if (weekdaysEl) {
      weekdaysEl.innerHTML = cfg.weekdays.map(function (w) {
        return '<span class="cal-weekday">' + w + '</span>';
      }).join('');
    }

    const firstDay = new Date(calViewYear, calViewMonth, 1).getDay();
    const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();
    const selectedKey = selectedDate ? formatLocalKey(selectedDate) : null;
    const todayKey = formatLocalKey(todayLocal);

    let html = '';
    for (let i = 0; i < firstDay; i++) {
      html += '<span aria-hidden="true"></span>';
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(calViewYear, calViewMonth, day);
      const cellKey = formatLocalKey(cellDate);
      const isPast = cellDate < todayLocal;
      const isToday = cellKey === todayKey;
      const isSelected = cellKey === selectedKey;

      let cls = 'cal-day';
      if (isSelected) cls += ' is-selected';
      else if (isToday) cls += ' is-today';

      html +=
        '<button type="button" class="' + cls + '"' +
        (isPast ? ' disabled' : ' onclick="StudioMogli.selectCalendarDate(' + calViewYear + ',' + calViewMonth + ',' + day + ')"') +
        ' aria-pressed="' + isSelected + '">' + day + '</button>';
    }

    daysEl.innerHTML = html;
  }

  /* ========================================================================
     BLOCK 05: Portal Open/Close Lifecycle & Keyboard Navigation
     ======================================================================== */
  function closeAllPickers(restoreFocus) {
    const previousPicker = activePicker;

    ['route', 'pax', 'date'].forEach(function (name) {
      const sheet = document.getElementById('sm-' + name + '-sheet');
      const trigger = document.getElementById('trigger-' + name);
      if (sheet) sheet.classList.remove('is-open');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });

    const backdrop = document.getElementById('sm-overlay-backdrop');
    if (backdrop) backdrop.classList.remove('is-open');

    document.body.classList.remove('no-scroll');
    activePicker = null;

    if (restoreFocus && previousPicker) {
      const trigger = document.getElementById('trigger-' + previousPicker);
      if (trigger) trigger.focus();
    }
  }

  function openPicker(name) {
    if (activePicker === name) {
      closeAllPickers(true);
      return;
    }

    closeAllPickers(false);

    const sheet = document.getElementById('sm-' + name + '-sheet');
    const trigger = document.getElementById('trigger-' + name);
    const backdrop = document.getElementById('sm-overlay-backdrop');
    if (!sheet || !trigger || !backdrop) return;

    if (name === 'date') {
      if (selectedDate) {
        calViewYear = selectedDate.getFullYear();
        calViewMonth = selectedDate.getMonth();
      } else {
        calViewYear = todayLocal.getFullYear();
        calViewMonth = todayLocal.getMonth();
      }
      renderCalendar();
    }

    backdrop.classList.add('is-open');
    sheet.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    activePicker = name;

    window.requestAnimationFrame(function () {
      const selectedOpt = sheet.querySelector('[aria-selected="true"]') || sheet.querySelector('button:not([disabled])');
      if (selectedOpt) selectedOpt.focus({ preventScroll: true });
    });
  }

  function selectRoute(id) {
    selectedRoute = id;
    renderRoutePicker();
    closeAllPickers(true);
  }

  function selectPax(id) {
    selectedPax = id;
    renderPaxPicker();
    closeAllPickers(true);
  }

  function changeCalendarMonth(delta) {
    const nextDate = new Date(calViewYear, calViewMonth + delta, 1);
    const minMonth = new Date(todayLocal.getFullYear(), todayLocal.getMonth(), 1);
    if (nextDate < minMonth) return;
    calViewYear = nextDate.getFullYear();
    calViewMonth = nextDate.getMonth();
    renderCalendar();
  }

  function selectCalendarDate(y, m, d) {
    selectedDate = new Date(y, m, d);
    renderDateDisplay();
    renderCalendar();
    closeAllPickers(true);
  }

  function selectTodayDate() {
    selectedDate = new Date(todayLocal.getFullYear(), todayLocal.getMonth(), todayLocal.getDate());
    calViewYear = todayLocal.getFullYear();
    calViewMonth = todayLocal.getMonth();
    renderDateDisplay();
    renderCalendar();
    closeAllPickers(true);
  }

  function clearSelectedDate() {
    selectedDate = null;
    renderDateDisplay();
    renderCalendar();
    closeAllPickers(true);
  }

  /* ========================================================================
     BLOCK 06: Language Application & DOM Hydration
     ======================================================================== */
  function setLanguage(lang, persist) {
    const registry = getRegistry();
    if (!registry[lang]) return;

    currentLang = lang;
    document.documentElement.lang = lang;
    if (persist) saveStoredLang(lang);

    const pack = registry[lang];
    const strings = pack.strings || {};

    if (pack.meta_title) document.title = pack.meta_title;
    if (pack.meta_description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', pack.meta_description);
    }

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (strings[key] !== undefined) {
        el.innerHTML = strings[key];
      }
    });

    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      const isCurrent = btn.getAttribute('data-lang-btn') === lang;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-pressed', String(isCurrent));
    });

    renderRoutePicker();
    renderPaxPicker();
    renderDateDisplay();
    renderCalendar();
    updateAllWhatsAppLinks();
  }

  /* ========================================================================
     BLOCK 07: Media Guard, Image Fallback, Scroll Reveal & Bootstrap
     ======================================================================== */
  function handleImgError(imgEl) {
    if (!imgEl) return;
    imgEl.style.display = 'none';
    if (imgEl.parentElement) {
      imgEl.parentElement.classList.add('img-fallback-state');
    }
  }

  function bindEvents() {
    const form = document.getElementById('quick-quote-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        closeAllPickers(false);

        try {
          const activePack = getPack(currentLang);
          const esPack = getRegistry().es || activePack;
          const activeMsg = buildQuickQuoteMessage(activePack, currentLang);
          const esMsg = buildQuickQuoteMessage(esPack, 'es');
          const finalMsg = combineWithSpanish(activeMsg, esMsg, currentLang);
          window.open(buildWaUrl(finalMsg), '_blank', 'noopener,noreferrer');
        } catch (_) {
          const pair = getWaPair('general');
          window.open(buildWaUrl(combineWithSpanish(pair.active, pair.es, currentLang)), '_blank', 'noopener,noreferrer');
        }
      });
    }

    const backdrop = document.getElementById('sm-overlay-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', function () {
        closeAllPickers(true);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (!activePicker) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closeAllPickers(true);
        return;
      }

      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && (activePicker === 'route' || activePicker === 'pax')) {
        const list = document.getElementById(activePicker + '-options');
        if (!list) return;
        const opts = Array.from(list.querySelectorAll('[role="option"]'));
        if (!opts.length) return;
        e.preventDefault();
        const idx = opts.indexOf(document.activeElement);
        const nextIdx = e.key === 'ArrowDown'
          ? (idx + 1) % opts.length
          : (idx - 1 + opts.length) % opts.length;
        opts[nextIdx].focus();
      }
    });

    document.querySelectorAll('[data-media-guard]').forEach(function (el) {
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    });
  }

  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
      );
      revealEls.forEach(function (el) { observer.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }

  function init() {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    syncLanguageSwitcherVisibility();
    bindEvents();
    initScrollReveal();

    const initialLang = detectInitialLanguage();
    if (getRegistry()[initialLang]) {
      setLanguage(initialLang, false);
    } else {
      updateAllWhatsAppLinks();
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    setLanguage: setLanguage,
    openPicker: openPicker,
    closeAllPickers: function () { closeAllPickers(true); },
    selectRoute: selectRoute,
    selectPax: selectPax,
    changeCalendarMonth: changeCalendarMonth,
    selectCalendarDate: selectCalendarDate,
    selectTodayDate: selectTodayDate,
    clearSelectedDate: clearSelectedDate,
    handleImgError: handleImgError
  };
})();