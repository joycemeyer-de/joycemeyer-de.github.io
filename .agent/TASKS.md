# Task Checklist — `joycemeyer-de.github.io`

- [x] **Phase 1 — Repository & Configuration:** `package.json`, `config/site.json`, `config/categories.json`, `config/bible-permissions.json`, `config/bible-books.json` (66 German books).
- [x] **Phase 2 — Build-Time SQLite & FTS5:** `db/migrations/001_initial.sql`, `db/database.mjs` seeding German categories, Bible translations, and source attribution.
- [x] **Phase 3 — German Text & Bible Parsing:** `scripts/sync/textNormalizer.mjs` (umlaut/ß folding + German date formatting), `scripts/sync/bibleParser.mjs` (`Johannes 3,16`, `Psalm 68,6-7`).
- [x] **Phase 4 — Categorizer & Daily Engine:** `scripts/sync/categorizer.mjs` (9 weighted German categories), `scripts/sync/dailySelector.mjs` (7-day rolling `Europe/Berlin` window).
- [x] **Phase 5 — Official German Content Sync:** `scripts/sync/sourceAdapter.mjs` (`joyce-meyer.de` WP REST API + `@JoyceMeyerDeutsch` RSS/channel) & `scripts/sync/resourcesSync.mjs`.
- [x] **Phase 6 — Design System & Client JS:** `public/assets/css/styles.css` (Light/Dark Mode), `app.js`, `search.js`, `apiExplorer.js`.
- [x] **Phase 7 — Static Site Generator & API v1:** `scripts/build/templates.mjs`, `scripts/build/buildSite.mjs` generating HTML, `sitemap.xml`, `robots.txt`, and `/api/v1/*.json`.
- [x] **Phase 8 — Automated Verification & CI/CD:** `tests/pipeline.test.mjs` (`node:test`), `.github/workflows/ci.yml`, `.github/workflows/sync-and-deploy.yml`, `.github/workflows/auto-changelog.yml`.
- [x] **Phase 9 — 1:1 FA Design Parity & Automation Polish (v1.0.1):** Full FA UI parity, footer `DE`/`EN`/`FA` language switcher, Bible.com VOTD sync, separated `/podcasts/` & `/ebooks/`, YouTube boilerplate cleanup, English `README.md` + `scripts/ops/updateReadme.mjs`, and live GitHub Pages deployment (`https://joycemeyer-de.github.io/`).
- [x] **Phase 10 — Social ShortLinks & Open Graph:** Deterministic Base62 `/s/<code>/` redirect pages (`scripts/build/shortLinks.mjs`), `/api/v1/shortlinks.json`, Open Graph / Twitter Card metadata, and Social Share Bar (`public/assets/js/app.js`).
- [x] **Phase 11 — SEO, Bible Parser & Tagging Polish:** Google Search Console verification + `48×48` `/favicon.ico`, chapter-only Bible reference extraction (`bibleParser.mjs`), playlist-aware categorization (`categorizer.mjs`), and clickable video series chips (`buildSite.mjs`).
- [x] **Phase 12 — Resource Separation & Icon Fix:** Separate `Alltagsratgeber` (`/ratgeber/`), `Zeugnisse` (`/zeugnisse/`), and `Bücher` (`/ebooks/` via `shop.joyce-meyer.de`), update footer links (`templates.mjs`), and fix `/ratgeber/` icon to `fileText`.
- [x] **Phase 13 — QR Code, Content Cleanup & VOTD History:** Add offline QR code icon/modal/PNG export (`app.js`), contextual DE video summaries (`sourceAdapter.mjs`), Elementor CSS/JS/form stripping (`cleanPostBoilerplate`), persistent `data/archive/votd_history.json` (`dailySelector.mjs`), and live EN book count on `/about-joyce-meyer/`.
