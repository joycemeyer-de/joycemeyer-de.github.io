# Changelog

All notable changes to `joycemeyer-de.github.io` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

<!-- AUTO-CHANGELOG-ABOVE -->
<!-- AUTO-SYNC-START -->
## [Auto-Sync 2027-01-02] - 2027-01-02

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**3404** HTML pages, **1576** search index entries).
- Content snapshot: **701** devotionals, **15** articles & reading plans, **860** videos & Shorts (**816** videos + **44** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2027-01-02`.

## [Auto-Sync 2027-01-01] - 2027-01-01

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**3398** HTML pages, **1573** search index entries).
- Content snapshot: **700** devotionals, **15** articles & reading plans, **858** videos & Shorts (**814** videos + **44** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2027-01-01`.

## [Auto-Sync 2026-12-31] - 2026-12-31

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**3386** HTML pages, **1567** search index entries).
- Content snapshot: **699** devotionals, **14** articles & reading plans, **854** videos & Shorts (**811** videos + **43** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-31`.

## [Auto-Sync 2026-12-30] - 2026-12-30

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1425** HTML pages, **626** search index entries).
- Content snapshot: **310** devotionals, **14** articles & reading plans, **302** videos & Shorts (**235** videos + **67** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-30`.

## [Auto-Sync 2026-12-29] - 2026-12-29

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1414** HTML pages, **621** search index entries).
- Content snapshot: **309** devotionals, **14** articles & reading plans, **298** videos & Shorts (**233** videos + **65** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-29`.

## [Auto-Sync 2026-12-28] - 2026-12-28

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1406** HTML pages, **617** search index entries).
- Content snapshot: **308** devotionals, **14** articles & reading plans, **295** videos & Shorts (**232** videos + **63** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-28`.

## [Auto-Sync 2026-12-27] - 2026-12-27

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1396** HTML pages, **612** search index entries).
- Content snapshot: **307** devotionals, **14** articles & reading plans, **291** videos & Shorts (**230** videos + **61** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-27`.

## [Auto-Sync 2026-12-26] - 2026-12-26

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1385** HTML pages, **607** search index entries).
- Content snapshot: **306** devotionals, **14** articles & reading plans, **287** videos & Shorts (**228** videos + **59** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-26`.

## [Auto-Sync 2026-12-25] - 2026-12-25

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1379** HTML pages, **604** search index entries).
- Content snapshot: **305** devotionals, **14** articles & reading plans, **285** videos & Shorts (**227** videos + **58** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-25`.

## [Auto-Sync 2026-12-24] - 2026-12-24

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1371** HTML pages, **601** search index entries).
- Content snapshot: **304** devotionals, **14** articles & reading plans, **283** videos & Shorts (**226** videos + **57** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-24`.

## [Auto-Sync 2026-12-23] - 2026-12-23

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1349** HTML pages, **593** search index entries).
- Content snapshot: **303** devotionals, **14** articles & reading plans, **276** videos & Shorts (**223** videos + **53** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-23`.

## [Auto-Sync 2026-12-22] - 2026-12-22

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1343** HTML pages, **590** search index entries).
- Content snapshot: **302** devotionals, **14** articles & reading plans, **274** videos & Shorts (**222** videos + **52** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-22`.

## [Auto-Sync 2026-12-21] - 2026-12-21

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1333** HTML pages, **585** search index entries).
- Content snapshot: **301** devotionals, **14** articles & reading plans, **270** videos & Shorts (**220** videos + **50** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-21`.
<!-- AUTO-SYNC-END -->

## [1.0.0] - 2026-12-20

### Added
- **Documentation Suite (`.agent/` & `README.md`):** Added comprehensive English `README.md` with automated snapshot metrics (`scripts/ops/updateReadme.mjs`) and technical `.agent/` documentation across `.agent/architecture/` (`ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_SYSTEM.md`), `.agent/specs/` (`BIBLE_AND_COPYRIGHT.md`, `PUBLIC_API.md`, `SECURITY_AND_PRIVACY.md`, `SEO_AND_PERFORMANCE.md`), `.agent/ops/` (`AUTOMATION.md`, `TESTING.md`, `DEPLOYMENT.md`), `PLAN.md`, and `TASKS.md`.
- **Build-Time SQLite & FTS5 (`db/`):** Implemented 16-table normalized SQLite schema (`001_initial.sql`) with idempotent migrations, foreign keys, `content_fts`, and parameterized queries using Node.js native `node:sqlite`.
- **Automated Official German Content Sync (`scripts/sync/`):** Built live source adapter (`sourceAdapter.mjs`) fetching directly from `joyce-meyer.de` (`joyce_andacht`, `joyce_leseplan`), `@JoyceMeyerDeutsch` YouTube RSS, `/videos`, `/shorts`, and `/playlists` (577 total items: 300 devotionals, 14 reading plans/posts, 263 videos & Shorts), plus `resourcesSync.mjs` (reading plans, podcasts, ebooks, TV schedule), German umlaut/eszett normalizer (`textNormalizer.mjs`), German Bible reference extractor (`bibleParser.mjs`), weighted 9-category auto-categorizer, and 7-day rolling Daily Inspiration + official Bible.com Verse of the Day sync (`dailySelector.mjs`, `Europe/Berlin`).
- **German Static Site Generator (`scripts/build/` & `public/`):** Generated **722** static LTR HTML pages (`/` with Hero Grid & KPI tiles, `/devotionals/`, `/posts/`, `/videos/`, `/bible/` + 66 per-book pages, `/resources/`, `/reading-plans/`, `/podcasts/`, `/ebooks/`, `/audiobooks/`, `/audio/`, `/tv-schedule/`, `/airing-schedule/`, `/categories/`, `/search/`, `/about-joyce-meyer/` with editorial portrait & official German social links, `/about/`, `/copyright/`, `/privacy/`, `/cookies/`, `/imprint/`, `/contact/`, `404.html`, `sitemap.xml`, `robots.txt`, `.nojekyll`) with Light/Dark Mode, self-hosted `Inter-Variable.woff2` (`font-src 'self'`), inline SVG icons (`icons.mjs`, including `arrowRight`), accessible Video/Content/Bible Modals (16:9 YouTube player), Cookie Consent Banner, and Two-Click YouTube privacy wall.
- **Footer Language Switcher:** Added compact 3-column language switcher pills (`DE`, `EN`, `FA`) in `scripts/build/templates.mjs` and `public/assets/css/styles.css` linking between `joycemeyer-de.github.io`, `joycemeyer-en.github.io`, and `joycemeyer-fa.github.io`.
- **Official Social Channel Buttons & Drawer Live Search:** Added official German Joyce Meyer social channel links on video detail pages and enabled live-search autocomplete dropdown inside the mobile and tablet navigation drawer.
- **Public Read-Only Static JSON API (`v1.0.0`):** Added 11 versioned static JSON endpoints (`/api/v1/meta.json`, `daily.json`, `devotionals.json`, `posts.json`, `videos.json`, `categories.json`, `bible/translations.json`, `bible/books.json`, `resources.json`, `search-index.json`, `openapi.json`) and interactive Live API Explorer at `/api/`.
- **GitHub Actions CI/CD & Testing (`.github/workflows/`, `tests/`, `scripts/dev/`):** Added self-contained `sync-and-deploy.yml`, `ci.yml`, `auto-changelog.yml`, `scripts/ops/updateChangelog.mjs` (`npm run changelog`), `scripts/ops/updateReadme.mjs` (`npm run readme`), native `node:test` verification suite (`5/5` passing), and local preview server (`npm run preview`).

### Changed
- **100% Design & Component Parity with `joycemeyer-fa.github.io`:** Aligned `public/assets/css/styles.css`, `public/assets/js/app.js`, `public/assets/js/search.js`, and `scripts/build/buildSite.mjs` (section headers, Bible book grid with live `#bible-book-filter` and chapter buttons, resource subpages with breadcrumbs, unified modals, Two-Click YouTube privacy wall, and live `[data-live-stat]` counters).
- **Responsive Header & Navigation Breakpoints:** Standardized header container width to `1400px`, equalized primary navigation link sizing, set tablet header switch to `1280px`, and raised inline desktop search breakpoint to `1500px`.
- **German Resource Separation:** Cleaned `data/de_resources.json` and `scripts/sync/resourcesSync.mjs` so `/podcasts/` (3 items) and `/ebooks/` (9 everyday guides) are strictly separated without navigation duplicates, and decoded remaining `&#038;` HTML entities.
- **CI/CD Concurrency & Automated Archive Persistence:** Moved GitHub Actions concurrency to the job level and configured `contents: write` in `.github/workflows/sync-and-deploy.yml` to automatically commit and push updated `data/archive/*.json`, `data/de_resources.json`, and `README.md` snapshots on scheduled/manual runs (`[skip ci]`).

### Fixed
- **LTR Layout & Dropdowns:** Fixed `.filter-bar select` arrow positioning (`right 0.75rem center`), `.header-search-form .live-search-dropdown` alignment (`inset-inline-end: 0`), always-visible header search icon button, and `.books-grid` / `.book-tile` sizing (`minmax(195px, 1fr)`) to prevent text/badge overflow.
- **Mobile Modal & Cookie Banner Scrolling:** Fixed mobile modal and cookie banner scroll behavior using `dvh` viewport units and `touch-action: pan-y`.
- **Mobile & Safari Search Input Appearance:** Matched mobile and tablet search bar styling with desktop header search across Safari and Chrome.

### Updated
- **Project Documentation (`.agent/` & `README.md`):** Rewrote `README.md` in English for parity across all three repositories and updated `.agent/architecture/DESIGN_SYSTEM.md`, `.agent/ops/AUTOMATION.md`, and `.agent/TASKS.md`.

### Improved
- **Unified Custom Scrollbars:** Applied consistent custom thin scrollbars with rounded-corner track inset (`margin-block: 8px`, `scrollbar-gutter: stable`) and smooth touch scrolling (`touch-action: pan-y`) across `.live-search-dropdown`, `.mobile-drawer`, `.modal-body`, and `.cookie-banner`.

### Removed
- **Duplicate Resource Entries, Video Boilerplate & Native Button Background:** Removed duplicate navigation items from German podcasts/ebooks, stripped promo blocks, hashtags, and newsletter boilerplate from synced YouTube descriptions via `cleanVideoTitle()` / `cleanVideoDescription()`, and removed native browser button background artifacts on the mobile search submit button.

### Security
- **Zero-Tracking & Strict CSP Controls:** Enforced self-hosted fonts (`font-src 'self'`), XSS sanitization, parameterized SQLite queries, SHA-256 content deduplication, Bible publisher copyright gating (`LUT2017`, `NLB`, `NGU2011`, `HFA`), and Two-Click YouTube privacy wall (`youtube-nocookie.com` loaded only after consent).
