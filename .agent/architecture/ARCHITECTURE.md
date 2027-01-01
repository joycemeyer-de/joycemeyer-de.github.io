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
- `.github/workflows/` — `sync-and-deploy.yml`, `ci.yml`, `auto-changelog.yml`, `cleanup-runs.yml`, `quarterly-languagetool.yml`, `verify-docs-examples.yml`.
- `config/` — Site metadata (`site.json`), 9 German categories (`categories.json`), 66 German Bible books (`bible-books.json`), Bible publisher permissions (`bible-permissions.json`), `autocorrect-words.json`, and `languagetool-ignore.json`.
- `db/` — `001_initial.sql`, `002_video_ai_summary.sql` migrations, and `database.mjs` migration/seeding runner.
- `scripts/sync/` — Live fetcher + cached archive adapter (`sourceAdapter.mjs`), `resourcesSync.mjs`, `bibleParser.mjs`, `categorizer.mjs`, `dailySelector.mjs`, `textNormalizer.mjs`, `languageToolChecker.mjs`, `runSync.mjs`.
- `scripts/build/` — `templates.mjs`, `icons.mjs`, `shortLinks.mjs` (Base62 `/s/<code>/` + OG/Twitter cards), `docsExamples.mjs`, `syntaxHighlight.mjs`, and `buildSite.mjs`.
- `scripts/ops/` — `updateReadme.mjs`, `updateChangelog.mjs`, `quarterlyLanguageToolAudit.mjs`, `verifyDocsExamplesReal.mjs`.
- `public/` — Static CSS, client-side JS (`filterKit.js`, `app.js`, `search.js`, `apiExplorer.js`, `theme-init.js`), and image assets.
- `mcp/` — Standalone 9-tool MCP server (`joycemeyer-de-mcp`: `stdio`, Vercel `api/mcp.mjs`, Cloudflare Workers `worker.mjs`, and PaaS `http.mjs` + `Procfile`).
- `tests/` — End-to-end `node:test` suite (`pipeline.test.mjs`, `docsExamples.test.mjs`, `videoEnrichment.test.mjs`).

## Categorization, Bible Parsing & Series Tagging
- **Weighted Categorizer (`scripts/sync/categorizer.mjs`):** Scores `title` (`+3`), `playlistTitle` (`+2`), and `description` (`+2`) or `body` (`+1`, no excerpt/body double-counting). Secondary tags use `Math.max(3, Math.min(6, topScore * 0.5))` for consistent multi-part series tagging.
- **Series Chips (`scripts/build/buildSite.mjs`):** Video detail pages render a clickable `badge-accent` playlist/series chip linking to `/search/?q=<playlistTitle>`, with `playlist_title` indexed in `search-index.json`.
- **Bible Reference Parser (`scripts/sync/bibleParser.mjs`):** Extracts both `Buch Kapitel,Vers` / `Buch Kapitel:Vers` and chapter-only citations (e.g., `1. Korinther 12`, `Sprüche 8`).
