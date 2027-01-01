# MCP Changelog

> Automatically updated from Git commits touching `mcp/` via `.github/workflows/auto-changelog.yml`.

## 2027-01-01

- fix: preserve book filter on search, remove duplicate DRP compare handler, clean up worker errors (`44c6c97`)

## 2026-12-31

- fix: harden security, validation, and workflow reliability (`40bc477`)
- fix(security): pin LanguageTool Docker digest and restrict authenticated MCP CORS (`a2e1044`)
- fix: harden MCP date/URL validation, sanitize jq dates, and sync *.md docs (`1ce93a7`)
- Harden MCP date validation, previewServer error handling, URL sanitization, and JAR checksum (`5609eec`)

## 2026-12-30

- fix: resolve code/security audit findings and sync *.md docs (`1e2e05b`)
- fix: resolve full code/security audit findings and sync all markdown docs (`ddf4fe3`)
- fix(de): scope /api/ date and limit/offset filters to supporting endpoints, update docs & MCP (`44dac85`)
- fix(de): fix jq slice on object endpoints, add stepper arrows, raise limit to 1-500, update docs (`58f43a8`)
- feat(de): add GET /api/v1/search URL query endpoint, filtered cURL/URL in explorer, and 14-lang date/limit docs (`350d527`)
- feat(de): add min/max limits (1-100) and offset to MCP/API, dateRange in meta.json, and update /docs/ (`7006b63`)
- docs(de): document Date Range Picker in README and MCP search_content params (`ffd1e7c`)
- feat(de): add date range, preset, and compare mode to MCP search_content (`90af8ee`)
- fix(security): harden workflows, MCP tools, modal URLs, and sync (`3524fdf`)

## 2026-12-28

- docs(mcp): update Zod badge to 4.6.7 (`d70325e`)
- security: harden URL sanitization, MCP auth/error handling, previewServer, and zod (`c5170d0`)

## 2026-12-27

- docs: document 3-tier Bible.com scraping, shared 00:00 fallback, and MCP timezone (`0b2f388`)
- fix(mcp): use Europe/Berlin date instead of UTC in get_daily_verse_and_inspiration (`37da85e`)

## 2026-12-26

- docs: polish README and mcp/README layout, tables, and quick navigation (`d88c7ea`)
- fix(mcp): use stateless StreamableHTTP in httpHandler and test initialize flow (`2c85d96`)
- docs(mcp): add cloud platform table with official URLs to mcp/README (`b9c09f3`)
- feat(mcp): add Cloudflare Workers WebStandard adapter, wrangler.toml, and docs (`5aba97e`)
- docs: add Vercel and Cloud PaaS badges to README and mcp/README (`74fa267`)
- feat(mcp): add Vercel serverless handler and PaaS HTTP deployment support (`284cc19`)

## 2026-12-25

- feat(docs,mcp): match QR PNG parameters to site style (512x512, qzone=2, #0b1324) (`4c12966`)
- feat(ui,docs): use layers icon for API & MCP & DOC pill and sync *.md docs (`81be916`)
- feat(mcp,docs): add get_archive_stats, list_categories_and_filter, and get_share_and_qr_links tools (`9524dc3`)
- docs: expand tech/language badges and remove status badge (`c3b7999`)
- docs: add for-the-badge Shields.io badges to README and mcp/README (`2ef48d7`)
- ci/mcp: add mcp/CHANGELOG.md auto-update workflow and MCP CI tests (`d0ec4a5`)
- mcp: add standalone per-project mcp/ server, developer notes, and README (`9210038`)
