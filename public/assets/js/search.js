/**
 * Client-side German global search controller for /search/ with Date Range Picker.
 * Supports 11 Quick Select presets, dual side-by-side calendars, custom range selection,
 * and optional Compare Mode (Previous period / Year over year).
 */

(function () {
  const BASE_PATH = document.documentElement.dataset.basePath || '';
  const PAGE_SIZE = 12;
  const TIMEZONE = 'Europe/Berlin';
  const MONTHS_DE = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
  ];
  const DOW_DE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

  function normalizeGerman(input) {
    return String(input || '')
      .normalize('NFC')
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function sanitizeUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '#';
    if ((raw.startsWith('/') && !raw.startsWith('//')) || raw.startsWith('./') || raw.startsWith('../') || raw.startsWith('?') || raw.startsWith('#')) {
      return raw;
    }
    try {
      const parsed = new URL(raw, window.location.origin);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return raw;
    } catch {}
    return '#';
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getTodayIso() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  }

  function parseIso(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
  }

  function toIso(y, m, d) {
    return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  function addDays(iso, delta) {
    const p = parseIso(iso);
    if (!p) return iso;
    const dt = new Date(Date.UTC(p.y, p.m - 1, p.d + delta));
    return toIso(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }

  function diffDays(fromIso, toIsoStr) {
    const a = parseIso(fromIso);
    const b = parseIso(toIsoStr);
    if (!a || !b) return 0;
    const msA = Date.UTC(a.y, a.m - 1, a.d);
    const msB = Date.UTC(b.y, b.m - 1, b.d);
    return Math.round((msB - msA) / 86_400_000);
  }

  function daysInMonth(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  function shiftYear(iso, deltaYears) {
    const p = parseIso(iso);
    if (!p) return iso;
    const targetY = p.y + deltaYears;
    const maxD = daysInMonth(targetY, p.m);
    return toIso(targetY, p.m, Math.min(p.d, maxD));
  }

  function formatDisplayDate(iso) {
    const p = parseIso(iso);
    if (!p) return '—';
    return `${p.d}. ${MONTHS_DE[p.m - 1]} ${p.y}`;
  }

  function formatShortRange(fromIso, toIsoStr) {
    if (!fromIso || !toIsoStr) return 'Alle Daten';
    if (fromIso === toIsoStr) return formatDisplayDate(fromIso);
    const a = parseIso(fromIso);
    const b = parseIso(toIsoStr);
    if (a && b && a.y === b.y) {
      return `${a.d}. ${MONTHS_DE[a.m - 1]} – ${b.d}. ${MONTHS_DE[b.m - 1]} ${b.y}`;
    }
    return `${formatDisplayDate(fromIso)} – ${formatDisplayDate(toIsoStr)}`;
  }

  const PRESETS = [
    { id: 'today', label: 'Heute' },
    { id: 'yesterday', label: 'Gestern' },
    { id: 'last7', label: 'Letzte 7 Tage' },
    { id: 'last30', label: 'Letzte 30 Tage' },
    { id: 'last90', label: 'Letzte 90 Tage' },
    { id: 'lastMonth', label: 'Letzter Monat' },
    { id: 'lastYear', label: 'Letztes Jahr' },
    { id: 'weekToDate', label: 'Aktuelle Woche' },
    { id: 'monthToDate', label: 'Aktueller Monat' },
    { id: 'yearToDate', label: 'Aktuelles Jahr' },
    { id: 'allTime', label: 'Gesamter Zeitraum' },
  ];

  function resolvePresetRange(presetId, todayIso) {
    const p = parseIso(todayIso);
    if (!p) return { from: '', to: '' };
    switch (presetId) {
      case 'today':
        return { from: todayIso, to: todayIso };
      case 'yesterday': {
        const y = addDays(todayIso, -1);
        return { from: y, to: y };
      }
      case 'last7':
        return { from: addDays(todayIso, -6), to: todayIso };
      case 'last30':
        return { from: addDays(todayIso, -29), to: todayIso };
      case 'last90':
        return { from: addDays(todayIso, -89), to: todayIso };
      case 'lastMonth': {
        const prevM = p.m === 1 ? 12 : p.m - 1;
        const prevY = p.m === 1 ? p.y - 1 : p.y;
        return { from: toIso(prevY, prevM, 1), to: toIso(prevY, prevM, daysInMonth(prevY, prevM)) };
      }
      case 'lastYear':
        return { from: toIso(p.y - 1, 1, 1), to: toIso(p.y - 1, 12, 31) };
      case 'weekToDate': {
        const dow = (new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay() + 6) % 7;
        return { from: addDays(todayIso, -dow), to: todayIso };
      }
      case 'monthToDate':
        return { from: toIso(p.y, p.m, 1), to: todayIso };
      case 'yearToDate':
        return { from: toIso(p.y, 1, 1), to: todayIso };
      case 'allTime':
      default:
        return { from: '', to: '' };
    }
  }

  function resolveCompareRange(fromIso, toIsoStr, mode) {
    if (!fromIso || !toIsoStr || !mode || mode === 'none') return null;
    if (mode === 'prev') {
      const span = diffDays(fromIso, toIsoStr) + 1;
      const compTo = addDays(fromIso, -1);
      const compFrom = addDays(compTo, -(span - 1));
      return { from: compFrom, to: compTo };
    }
    if (mode === 'yoy') {
      return { from: shiftYear(fromIso, -1), to: shiftYear(toIsoStr, -1) };
    }
    return null;
  }

  const TYPE_LABELS = {
    devotional: 'Tägliche Andacht',
    post: 'Beitrag',
    video: 'Video',
    short: 'Short',
    bible: 'Bibel',
  };

  async function initSearchPage() {
    const form = document.getElementById('global-search-form');
    const resultsEl = document.getElementById('search-results');
    const summaryEl = document.getElementById('search-summary');
    const paginationEl = document.getElementById('search-pagination');
    const compareBannerEl = document.getElementById('search-compare-banner');
    if (!form || !resultsEl) return;

    const queryInput = document.getElementById('search-q');
    const typeSelect = document.getElementById('search-type');
    const categorySelect = document.getElementById('search-category');
    const sortSelect = document.getElementById('search-sort');

    const bookPickerWrap = document.getElementById('bible-book-picker');
    const bookTrigger = document.getElementById('book-trigger');
    const bookTriggerLabel = document.getElementById('book-trigger-label');
    const bookClear = document.getElementById('book-clear');
    const bookPopover = document.getElementById('book-popover');
    const bookSearchInput = document.getElementById('book-popover-search');
    const bookCloseBtn = document.getElementById('book-popover-close');
    const bookListEl = document.getElementById('book-popover-list');
    const bookEmptyEl = document.getElementById('book-popover-empty');
    const bookChaptersEl = document.getElementById('book-popover-chapters');

    const drpTrigger = document.getElementById('drp-trigger');
    const drpClear = document.getElementById('drp-clear');
    const drpPopover = document.getElementById('drp-popover');
    const drpPresetLabel = document.getElementById('drp-preset-label');
    const drpRangeLabel = document.getElementById('drp-range-label');

    let index = [];
    try {
      const res = await fetch(`${BASE_PATH}/data/search-index.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      index = await res.json();
    } catch {
      resultsEl.innerHTML =
        '<div class="empty-state">Fehler beim Laden des Suchindex. Bitte versuche es erneut.</div>';
      return;
    }

    const contentDates = new Set(index.map((it) => it.date).filter(Boolean));
    const chapterCounts = new Map();
    for (const it of index) {
      for (const chKey of it.bibleChapters || []) {
        chapterCounts.set(chKey, (chapterCounts.get(chKey) || 0) + 1);
      }
    }
    let minYear = Math.min(...index.map((it) => Number((it.date || '2026').slice(0, 4))).filter(Boolean), 2022);
    const todayIso = getTodayIso();
    const todayParsed = parseIso(todayIso);

    function readParams() {
      const params = new URLSearchParams(window.location.search);
      const parsedPage = Number.parseInt(params.get('page') || '1', 10);
      const preset = params.get('preset') || (params.get('from') || params.get('to') ? 'custom' : 'allTime');
      let from = params.get('from') || '';
      let to = params.get('to') || '';
      if (preset !== 'custom' && preset !== 'allTime' && (!from || !to)) {
        const resolved = resolvePresetRange(preset, todayIso);
        from = resolved.from;
        to = resolved.to;
      }
      const compare = params.get('compare') || 'none';
      return {
        q: params.get('q') || '',
        type: params.get('type') || 'all',
        category: params.get('category') || 'all',
        book: params.get('book') || 'all',
        chapter: Number(params.get('chapter')) || 0,
        sort: params.get('sort') || 'relevance',
        preset,
        from,
        to,
        compare: compare === 'prev' || compare === 'yoy' ? compare : 'none',
        showCompareResults: false,
        page: Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1,
      };
    }

    function writeParams(state) {
      const params = new URLSearchParams();
      if (state.q) params.set('q', state.q);
      if (state.type !== 'all') params.set('type', state.type);
      if (state.category !== 'all') params.set('category', state.category);
      if (state.book !== 'all') params.set('book', state.book);
      if (state.book !== 'all' && state.chapter) params.set('chapter', String(state.chapter));
      if (state.sort !== 'relevance') params.set('sort', state.sort);
      if (state.preset && state.preset !== 'allTime') params.set('preset', state.preset);
      if (state.from) params.set('from', state.from);
      if (state.to) params.set('to', state.to);
      if (state.compare && state.compare !== 'none' && state.from && state.to) {
        params.set('compare', state.compare);
      }
      if (state.page > 1) params.set('page', String(state.page));
      const qs = params.toString();
      const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
      window.history.replaceState({}, '', nextUrl);
    }

    function filterItems(state, rangeOverride = null) {
      const normQuery = normalizeGerman(state.q);
      const terms = normQuery ? normQuery.split(' ').filter(Boolean) : [];
      const from = rangeOverride ? rangeOverride.from : state.from;
      const to = rangeOverride ? rangeOverride.to : state.to;

      const resolveItemType = (item) => {
        if (
          item.type === 'video' &&
          (/#shorts?\b/i.test(`${item.title || ''} ${item.description || ''}`) || String(item.url || '').includes('/s-'))
        ) {
          return 'short';
        }
        return item.type;
      };

      const matched = [];
      for (const item of index) {
        const itemType = resolveItemType(item);
        if (state.type === 'bible') {
          if (!(item.bibleBooks && item.bibleBooks.length > 0)) continue;
        } else if (state.type !== 'all' && itemType !== state.type) {
          continue;
        }
        if (state.category !== 'all' && !(item.categories || []).includes(state.category)) continue;
        if (state.book !== 'all' && !(item.bibleBooks || []).includes(state.book)) continue;
        if (state.book !== 'all' && state.chapter && !(item.bibleChapters || []).includes(`${state.book}.${state.chapter}`)) continue;
        if ((from || to) && !item.date) continue;
        if (from && item.date < from) continue;
        if (to && item.date > to) continue;

        let score = 1;
        if (terms.length > 0) {
          let allMatched = true;
          score = 0;
          for (const term of terms) {
            let termScore = 0;
            if (item.tNorm.includes(term)) termScore += 6;
            if (item.rNorm.includes(term)) termScore += 4;
            if (item.cNorm.includes(term)) termScore += 3;
            if (item.dNorm.includes(term)) termScore += 2;
            if (termScore === 0) {
              allMatched = false;
              break;
            }
            score += termScore;
          }
          if (!allMatched) continue;
        }
        matched.push({ item, score });
      }

      if (state.sort === 'title_asc') {
        matched.sort((a, b) => (a.item.title || '').localeCompare(b.item.title || '', 'de'));
      } else if (state.sort === 'title_desc') {
        matched.sort((a, b) => (b.item.title || '').localeCompare(a.item.title || '', 'de'));
      } else if (state.sort === 'date_asc') {
        matched.sort((a, b) => {
          if (!a.item.date && !b.item.date) return 0;
          if (!a.item.date) return 1;
          if (!b.item.date) return -1;
          return a.item.date.localeCompare(b.item.date);
        });
      } else if (state.sort === 'date_desc' || terms.length === 0) {
        matched.sort((a, b) => {
          if (!a.item.date && !b.item.date) return 0;
          if (!a.item.date) return 1;
          if (!b.item.date) return -1;
          return b.item.date.localeCompare(a.item.date);
        });
      } else {
        matched.sort((a, b) => b.score - a.score || (b.item.date || '').localeCompare(a.item.date || ''));
      }
      return matched;
    }

    let currentState = readParams();
    let viewYear = (parseIso(currentState.from) || todayParsed).y;
    let viewMonth = (parseIso(currentState.from) || todayParsed).m;
    let activeEndpoint = 'from';

    function updateTriggerDisplay(state) {
      if (!drpTrigger || !drpPresetLabel || !drpRangeLabel) return;
      const presetObj = PRESETS.find((pr) => pr.id === state.preset);
      const hasFilter = Boolean(state.from || state.to);
      drpPresetLabel.textContent = presetObj ? presetObj.label : 'Benutzerdefiniert';
      drpRangeLabel.textContent = hasFilter ? formatShortRange(state.from, state.to) : '';
      drpRangeLabel.hidden = !hasFilter;
      drpTrigger.classList.toggle('is-filtered', hasFilter);
      if (drpClear) drpClear.hidden = !hasFilter;
    }

    function clearDateFilter() {
      activeEndpoint = 'from';
      currentState = {
        ...currentState,
        preset: 'allTime',
        from: '',
        to: '',
        compare: 'none',
        showCompareResults: false,
        page: 1,
      };
      writeParams(currentState);
      runSearch(currentState);
      if (drpPopover && !drpPopover.hidden) renderPopover();
    }

    function renderCalendarMonth(y, m, state) {
      const firstDow = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
      const totalDays = daysInMonth(y, m);
      const prevM = m === 1 ? 12 : m - 1;
      const prevY = m === 1 ? y - 1 : y;
      const prevTotal = daysInMonth(prevY, prevM);

      const cells = [];
      for (let i = firstDow - 1; i >= 0; i -= 1) {
        const d = prevTotal - i;
        cells.push({ iso: toIso(prevY, prevM, d), day: d, outside: true });
      }
      for (let d = 1; d <= totalDays; d += 1) {
        cells.push({ iso: toIso(y, m, d), day: d, outside: false });
      }
      let nextD = 1;
      const nextM = m === 12 ? 1 : m + 1;
      const nextY = m === 12 ? y + 1 : y;
      while (cells.length % 7 !== 0) {
        cells.push({ iso: toIso(nextY, nextM, nextD), day: nextD, outside: true });
        nextD += 1;
      }

      return `
        <div class="drp-cal">
          <div class="drp-cal-title">${MONTHS_DE[m - 1]} ${y}</div>
          <div class="drp-cal-grid">
            ${DOW_DE.map((d) => `<span class="drp-dow">${d}</span>`).join('')}
            ${cells
              .map((c) => {
                const isStart = state.from && c.iso === state.from;
                const isEnd = state.to && c.iso === state.to;
                const inRange = state.from && state.to && c.iso > state.from && c.iso < state.to;
                const isToday = c.iso === todayIso;
                const hasContent = contentDates.has(c.iso);
                const cls = [
                  'drp-day',
                  c.outside ? 'is-outside' : '',
                  isStart ? 'is-start' : '',
                  isEnd ? 'is-end' : '',
                  inRange ? 'is-in-range' : '',
                  isToday ? 'is-today' : '',
                  hasContent ? 'has-content' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return `<button type="button" class="${cls}" data-drp-day="${c.iso}">${c.day}</button>`;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    function renderPopover() {
      if (!drpPopover) return;
      const nextM = viewMonth === 12 ? 1 : viewMonth + 1;
      const nextY = viewMonth === 12 ? viewYear + 1 : viewYear;
      const hasRange = Boolean(currentState.from && currentState.to);
      const yearOptions = [];
      for (let y = todayParsed.y; y >= minYear; y -= 1) {
        yearOptions.push(`<option value="${y}" ${y === viewYear ? 'selected' : ''}>${y}</option>`);
      }

      drpPopover.innerHTML = `
        <div class="drp-sidebar">
          <div class="drp-sidebar-title">Schnellfilter</div>
          ${PRESETS.map(
            (pr) =>
              `<button type="button" class="drp-preset-btn ${currentState.preset === pr.id ? 'is-active' : ''}" data-drp-preset="${pr.id}">${escapeHtml(pr.label)}</button>`
          ).join('')}
        </div>
        <div class="drp-main">
          <div class="drp-main-head">
            <div class="drp-section-title">Benutzerdefinierter Zeitraum</div>
            <div class="drp-main-actions">
              <button type="button" class="drp-clear-inline" data-drp-clear ${!hasRange ? 'hidden' : ''}>Datum löschen</button>
              <button type="button" class="drp-close-btn" data-drp-close aria-label="Schließen" title="Schließen">✕</button>
            </div>
          </div>
          <div class="drp-range-inputs">
            <button type="button" class="drp-date-pill ${activeEndpoint === 'from' ? 'is-active' : ''}" data-drp-endpoint="from">${escapeHtml(currentState.from ? formatDisplayDate(currentState.from) : 'Startdatum')}</button>
            <button type="button" class="drp-date-pill ${activeEndpoint === 'to' ? 'is-active' : ''}" data-drp-endpoint="to">${escapeHtml(currentState.to ? formatDisplayDate(currentState.to) : 'Enddatum')}</button>
          </div>
          <div class="drp-cal-nav">
            <button type="button" class="drp-nav-btn" data-drp-nav="-1" aria-label="Vorheriger Monat">◀</button>
            <div class="drp-nav-selects">
              <select data-drp-month aria-label="Monat">
                ${MONTHS_DE.map((mn, idx) => `<option value="${idx + 1}" ${idx + 1 === viewMonth ? 'selected' : ''}>${mn}</option>`).join('')}
              </select>
              <select data-drp-year aria-label="Jahr">
                ${yearOptions.join('')}
              </select>
            </div>
            <button type="button" class="drp-nav-btn" data-drp-nav="1" aria-label="Nächster Monat">▶</button>
          </div>
          <div class="drp-calendars">
            ${renderCalendarMonth(viewYear, viewMonth, currentState)}
            ${renderCalendarMonth(nextY, nextM, currentState)}
          </div>
          <div class="drp-compare">
            <div class="drp-section-title">Vergleichsmodus</div>
            <p class="drp-compare-desc">Vergleicht die Trefferzahl mit dem vorherigen Zeitraum oder Vorjahr.</p>
            <div class="drp-compare-btns">
              <button type="button" class="drp-compare-btn ${currentState.compare === 'prev' ? 'is-active' : ''}" data-drp-compare="prev" ${!hasRange ? 'disabled' : ''}>Vorheriger Zeitraum</button>
              <button type="button" class="drp-compare-btn ${currentState.compare === 'yoy' ? 'is-active' : ''}" data-drp-compare="yoy" ${!hasRange ? 'disabled' : ''}>Vorjahreszeitraum</button>
            </div>
          </div>
        </div>
      `;

      drpPopover.querySelectorAll('[data-drp-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.drpPreset;
          const { from, to } = resolvePresetRange(id, todayIso);
          currentState = {
            ...currentState,
            preset: id,
            from,
            to,
            compare: id === 'allTime' ? 'none' : currentState.compare,
            showCompareResults: false,
            page: 1,
          };
          if (from) {
            const p = parseIso(from);
            viewYear = p.y;
            viewMonth = p.m;
          }
          writeParams(currentState);
          runSearch(currentState);
          renderPopover();
        });
      });

      drpPopover.querySelectorAll('[data-drp-clear]').forEach((btn) => {
        btn.addEventListener('click', clearDateFilter);
      });

      drpPopover.querySelectorAll('[data-drp-close]').forEach((btn) => {
        btn.addEventListener('click', () => {
          drpPopover.hidden = true;
          drpTrigger.setAttribute('aria-expanded', 'false');
          drpTrigger.focus();
        });
      });

      drpPopover.querySelectorAll('[data-drp-endpoint]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeEndpoint = btn.dataset.drpEndpoint;
          renderPopover();
        });
      });

      drpPopover.querySelectorAll('[data-drp-nav]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const delta = Number(btn.dataset.drpNav);
          let m = viewMonth + delta;
          let y = viewYear;
          if (m < 1) {
            m = 12;
            y -= 1;
          } else if (m > 12) {
            m = 1;
            y += 1;
          }
          viewYear = y;
          viewMonth = m;
          renderPopover();
        });
      });

      const monthSel = drpPopover.querySelector('[data-drp-month]');
      const yearSel = drpPopover.querySelector('[data-drp-year]');
      if (monthSel) {
        monthSel.addEventListener('change', () => {
          viewMonth = Number(monthSel.value);
          renderPopover();
        });
      }
      if (yearSel) {
        yearSel.addEventListener('change', () => {
          viewYear = Number(yearSel.value);
          renderPopover();
        });
      }
      if (typeof window.initCustomSelects === 'function') window.initCustomSelects(drpPopover);

      drpPopover.querySelectorAll('[data-drp-day]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const clicked = btn.dataset.drpDay;
          let from = currentState.from;
          let to = currentState.to;
          if (activeEndpoint === 'from' || !from || (from && to && clicked < from)) {
            from = clicked;
            to = clicked;
            activeEndpoint = 'to';
          } else {
            to = clicked;
            if (to < from) {
              const tmp = from;
              from = to;
              to = tmp;
            }
            activeEndpoint = 'from';
          }
          currentState = {
            ...currentState,
            preset: 'custom',
            from,
            to,
            showCompareResults: false,
            page: 1,
          };
          writeParams(currentState);
          runSearch(currentState);
          renderPopover();
        });
      });

      drpPopover.querySelectorAll('[data-drp-compare]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mode = btn.dataset.drpCompare;
          currentState = {
            ...currentState,
            compare: currentState.compare === mode ? 'none' : mode,
            showCompareResults: false,
            page: 1,
          };
          writeParams(currentState);
          runSearch(currentState);
          renderPopover();
        });
      });
    }

    function runSearch(state) {
      updateTriggerDisplay(state);
      const resetBtn = document.getElementById('search-reset');
      if (resetBtn) {
        const dirty = Boolean(
          state.q ||
            state.type !== 'all' ||
            state.category !== 'all' ||
            state.sort !== 'relevance' ||
            state.from ||
            state.to ||
            state.compare !== 'none' ||
            state.book !== 'all' ||
            state.chapter > 0
        );
        const ui = window.JoyceMeyerUI;
        if (dirty) {
          if (ui?.openAnimated) ui.openAnimated(resetBtn);
          else resetBtn.hidden = false;
        } else if (ui?.closeAnimated) {
          ui.closeAnimated(resetBtn, { duration: 240 });
        } else {
          resetBtn.hidden = true;
        }
      }
      const undatedMatched = filterItems(state, { from: '', to: '' });
      contentDates.clear();
      const matchedYears = [];
      for (const { item: it } of undatedMatched) {
        const d = String(it.date || '').slice(0, 10);
        if (d) {
          contentDates.add(d);
          const y = Number(d.slice(0, 4));
          if (y >= 2000 && y <= todayParsed.y) matchedYears.push(y);
        }
      }
      minYear = matchedYears.length ? Math.min(...matchedYears) : todayParsed.y;
      if (viewYear < minYear) viewYear = minYear;
      if (drpPopover && !drpPopover.hidden) renderPopover();

      const primaryMatched = filterItems(state);
      const compRange = resolveCompareRange(state.from, state.to, state.compare);
      const compMatched = compRange ? filterItems(state, compRange) : null;

      if (compareBannerEl) {
        if (compRange && compMatched) {
          const pCount = primaryMatched.length;
          const cCount = compMatched.length;
          const diff = pCount - cCount;
          const sign = diff > 0 ? '+' : '';
          const pct = cCount > 0 ? ` (${sign}${Math.round((diff / cCount) * 100)}%)` : '';
          const modeLabel = state.compare === 'yoy' ? 'Vorjahreszeitraum' : 'Vorheriger Zeitraum';
          compareBannerEl.hidden = false;
          compareBannerEl.innerHTML = `
            <div class="search-compare-stats">
              <strong>${escapeHtml(modeLabel)}:</strong>
              <span>${escapeHtml(formatShortRange(compRange.from, compRange.to))} → <strong>${cCount}</strong> Treffer</span>
              <span class="search-compare-delta">${sign}${diff}${pct}</span>
            </div>
            <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" id="toggle-compare-view">
                ${state.showCompareResults ? 'Hauptzeitraum anzeigen' : 'Vergleichstreffer anzeigen'}
              </button>
              <button type="button" class="btn btn-secondary btn-sm" id="clear-compare-view">Vergleich aus</button>
            </div>
          `;
          compareBannerEl.querySelector('#toggle-compare-view')?.addEventListener('click', () => {
            currentState = { ...currentState, showCompareResults: !currentState.showCompareResults, page: 1 };
            runSearch(currentState);
          });
          compareBannerEl.querySelector('#clear-compare-view')?.addEventListener('click', () => {
            currentState = { ...currentState, compare: 'none', showCompareResults: false, page: 1 };
            writeParams(currentState);
            runSearch(currentState);
            if (!drpPopover?.hidden) renderPopover();
          });
        } else {
          compareBannerEl.hidden = true;
          compareBannerEl.innerHTML = '';
        }
      }

      const activeMatched = state.showCompareResults && compMatched ? compMatched : primaryMatched;
      updateBookAvailability(state);
      const total = activeMatched.length;
      if (form) {
        form.dataset.matchedCount = String(total);
        form.dataset.filterType = state.type || 'all';
        form.dataset.filterBook = state.book || 'all';
        form.dataset.filterChapter = String(state.chapter || 0);
        form.dataset.filterCat = state.category || 'all';
        form.dataset.filterFrom = state.showCompareResults && compRange ? compRange.from : state.from || '';
        form.dataset.filterTo = state.showCompareResults && compRange ? compRange.to : state.to || '';
      }
      const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      const page = Math.min(state.page, totalPages);
      const slice = activeMatched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

      if (summaryEl) {
        const rangeHint = state.showCompareResults && compRange
          ? ` (${formatShortRange(compRange.from, compRange.to)})`
          : state.from && state.to
            ? ` (${formatShortRange(state.from, state.to)})`
            : '';
        summaryEl.textContent = `${total} ${total === 1 ? 'Ergebnis' : 'Ergebnisse'} gefunden${state.q ? ` für „${state.q}“` : ''}${rangeHint}`;
      }

      if (slice.length === 0) {
        resultsEl.innerHTML = `
          <div class="empty-state">
            <p style="margin:0 0 0.5rem;font-weight:700;">Keine passenden Einträge gefunden.</p>
            <p style="margin:0;font-size:0.9rem;">Versuche einen anderen Suchbegriff oder passe die Filter für Typ, Thema und Zeitraum an.</p>
          </div>
        `;
      } else {
        const play22 = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
        const play14 = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
        const video14 = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>';
        const bookOpen14 = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>';
        const eye14 = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';
        const cal14 = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>';
        resultsEl.innerHTML = `<div class="cards-grid">${slice
          .map(({ item }) => {
            const itemType =
              item.type === 'video' &&
              (/#shorts?\b/i.test(`${item.title || ''} ${item.description || ''}`) || String(item.url || '').includes('/s-'))
                ? 'short'
                : item.type;
            const isVideo = itemType === 'video' || itemType === 'short';
            const detailUrl = sanitizeUrl(`${BASE_PATH}${item.url}`);
            const dateStr = item.dateDisplay || item.date || '';
            const primaryCatName = item.categoryNames?.[0] || '';
            const primaryCatSlug = item.categories?.[0] || '';
            const videoHeader = isVideo
              ? `<a class="video-thumb-placeholder" href="${escapeHtml(detailUrl)}" aria-label="Videoseite öffnen: ${escapeHtml(item.title)}"><span class="play-circle" aria-hidden="true">${play22}</span><span style="font-size:0.82rem;font-weight:700;opacity:0.95;">Videoseite</span>${item.durationText ? `<span class="video-duration-pill">${escapeHtml(item.durationText)}</span>` : ''}</a>`
              : '';
            const modalButton = isVideo
              ? `<button type="button" class="btn btn-secondary btn-sm" data-open-video-modal data-video-id="${escapeHtml(item.youtubeId || '')}" data-title="${escapeHtml(item.title)}" data-description="${escapeHtml(item.description)}" data-date="${escapeHtml(dateStr)}" data-category="${escapeHtml(primaryCatName)}" data-source-url="${escapeHtml(item.sourceUrl || '')}" data-detail-url="${escapeHtml(detailUrl)}">${play14} Schnellansicht</button>`
              : `<button type="button" class="btn btn-secondary btn-sm" data-open-content-modal data-title="${escapeHtml(item.title)}" data-body="${escapeHtml(item.description)}" data-date="${escapeHtml(dateStr)}" data-category="${escapeHtml(primaryCatName)}" data-source-url="${escapeHtml(item.sourceUrl || '')}" data-detail-url="${escapeHtml(detailUrl)}">${eye14} Schnellansicht</button>`;
            return `
            <article class="card">
              ${videoHeader}
              <div class="card-meta">
                <span class="badge">${escapeHtml(TYPE_LABELS[itemType] || itemType)}</span>
                ${item.date ? `<span class="dual-date">${cal14} <span>${escapeHtml(dateStr)}</span></span>` : ''}
                ${primaryCatName && primaryCatSlug ? `<a class="badge badge-neutral" href="${escapeHtml(`${BASE_PATH}/categories/${encodeURIComponent(primaryCatSlug)}/`)}">${escapeHtml(primaryCatName)}</a>` : primaryCatName ? `<span class="badge badge-neutral">${escapeHtml(primaryCatName)}</span>` : ''}
              </div>
              <h3 class="card-title"><a href="${escapeHtml(detailUrl)}">${escapeHtml(item.title)}</a></h3>
              <p class="card-excerpt">${escapeHtml(item.description)}</p>
              <div class="card-actions">
                <a class="btn btn-primary btn-sm" href="${escapeHtml(detailUrl)}">${isVideo ? video14 : bookOpen14} ${isVideo ? 'Video ansehen' : 'Vollständig lesen'}</a>
                ${modalButton}
              </div>
            </article>
          `;
          })
          .join('')}</div>`;
      }

      if (paginationEl) {
        if (totalPages <= 1) {
          paginationEl.innerHTML = '';
        } else {
          const chevronLeft = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
          const chevronRight = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
          const buttons = [];
          if (page > 1) {
            buttons.push(`<button type="button" class="page-link" data-page="${page - 1}">${chevronLeft} Zurück</button>`);
          }
          const start = Math.max(1, page - 2);
          const end = Math.min(totalPages, page + 2);
          for (let p = start; p <= end; p += 1) {
            buttons.push(
              `<button type="button" class="page-link" data-page="${p}" ${p === page ? 'aria-current="page"' : ''}>${p}</button>`
            );
          }
          if (page < totalPages) {
            buttons.push(`<button type="button" class="page-link" data-page="${page + 1}">Weiter ${chevronRight}</button>`);
          }
          paginationEl.innerHTML = buttons.join('');
          paginationEl.querySelectorAll('[data-page]').forEach((btn) => {
            btn.addEventListener('click', () => {
              currentState = { ...currentState, page: Number(btn.dataset.page) };
              writeParams(currentState);
              runSearch(currentState);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            });
          });
        }
      }
    }

    if (currentState.type === 'bible') {
      currentState.type = 'all';
    }

    let liveBookCounts = null;
    let liveChapterCounts = chapterCounts;

    function updateBookAvailability(state) {
      const baseMatched = filterItems({ ...state, book: 'all', chapter: 0 });
      const bCounts = new Map();
      const cCounts = new Map();
      for (const { item } of baseMatched) {
        for (const bk of item.bibleBooks || []) {
          bCounts.set(bk, (bCounts.get(bk) || 0) + 1);
        }
        for (const chKey of item.bibleChapters || []) {
          cCounts.set(chKey, (cCounts.get(chKey) || 0) + 1);
        }
      }
      liveBookCounts = bCounts;
      liveChapterCounts = cCounts;
      if (bookListEl) {
        bookListEl.querySelectorAll('[data-book]').forEach((btn) => {
          const code = btn.dataset.book || '';
          if (!code || code === 'all') return;
          const cnt = bCounts.get(code) || 0;
          btn.classList.toggle('is-empty', cnt === 0);
          btn.disabled = cnt === 0 && state.book !== code;
        });
      }
      renderBookChapters(state.book, state.chapter);
    }

    function closeBookPopover() {
      if (!bookPopover || !bookTrigger) return;
      if (window.JoyceMeyerUI) window.JoyceMeyerUI.closeAnimated(bookPopover, { duration: 240 });
      else bookPopover.hidden = true;
      bookTrigger.setAttribute('aria-expanded', 'false');
    }

    function updateBookDisplay(bookCode, chapterNum = 0) {
      if (!bookTrigger || !bookTriggerLabel) return;
      const isFiltered = Boolean(bookCode && bookCode !== 'all');
      const activeBtn = bookListEl ? bookListEl.querySelector(`[data-book="${CSS.escape(bookCode || 'all')}"]`) : null;
      const baseLabel = (activeBtn && activeBtn.dataset.bookLabel) || 'Alle Bibelbücher';
      bookTriggerLabel.textContent = isFiltered && chapterNum > 0 ? `${baseLabel} ${chapterNum}` : baseLabel;
      bookTrigger.classList.toggle('is-filtered', isFiltered);
      if (bookClear) bookClear.hidden = !isFiltered;
      if (bookListEl) {
        bookListEl.querySelectorAll('[data-book]').forEach((btn) => {
          btn.classList.toggle('is-active', btn.dataset.book === (bookCode || 'all'));
        });
      }
      renderBookChapters(bookCode, chapterNum);
    }

    function renderBookChapters(bookCode, activeChapter = 0) {
      if (!bookChaptersEl) return;
      if (!bookCode || bookCode === 'all') {
        bookChaptersEl.innerHTML = '<p class="book-chapters-empty">Wähle links ein Bibelbuch, um Kapitel auszuwählen.</p>';
        return;
      }
      const bookBtn = bookListEl ? bookListEl.querySelector(`[data-book="${CSS.escape(bookCode)}"]`) : null;
      const bookLabel = (bookBtn && bookBtn.dataset.bookLabel) || bookCode;
      const chaptersCount = Number((bookBtn && bookBtn.dataset.bookChapters) || 0);
      const gridHtml = Array.from({ length: chaptersCount }, (_, i) => {
        const ch = i + 1;
        const cnt = liveChapterCounts.get(`${bookCode}.${ch}`) || 0;
        const badgeHtml = cnt > 0 ? `<span class="book-chapter-badge">${cnt}</span>` : '';
        return `<button type="button" class="book-chapter-btn${activeChapter === ch ? ' is-active' : ''}${cnt === 0 ? ' is-empty' : ''}" data-chapter="${ch}"${cnt === 0 && activeChapter !== ch ? ' disabled' : ''}>${ch}${badgeHtml}</button>`;
      }).join('');

      bookChaptersEl.innerHTML = `
        <div class="book-chapters-head">
          <h4 class="book-chapters-title">${escapeHtml(bookLabel)} · ${chaptersCount} Kapitel</h4>
          <button type="button" class="book-chapters-all${!activeChapter ? ' is-active' : ''}" data-chapter="0">Alle Kapitel</button>
        </div>
        <div class="book-chapters-grid">${gridHtml}</div>
      `;

      bookChaptersEl.querySelectorAll('[data-chapter]').forEach((chBtn) => {
        chBtn.addEventListener('click', () => {
          const nextChapter = Number(chBtn.dataset.chapter) || 0;
          currentState = { ...currentState, book: bookCode, chapter: nextChapter, page: 1 };
          updateBookDisplay(bookCode, nextChapter);
          closeBookPopover();
          writeParams(currentState);
          runSearch(currentState);
        });
      });
    }

    function syncBookPickerVisibility(_typeValue) {
      if (!bookPickerWrap) return;
      bookPickerWrap.hidden = false;
    }

    function filterBookOptions(rawQuery) {
      if (!bookListEl) return;
      const q = normalizeGerman(rawQuery || '');
      let visibleCount = 0;
      let otVisible = 0;
      let ntVisible = 0;
      bookListEl.querySelectorAll('[data-book]').forEach((btn) => {
        if (btn.dataset.book === 'all') {
          btn.hidden = Boolean(q);
          if (!btn.hidden) visibleCount += 1;
          return;
        }
        const hay = normalizeGerman(btn.dataset.bookSearch || btn.textContent || '');
        const match = !q || hay.includes(q);
        btn.hidden = !match;
        if (match) {
          visibleCount += 1;
          if (btn.dataset.bookTestament === 'OT') otVisible += 1;
          if (btn.dataset.bookTestament === 'NT') ntVisible += 1;
        }
      });
      const otHeading = bookListEl.querySelector('[data-book-group="OT"]');
      const ntHeading = bookListEl.querySelector('[data-book-group="NT"]');
      if (otHeading) otHeading.hidden = otVisible === 0;
      if (ntHeading) ntHeading.hidden = ntVisible === 0;
      if (bookEmptyEl) bookEmptyEl.hidden = visibleCount > 0;
    }

    queryInput.value = currentState.q;
    typeSelect.value = currentState.type;
    categorySelect.value = currentState.category;
    sortSelect.value = currentState.sort;
    [typeSelect, categorySelect, sortSelect].forEach((sel) => {
      if (sel) sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    updateBookDisplay(currentState.book, currentState.chapter);
    syncBookPickerVisibility(currentState.type);
    window.addEventListener('bibleTranslationChanged', () => {
      updateBookDisplay(currentState.book, currentState.chapter);
      if (bookPopover && !bookPopover.hidden) renderBookChapters(currentState.book, currentState.chapter);
    });
    runSearch(currentState);

    if (bookClear) {
      bookClear.addEventListener('click', (e) => {
        e.stopPropagation();
        currentState = { ...currentState, book: 'all', chapter: 0, page: 1 };
        updateBookDisplay('all', 0);
        writeParams(currentState);
        runSearch(currentState);
      });
    }

    if (bookTrigger && bookPopover) {
      bookPopover.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      bookTrigger.addEventListener('click', () => {
        const opening = bookPopover.hidden || !bookPopover.classList.contains('is-open');
        if (opening && drpPopover && !drpPopover.hidden) {
          if (window.JoyceMeyerUI) window.JoyceMeyerUI.closeAnimated(drpPopover, { duration: 240 });
          else drpPopover.hidden = true;
          if (drpTrigger) drpTrigger.setAttribute('aria-expanded', 'false');
        }
        if (opening) {
          if (window.JoyceMeyerUI) window.JoyceMeyerUI.openAnimated(bookPopover);
          else bookPopover.hidden = false;
        } else {
          closeBookPopover();
        }
        bookTrigger.setAttribute('aria-expanded', String(opening));
        if (opening) {
          updateBookAvailability(currentState);
          if (bookSearchInput) {
            bookSearchInput.value = '';
            filterBookOptions('');
            bookSearchInput.focus();
          }
        }
      });

      if (bookCloseBtn) {
        bookCloseBtn.addEventListener('click', () => {
          closeBookPopover();
          bookTrigger.focus();
        });
      }

      if (bookSearchInput) {
        bookSearchInput.addEventListener('input', () => {
          filterBookOptions(bookSearchInput.value);
        });
      }

      if (bookListEl) {
        bookListEl.querySelectorAll('[data-book]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const nextBook = btn.dataset.book || 'all';
            currentState = { ...currentState, book: nextBook, chapter: 0, page: 1 };
            updateBookDisplay(nextBook, 0);
            if (nextBook === 'all') closeBookPopover();
            writeParams(currentState);
            runSearch(currentState);
          });
        });
      }

      document.addEventListener('click', (e) => {
        if (!bookPopover.hidden && e.target.isConnected && !e.target.closest('#bible-book-picker')) {
          closeBookPopover();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !bookPopover.hidden) {
          closeBookPopover();
          bookTrigger.focus();
        }
      });
    }

    if (drpClear) {
      drpClear.addEventListener('click', (e) => {
        e.stopPropagation();
        clearDateFilter();
      });
    }

    if (drpTrigger && drpPopover) {
      drpPopover.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      drpTrigger.addEventListener('click', () => {
        const opening = drpPopover.hidden || !drpPopover.classList.contains('is-open');
        if (opening) {
          closeBookPopover();
          if (window.JoyceMeyerUI) window.JoyceMeyerUI.openAnimated(drpPopover);
          else drpPopover.hidden = false;
        } else {
          if (window.JoyceMeyerUI) window.JoyceMeyerUI.closeAnimated(drpPopover, { duration: 240 });
          else drpPopover.hidden = true;
        }
        drpTrigger.setAttribute('aria-expanded', String(opening));
        if (opening) renderPopover();
      });

      document.addEventListener('click', (e) => {
        if (!drpPopover.hidden && e.target.isConnected && !e.target.closest('#date-range-picker')) {
          if (window.JoyceMeyerUI) window.JoyceMeyerUI.closeAnimated(drpPopover, { duration: 240 });
          else drpPopover.hidden = true;
          drpTrigger.setAttribute('aria-expanded', 'false');
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !drpPopover.hidden) {
          if (window.JoyceMeyerUI) window.JoyceMeyerUI.closeAnimated(drpPopover, { duration: 240 });
          else drpPopover.hidden = true;
          drpTrigger.setAttribute('aria-expanded', 'false');
          drpTrigger.focus();
        }
      });
    }

    const triggerUpdate = () => {
      const nextType = typeSelect.value;
      const nextBook = currentState.book || 'all';
      const nextChapter = currentState.chapter || 0;
      syncBookPickerVisibility(nextType);
      currentState = {
        ...currentState,
        q: queryInput.value.trim(),
        type: nextType,
        category: categorySelect.value,
        book: nextBook,
        chapter: nextChapter,
        sort: sortSelect.value,
        page: 1,
      };
      writeParams(currentState);
      runSearch(currentState);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      triggerUpdate();
    });
    queryInput.addEventListener('input', () => {
      if (!queryInput.value.trim()) triggerUpdate();
    });
    queryInput.addEventListener('search', triggerUpdate);
    typeSelect.addEventListener('change', triggerUpdate);
    categorySelect.addEventListener('change', triggerUpdate);
    sortSelect.addEventListener('change', triggerUpdate);
    document.getElementById('search-reset')?.addEventListener('click', () => {
      queryInput.value = '';
      typeSelect.value = 'all';
      categorySelect.value = 'all';
      sortSelect.value = 'relevance';
      currentState = {
        ...currentState,
        q: '',
        type: 'all',
        category: 'all',
        book: 'all',
        chapter: 0,
        sort: 'relevance',
        preset: 'allTime',
        from: '',
        to: '',
        compare: 'none',
        showCompareResults: false,
        page: 1,
      };
      [typeSelect, categorySelect, sortSelect].forEach((sel) => sel.dispatchEvent(new Event('change', { bubbles: true })));
      if (drpPopover && !drpPopover.hidden) renderPopover();
    });
  }

  document.addEventListener('DOMContentLoaded', initSearchPage);
})();
