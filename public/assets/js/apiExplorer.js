/**
 * Interaktiver Live-API-Tester für /api/ (Statische JSON-API v1).
 */
(function () {
  const BASE_PATH = document.documentElement.dataset.basePath || '';

  function initApiExplorer() {
    const endpointSelect = document.getElementById('api-endpoint-select');
    const runBtn = document.getElementById('api-run-btn');
    const copyUrlBtn = document.getElementById('api-copy-url-btn');
    const copyCurlBtn = document.getElementById('api-copy-curl-btn');
    const copyJsonBtn = document.getElementById('api-copy-json-btn');
    const copyJsonInlineBtn = document.getElementById('api-copy-json-inline-btn');
    const urlPreview = document.getElementById('api-url-preview');
    const statusBadge = document.getElementById('api-status-badge');
    const metaEl = document.getElementById('api-response-meta');
    const outputEl = document.getElementById('api-response-output');
    const filterBarEl = document.getElementById('api-filter-controls');
    const drpWrapEl = document.getElementById('api-drp');
    const fromInput = document.getElementById('api-filter-from');
    const toInput = document.getElementById('api-filter-to');
    const limitInput = document.getElementById('api-filter-limit');
    const offsetInput = document.getElementById('api-filter-offset');

    const DATE_ENDPOINTS = new Set([
      '/api/v1/search-index.json',
      '/api/v1/devotionals.json',
      '/api/v1/posts.json',
      '/api/v1/videos.json',
    ]);
    const LIST_ENDPOINTS = new Set([
      ...DATE_ENDPOINTS,
      '/api/v1/shortlinks.json',
      '/api/v1/categories.json',
      '/api/v1/bible/books.json',
    ]);

    function updateFilterVisibility() {
      const ep = endpointSelect.value;
      const supportsList = LIST_ENDPOINTS.has(ep);
      const supportsDate = DATE_ENDPOINTS.has(ep);
      if (filterBarEl) filterBarEl.hidden = !supportsList;
      if (drpWrapEl) drpWrapEl.hidden = !supportsDate;
    }

    if (!endpointSelect || !runBtn || !outputEl) return;

    let lastRawJson = '';

    function applyClientFilters(parsed) {
      const ep = endpointSelect.value;
      if (!LIST_ENDPOINTS.has(ep)) return { data: parsed, countInfo: '' };
      const supportsDate = DATE_ENDPOINTS.has(ep);
      const rawFrom = supportsDate ? (fromInput?.value?.trim() || '') : '';
      const rawTo = supportsDate ? (toInput?.value?.trim() || '') : '';
      const fromVal = /^\d{4}-\d{2}-\d{2}$/.test(rawFrom) ? rawFrom : '';
      const toVal = /^\d{4}-\d{2}-\d{2}$/.test(rawTo) ? rawTo : '';
      const rawLimit = limitInput?.value ? Number(limitInput.value) : 0;
      const limitVal = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(500, Math.max(1, Math.trunc(rawLimit))) : 0;
      const rawOffset = offsetInput?.value ? Number(offsetInput.value) : 0;
      const offsetVal = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.trunc(rawOffset) : 0;
      const filterArr = (arr) => {
        const total = arr.length;
        const filtered = (fromVal || toVal)
          ? arr.filter((it) => {
              const d = String(it?.date || it?.publishedAt || '').slice(0, 10);
              if (!d) return false;
              if (fromVal && d < fromVal) return false;
              if (toVal && d > toVal) return false;
              return true;
            })
          : arr;
        const sliced = (limitVal > 0 || offsetVal > 0)
          ? filtered.slice(offsetVal, limitVal > 0 ? offsetVal + limitVal : undefined)
          : filtered;
        return { sliced, filteredCount: filtered.length, total };
      };
      if (Array.isArray(parsed)) {
        const { sliced, filteredCount, total } = filterArr(parsed);
        return { data: sliced, countInfo: ` · Treffer: ${sliced.length} / ${filteredCount} (gesamt ${total})` };
      }
      if (parsed && Array.isArray(parsed.items)) {
        const { sliced, filteredCount, total } = filterArr(parsed.items);
        return { data: { ...parsed, count: sliced.length, totalCount: filteredCount, items: sliced }, countInfo: ` · Treffer: ${sliced.length} / ${filteredCount} (gesamt ${total})` };
      }
      return { data: parsed, countInfo: '' };
    }

    function buildFullUrl(endpointPath) {
      return `${window.location.origin}${BASE_PATH}${endpointPath}`;
    }

    function updatePreview() {
      const ep = endpointSelect.value;
      if (urlPreview) urlPreview.textContent = buildFullUrl(ep);
    }

    async function executeRequest() {
      const ep = endpointSelect.value;
      const fullUrl = buildFullUrl(ep);
      updatePreview();

      runBtn.disabled = true;
      if (statusBadge) {
        statusBadge.textContent = 'Loading...';
        statusBadge.className = 'badge badge-neutral';
      }

      const start = performance.now();
      try {
        const res = await fetch(fullUrl, { headers: { Accept: 'application/json' } });
        const elapsed = Math.round(performance.now() - start);
        const text = await res.text();
        const bytes = new Blob([text]).size;

        let formatted = text;
        let countInfo = '';
        try {
          const parsed = JSON.parse(text);
          const filtered = applyClientFilters(parsed);
          countInfo = filtered.countInfo;
          formatted = JSON.stringify(filtered.data, null, 2);
        } catch {
          // Keep raw text
        }
        lastRawJson = formatted;

        if (statusBadge) {
          statusBadge.textContent = `HTTP ${res.status} ${res.ok ? 'OK' : 'ERROR'}`;
          statusBadge.className = res.ok ? 'badge' : 'badge badge-accent';
        }
        if (metaEl) {
          const kb = (bytes / 1024).toFixed(1);
          metaEl.textContent = `Antwortzeit: ${elapsed} ms · Größe: ${kb} KB${countInfo}`;
        }
        const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const highlightJson = (src) => {
          const re = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?/g;
          let out = '';
          let last = 0;
          for (const m of src.matchAll(re)) {
            out += esc(src.slice(last, m.index));
            if (m[1]) {
              const cls = m[2] ? 'tok-key' : 'tok-str';
              out += `<span class="${cls}">${esc(m[1])}</span>${m[2] ? esc(m[2]) : ''}`;
            } else {
              out += `<span class="tok-num">${esc(m[0])}</span>`;
            }
            last = m.index + m[0].length;
          }
          return out + esc(src.slice(last));
        };
        const preview =
          formatted.length > 28000
            ? `${formatted.slice(0, 28000)}\n\n... [Vorschau gekürzt - für das vollständige JSON „JSON kopieren“ oder die direkte URL verwenden]`
            : formatted;
        outputEl.innerHTML = highlightJson(preview);
        outputEl.scrollTop = 0;
      } catch (err) {
        if (statusBadge) {
          statusBadge.textContent = 'Connection error';
          statusBadge.className = 'badge badge-accent';
        }
        outputEl.textContent = `Error: ${err?.message || err}`;
      } finally {
        runBtn.disabled = false;
      }
    }

    async function copyText(text, toastMsg, errMsg) {
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        if (typeof window.showSiteToast === 'function') {
          window.showSiteToast(toastMsg, 'success', 'copy');
        }
      } catch {
        if (typeof window.showSiteToast === 'function') {
          window.showSiteToast(errMsg, 'reject', 'error');
        }
      }
    }

    endpointSelect.addEventListener('change', () => {
      updateFilterVisibility();
      updatePreview();
      syncBrowserUrl();
      executeRequest();
    });

    runBtn.addEventListener('click', executeRequest);

    document.querySelectorAll('[data-api-quick-endpoint]').forEach((btn) => {
      btn.addEventListener('click', () => {
        endpointSelect.value = btn.dataset.apiQuickEndpoint;
        endpointSelect.dispatchEvent(new Event('change', { bubbles: true }));
        endpointSelect.closest('.api-console')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    function getFilterValues() {
      const ep = endpointSelect.value;
      if (!LIST_ENDPOINTS.has(ep)) return { fromVal: '', toVal: '', limitVal: 0, offsetVal: 0 };
      const supportsDate = DATE_ENDPOINTS.has(ep);
      const rawFrom = supportsDate ? (fromInput?.value?.trim() || '') : '';
      const rawTo = supportsDate ? (toInput?.value?.trim() || '') : '';
      const fromVal = /^\d{4}-\d{2}-\d{2}$/.test(rawFrom) ? rawFrom : '';
      const toVal = /^\d{4}-\d{2}-\d{2}$/.test(rawTo) ? rawTo : '';
      const rawLimit = limitInput?.value ? Number(limitInput.value) : 0;
      const limitVal = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(500, Math.max(1, Math.trunc(rawLimit))) : 0;
      const rawOffset = offsetInput?.value ? Number(offsetInput.value) : 0;
      const offsetVal = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.trunc(rawOffset) : 0;
      return { fromVal, toVal, limitVal, offsetVal };
    }

    function buildFilteredCurl(ep) {
      const base = `curl -s "${buildFullUrl(ep)}"`;
      const { fromVal, toVal, limitVal, offsetVal } = getFilterValues();
      if (!fromVal && !toVal && !limitVal && !offsetVal) return base;
      const conds = [];
      if (fromVal) conds.push(`((.date // .publishedAt // "")[:10] >= "${fromVal}")`);
      if (toVal) conds.push(`((.date // .publishedAt // "")[:10] <= "${toVal}")`);
      const sel = conds.length ? ` | map(select(${conds.join(' and ')}))` : '';
      const sliceExpr = (limitVal || offsetVal)
        ? ` | .[${offsetVal}:${limitVal ? offsetVal + limitVal : ''}]`
        : '';
      const arrExpr = `if type == "array" then (.${sel}${sliceExpr}) elif type == "object" and has("items") then (.items${sel}${sliceExpr}) else . end`;
      return `${base} | jq '${arrExpr}'`;
    }

    function syncBrowserUrl() {
      // Keep the browser address bar clean on /api/
    }

    function copyTargetUrl() {
      return buildFullUrl(endpointSelect.value);
    }

    copyUrlBtn?.addEventListener('click', () =>
      copyText(copyTargetUrl(), 'Endpoint-URL in die Zwischenablage kopiert.', 'URL konnte nicht kopiert werden.')
    );
    copyCurlBtn?.addEventListener('click', () =>
      copyText(buildFilteredCurl(endpointSelect.value), 'cURL-Befehl in die Zwischenablage kopiert.', 'cURL konnte nicht kopiert werden.')
    );
    copyJsonBtn?.addEventListener('click', () =>
      copyText(lastRawJson, 'JSON-Ausgabe in die Zwischenablage kopiert.', 'JSON konnte nicht kopiert werden.')
    );
    copyJsonInlineBtn?.addEventListener('click', () =>
      copyText(lastRawJson, 'JSON-Ausgabe in die Zwischenablage kopiert.', 'JSON konnte nicht kopiert werden.')
    );

    [fromInput, toInput, limitInput, offsetInput].forEach((el) => {
      if (el) el.addEventListener('change', () => { syncBrowserUrl(); executeRequest(); });
    });

    document.querySelectorAll('[data-step-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.stepTarget);
        if (!input) return;
        const delta = Number(btn.dataset.stepDelta || 0);
        const min = input.min !== '' ? Number(input.min) : -Infinity;
        const max = input.max !== '' ? Number(input.max) : Infinity;
        const cur = input.value !== '' ? Number(input.value) : (min > 0 ? min : 0);
        const next = Math.min(max, Math.max(min, cur + delta));
        input.value = String(next);
        syncBrowserUrl();
        executeRequest();
      });
    });

    const initParams = new URLSearchParams(window.location.search);
    const reqEndpoint = initParams.get('endpoint');
    if (reqEndpoint && Array.from(endpointSelect.options).some((opt) => opt.value === reqEndpoint)) {
      endpointSelect.value = reqEndpoint;
    }
    if (fromInput && initParams.get('from')) fromInput.value = initParams.get('from');
    if (toInput && initParams.get('to')) toInput.value = initParams.get('to');
    if (limitInput && initParams.get('limit')) limitInput.value = initParams.get('limit');
    if (offsetInput && initParams.get('offset')) offsetInput.value = initParams.get('offset');

    (function initApiDatePicker() {
      const drpTrigger = document.getElementById('api-drp-trigger');
      const drpClear = document.getElementById('api-drp-clear');
      const drpPopover = document.getElementById('api-drp-popover');
      const drpPresetLabel = document.getElementById('api-drp-preset-label');
      const drpRangeLabel = document.getElementById('api-drp-range-label');
      if (!drpTrigger || !drpPopover) return;

      const MONTHS_DE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
      const MONTHS_SHORT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
      const DOW_DE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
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
      const pad = (n) => String(n).padStart(2, '0');
      const toIso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
      const parseIso = (s) => {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
        return m ? { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) } : null;
      };
      const addDays = (iso, delta) => {
        const p = parseIso(iso);
        if (!p) return '';
        const dt = new Date(Date.UTC(p.y, p.m - 1, p.d + delta));
        return toIso(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
      };
      const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
      const todayIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      const todayP = parseIso(todayIso);

      let state = { preset: 'allTime', from: '', to: '' };
      let viewY = todayP.y;
      let viewM = todayP.m;
      let activeEndpoint = 'from';

      function resolvePreset(id) {
        const { y, m } = todayP;
        switch (id) {
          case 'today': return { from: todayIso, to: todayIso };
          case 'yesterday': { const yd = addDays(todayIso, -1); return { from: yd, to: yd }; }
          case 'last7': return { from: addDays(todayIso, -6), to: todayIso };
          case 'last30': return { from: addDays(todayIso, -29), to: todayIso };
          case 'last90': return { from: addDays(todayIso, -89), to: todayIso };
          case 'lastMonth': { const pm = m === 1 ? 12 : m - 1; const py = m === 1 ? y - 1 : y; return { from: toIso(py, pm, 1), to: toIso(py, pm, daysInMonth(py, pm)) }; }
          case 'lastYear': return { from: toIso(y - 1, 1, 1), to: toIso(y - 1, 12, 31) };
          case 'weekToDate': { const dow = (new Date(Date.UTC(y, m - 1, todayP.d)).getUTCDay() + 6) % 7; return { from: addDays(todayIso, -dow), to: todayIso }; }
          case 'monthToDate': return { from: toIso(y, m, 1), to: todayIso };
          case 'yearToDate': return { from: toIso(y, 1, 1), to: todayIso };
          default: return { from: '', to: '' };
        }
      }
      function fmtShort(iso) {
        const p = parseIso(iso);
        return p ? `${p.d}. ${MONTHS_SHORT[p.m - 1]} ${p.y}` : '';
      }
      function syncState() {
        if (fromInput) fromInput.value = state.from;
        if (toInput) toInput.value = state.to;
        const pObj = PRESETS.find((p) => p.id === state.preset);
        const has = Boolean(state.from && state.to);
        if (drpPresetLabel) drpPresetLabel.textContent = pObj ? pObj.label : 'Benutzerdefiniert';
        if (drpRangeLabel) {
          drpRangeLabel.textContent = has ? (state.from === state.to ? fmtShort(state.from) : `${fmtShort(state.from)} – ${fmtShort(state.to)}`) : '';
          drpRangeLabel.hidden = !has;
        }
        drpTrigger.classList.toggle('is-filtered', has);
        if (drpClear) drpClear.hidden = !has;
        syncBrowserUrl();
        executeRequest();
      }
      function clearAll() {
        activeEndpoint = 'from';
        state = { preset: 'allTime', from: '', to: '' };
        syncState();
        if (!drpPopover.hidden) renderPopover();
      }
      function renderMonth(y, m) {
        const firstDow = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
        const total = daysInMonth(y, m);
        const pm = m === 1 ? 12 : m - 1;
        const py = m === 1 ? y - 1 : y;
        const prevDays = daysInMonth(py, pm);
        const cells = [];
        for (let i = firstDow - 1; i >= 0; i -= 1) cells.push({ iso: toIso(py, pm, prevDays - i), d: prevDays - i, out: true });
        for (let d = 1; d <= total; d += 1) cells.push({ iso: toIso(y, m, d), d, out: false });
        const nm = m === 12 ? 1 : m + 1;
        const ny = m === 12 ? y + 1 : y;
        for (let d = 1; cells.length < 42; d += 1) cells.push({ iso: toIso(ny, nm, d), d, out: true });
        return `<div><div class="drp-cal-title">${MONTHS_DE[m - 1]} ${y}</div><div class="drp-cal-grid">${DOW_DE.map((w) => `<span class="drp-dow">${w}</span>`).join('')}${cells.map((c) => {
          const isStart = state.from === c.iso;
          const isEnd = state.to === c.iso;
          const inR = Boolean(state.from && state.to && c.iso > state.from && c.iso < state.to);
          const isToday = c.iso === todayIso;
          return `<button type="button" class="drp-day${c.out ? ' is-outside' : ''}${inR ? ' is-in-range' : ''}${isStart ? ' is-start' : ''}${isEnd ? ' is-end' : ''}${isToday ? ' is-today' : ''}" data-drp-day="${c.iso}">${c.d}</button>`;
        }).join('')}</div></div>`;
      }
      function renderPopover() {
        const nm = viewM === 12 ? 1 : viewM + 1;
        const ny = viewM === 12 ? viewY + 1 : viewY;
        const has = Boolean(state.from && state.to);
        const years = [];
        for (let y = todayP.y; y >= 2010; y -= 1) years.push(`<option value="${y}" ${y === viewY ? 'selected' : ''}>${y}</option>`);
        drpPopover.innerHTML = `
          <div class="drp-sidebar">
            <div class="drp-sidebar-title">Schnellfilter</div>
            ${PRESETS.map((pr) => `<button type="button" class="drp-preset-btn ${state.preset === pr.id ? 'is-active' : ''}" data-drp-preset="${pr.id}">${pr.label}</button>`).join('')}
          </div>
          <div class="drp-main">
            <div class="drp-main-head">
              <div class="drp-section-title">Benutzerdefinierter Zeitraum</div>
              <div class="drp-main-actions">
                <button type="button" class="drp-clear-inline" data-drp-clear ${!has ? 'hidden' : ''}>Datum löschen</button>
                <button type="button" class="drp-close-btn" data-drp-close aria-label="Schließen" title="Schließen">✕</button>
              </div>
            </div>
            <div class="drp-range-inputs">
              <button type="button" class="drp-date-pill ${activeEndpoint === 'from' ? 'is-active' : ''}" data-drp-endpoint="from">${state.from ? fmtShort(state.from) : 'Startdatum'}</button>
              <button type="button" class="drp-date-pill ${activeEndpoint === 'to' ? 'is-active' : ''}" data-drp-endpoint="to">${state.to ? fmtShort(state.to) : 'Enddatum'}</button>
            </div>
            <div class="drp-cal-nav">
              <button type="button" class="drp-nav-btn" data-drp-nav="-1" aria-label="Vorheriger Monat">◀</button>
              <div class="drp-nav-selects">
                <select data-drp-month aria-label="Monat">${MONTHS_DE.map((mn, i) => `<option value="${i + 1}" ${i + 1 === viewM ? 'selected' : ''}>${mn}</option>`).join('')}</select>
                <select data-drp-year aria-label="Jahr">${years.join('')}</select>
              </div>
              <button type="button" class="drp-nav-btn" data-drp-nav="1" aria-label="Nächster Monat">▶</button>
            </div>
            <div class="drp-calendars">${renderMonth(viewY, viewM)}${renderMonth(ny, nm)}</div>
          </div>`;
        drpPopover.querySelectorAll('[data-drp-preset]').forEach((b) => b.addEventListener('click', () => {
          const r = resolvePreset(b.dataset.drpPreset);
          state = { preset: b.dataset.drpPreset, from: r.from, to: r.to };
          if (r.from) { const p = parseIso(r.from); viewY = p.y; viewM = p.m; }
          syncState(); renderPopover();
        }));
        drpPopover.querySelectorAll('[data-drp-clear]').forEach((b) => b.addEventListener('click', clearAll));
        drpPopover.querySelectorAll('[data-drp-close]').forEach((b) => b.addEventListener('click', () => {
          drpPopover.hidden = true; drpTrigger.setAttribute('aria-expanded', 'false'); drpTrigger.focus();
        }));
        drpPopover.querySelectorAll('[data-drp-endpoint]').forEach((b) => b.addEventListener('click', () => { activeEndpoint = b.dataset.drpEndpoint; renderPopover(); }));
        drpPopover.querySelectorAll('[data-drp-nav]').forEach((b) => b.addEventListener('click', () => {
          viewM += Number(b.dataset.drpNav);
          if (viewM < 1) { viewM = 12; viewY -= 1; } else if (viewM > 12) { viewM = 1; viewY += 1; }
          renderPopover();
        }));
        drpPopover.querySelector('[data-drp-month]')?.addEventListener('change', (e) => { viewM = Number(e.target.value); renderPopover(); });
        drpPopover.querySelector('[data-drp-year]')?.addEventListener('change', (e) => { viewY = Number(e.target.value); renderPopover(); });
        if (typeof window.initCustomSelects === 'function') window.initCustomSelects(drpPopover);
        drpPopover.querySelectorAll('[data-drp-day]').forEach((b) => b.addEventListener('click', () => {
          const clicked = b.dataset.drpDay;
          let { from, to } = state;
          if (activeEndpoint === 'from' || !from || (from && to && clicked < from)) {
            from = clicked; to = clicked; activeEndpoint = 'to';
          } else {
            to = clicked; if (to < from) { const t = from; from = to; to = t; } activeEndpoint = 'from';
          }
          state = { preset: 'custom', from, to };
          syncState(); renderPopover();
        }));
      }
      drpPopover.addEventListener('click', (e) => e.stopPropagation());
      drpClear?.addEventListener('click', (e) => { e.stopPropagation(); clearAll(); });
      drpTrigger.addEventListener('click', () => {
        const opening = drpPopover.hidden;
        drpPopover.hidden = !opening;
        drpTrigger.setAttribute('aria-expanded', String(opening));
        if (opening) renderPopover();
      });
      document.addEventListener('click', (e) => {
        if (!drpPopover.hidden && e.target.isConnected && !e.target.closest('#api-drp')) {
          drpPopover.hidden = true; drpTrigger.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !drpPopover.hidden) {
          drpPopover.hidden = true; drpTrigger.setAttribute('aria-expanded', 'false'); drpTrigger.focus();
        }
      });
    })();

    updateFilterVisibility();
    updatePreview();
    executeRequest();
  }

  document.addEventListener('DOMContentLoaded', initApiExplorer);
})();
