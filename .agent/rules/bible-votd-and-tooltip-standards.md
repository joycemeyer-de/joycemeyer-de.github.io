---
description: Rules for joycemeyer-de.github.io enforcing default Bible translation (HFA), global translation sync, strict Verse of the Day date/cache integrity, and unclipped CSS tooltips.
---

# Bible Translation, Daily Verse & Tooltip Standards (`joycemeyer-de.github.io`)

1. **Default Bible Translation (`HFA`) & Global Synchronization**:
   - The default German Bible translation is **`HFA`** (`Hoffnung für alle`, `youversionVersionId: "73"`), configured with `"isDefault": true` in `config/bible-permissions.json` and `DEFAULT_TRANSLATION_CODE = 'HFA'` in `public/assets/js/app.js`.
   - `initTranslationSelectors()` must initialize with `{ persist: false }` so `localStorage` is only written on explicit user selection.
   - `setSelectedTranslationCode()` and `updateDynamicBibleLinks()` must keep `/bible/`, the Bible modal (`[data-open-bible-modal]`), book popovers, `.bible-ref-chip` tags, `#daily-verse-card`, `search.js` (`bibleTranslationChanged`), and open tabs (`storage` event) synchronized.

2. **Bible Verse of the Day (No Random or Yesterday Fallback)**:
   - Never fall back to random verse pools or yesterday's verse (`dailyVersesRows[dailyVersesRows.length - 1]` / `_fallback` in `daily-verses.json`).
   - `isAcceptableVotdDate(pageDateIso, todayIso)` in `scripts/sync/dailySelector.mjs` must require `Boolean(pageDateIso) && pageDateIso >= todayIso`.
   - In `scripts/build/buildSite.mjs`, `#daily-verse-card` `data-date` must use the actual `todayVerseRow.verse_date` (or `""` when unavailable — never `todayIso` when `todayVerseRow` is missing).
   - `syncDailyCardsForTimezone()` in `public/assets/js/app.js` must fetch `daily-verses.json` with `{ cache: 'no-store' }`, never display yesterday's verse on date mismatch, and refresh via `initDailyAutoRefresh()` (`visibilitychange` + 60s interval).

3. **Desktop-Only CSS Tooltips & Edge Alignment**:
   - Keep `[data-tooltip]` rules scoped to `@media (hover: hover) and (pointer: fine) and (min-width: 1025px)`.
   - End-aligned controls inside `overflow: hidden` popovers, modals, code blocks, and header actions (`.drp-close-btn`, `.code-copy-btn`, `#site-modal-close`, `.header-actions [data-tooltip]`) must align inward via `inset-inline-end: 0; left: auto; right: auto;` so tooltips are never clipped.
