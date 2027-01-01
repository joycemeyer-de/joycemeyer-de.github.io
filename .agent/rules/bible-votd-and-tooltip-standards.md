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
   - `extractPrimaryVotdUsfmFromHtml(html)` must always parse the **first** `/bible/<id>/<USFM>` hero link on Bible.com (combining chapter-only hrefs like `ISA.43` with the `<title>` verse range `43:18-19`) and never skip it to match a secondary/past verse card further down the page.
   - `isAcceptableVotdDate(pageDateIso, todayIso)` in `scripts/sync/dailySelector.mjs` must require `Boolean(pageDateIso) && pageDateIso >= todayIso`.
   - In `scripts/build/buildSite.mjs`, `#daily-verse-card` `data-date` must use the actual `todayVerseRow.verse_date` (or `""` when unavailable — never `todayIso` when `todayVerseRow` is missing).
   - `syncDailyCardsForTimezone()` in `public/assets/js/app.js` must fetch `daily-verses.json` with `{ cache: 'no-store' }`, never display yesterday's verse on date mismatch, and refresh via `initDailyAutoRefresh()` (`visibilitychange` + 60s interval).

3. **Desktop-Only Centered CSS Tooltips**:
   - Keep `[data-tooltip]` rules scoped to `@media (hover: hover) and (pointer: fine) and (min-width: 1025px)`.
   - All `[data-tooltip]::after` tooltips must remain horizontally centered on their trigger element (`left: 50%; transform: translateX(-50%)`).
   - Popover containers (`.drp-popover`, `.book-popover`) must use `overflow: visible;` (with inner corner radii on `.drp-sidebar` / `.book-popover-head`) so centered tooltips on edge buttons such as `.drp-close-btn` are never clipped.
