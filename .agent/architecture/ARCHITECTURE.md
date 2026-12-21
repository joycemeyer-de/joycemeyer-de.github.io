# Static Site Generator Architecture — `joycemeyer-de.github.io`

## Pipeline Overview
```
joyce-meyer.de WP API + @JoyceMeyerDeutsch (RSS / Videos / Shorts)
        │
        ▼  (scripts/sync/runSync.mjs)
data/archive/{posts_archive.json, videos_archive.json} + data/de_resources.json
        │
        ▼  (SHA-256 dedup, XSS sanitize, German Bible parser, 9-category scorer)
data/joycemeyer.sqlite  (SQLite + FTS5 + 7-day daily windows)
        │
        ▼  (scripts/build/buildSite.mjs)
dist/  (Static HTML, CSS, JS, /data/*.json, /api/v1/*.json, sitemap.xml)
```

## Directory Structure
- `config/` — Site metadata (`site.json`), 9 German categories (`categories.json`), 66 German Bible books (`bible-books.json`), and Bible publisher permissions (`bible-permissions.json`).
- `db/` — `001_initial.sql` schema and `database.mjs` migration/seeding runner.
- `scripts/sync/` — Live fetcher + cached archive adapter (`sourceAdapter.mjs`), `resourcesSync.mjs`, `bibleParser.mjs`, `categorizer.mjs`, `dailySelector.mjs`, `textNormalizer.mjs`.
- `scripts/build/` — `templates.mjs`, `icons.mjs`, `shortLinks.mjs` (Base62 `/s/<code>/` + OG/Twitter cards), and `buildSite.mjs`.
- `public/` — Static CSS, client-side JS (`app.js`, `search.js`, `apiExplorer.js`), and image assets.
- `tests/` — End-to-end `node:test` suite (`pipeline.test.mjs`).
