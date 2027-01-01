# Testing & Quality Assurance — `joycemeyer-de.github.io`

## Automated Test Suite (`npm test`)
Uses Node.js built-in `node --test tests/*.test.mjs`:
1. **`textNormalizer`:** Verifies German lowercase, umlaut/ß folding (`ä->ae/a`, `ö->oe/o`, `ü->ue/u`, `ß->ss`), and German date formatting.
2. **`bibleParser`:** Verifies German Bible reference extraction (`Johannes 3,16`, `Psalm 68,6-7`, `1. Korinther 12,1-11`) and `bible.com/de/bible/...` URLs.
3. **`categorizer`:** Verifies metadata priority and weighted German keyword classification across all 9 categories.
4. **`sanitizeTextToHtml`:** Verifies XSS `<script>` stripping and official `joyce-meyer.de` link formatting.
5. **End-to-End Pipeline:** Runs SQLite migrations, idempotent sync, FTS5 search, strict Bible license gate (`licensed_text_local IS NULL`), 7-day daily engine (`Europe/Berlin`), and full static build verification (`index.html`, `404.html`, `sitemap.xml`, `robots.txt`, `.nojekyll`, `/api/v1/*.json`, `/resources/`, `/reading-plans/`, `/podcasts/`, `/ebooks/`, `/ratgeber/`, `/zeugnisse/`, `/tv-schedule/`).
6. **14-Language Docs, Video Enrichment & MCP Verification (`tests/docsExamples.test.mjs`, `scripts/ops/verifyDocsExamplesReal.mjs`, `tests/videoEnrichment.test.mjs`, `mcp/tests/tools.test.mjs`):** Validates all 9 API scenarios × 14 programming languages (126 panels, plus `npm run test:docs-real` executing real runtimes locally (`curl`/`jq`, JS, TS, Python, Swift, C#/.NET, Ruby) and 13 runtimes with `--strict` in `.github/workflows/verify-docs-examples.yml`), `002_video_ai_summary.sql` / `loadVideoEnrichmentMap('de')`, multi-verse & thin-space `bibleParser.mjs`, `daily_highlights_history.json` pinning, `autocorrect-words.json`, and `languageToolChecker.mjs` ignore rules, and default `HFA` translation + strict VOTD non-fallback checks (`20/20` site tests), plus all 9 MCP tool registrations, Vercel/HTTP handler, and Cloudflare Worker `initialize` flow (`npm --prefix mcp test`: `4/4`).
