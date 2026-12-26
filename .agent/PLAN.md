# Master Development Plan — Joyce Meyer Deutsch (`joycemeyer-de.github.io`)

## 1. Vision & Scope
`joycemeyer-de.github.io` is an independent, zero-dependency, German-language (`lang="de"`, `dir="ltr"`) static web platform hosted on GitHub Pages. It synchronizes official German content directly from `joyce-meyer.de` and the official YouTube channel `@JoyceMeyerDeutsch` into a build-time SQLite database (`node:sqlite` + FTS5) and compiles fast static HTML pages and a read-only JSON API (`v1`).

## 2. Core Architectural Principles
- **100% Static & Zero Runtime Dependencies:** Built on Node.js >= 22.5 native `node:sqlite` and `node:test`. No external npm runtime packages, no always-on server, and no admin dashboard.
- **100% Authentic German Sources:** Devotionals and reading plans come directly from `https://www.joyce-meyer.de/wp-json/wp/v2/` (`joyce_andacht`, `joyce_leseplan`); videos and Shorts come from `@JoyceMeyerDeutsch` (`UCTMS7rn-M32wTp2pamzJxdQ`).
- **Strict Copyright & Bible License Governance:** Zero unlicensed full Bible text is stored or indexed. All Scripture references link directly to `bible.com/de/bible/{versionId}/{passage}`.
- **Privacy by Default:** Self-hosted editorial CSS, zero third-party analytics, Cookie Consent Manager, and Two-Click YouTube privacy wall (`youtube-nocookie.com`).

## 3. Target Content & Feature Set
- Home page with KPI strip, Daily Inspiration (*Impuls des Tages*), Verse of the Day (*Bibelvers des Tages*), latest devotionals, latest videos, and 9 thematic categories.
- Paginated sections for `/devotionals/`, `/videos/`, `/posts/`, plus canonical SEO detail pages.
- `/bible/` with Translation Selector (`LUT2017`, `NLB`, `NGU2011`, `HFA`) and all 66 German Bible books.
- `/resources/` hub with `/reading-plans/`, `/podcasts/`, `/ebooks/`, `/ratgeber/`, `/zeugnisse/`, and `/tv-schedule/`.
- `/search/` with German umlaut/eszett-tolerant matching and live header autocomplete dropdown.
- `/api/` Live API Explorer + `/api/v1/*.json` + OpenAPI 3.1 specification + `/docs/` 14-language Developer Docs.
- `/mcp/` static MCP Setup Hub + `/mcp/manifest.json` (see [MCP_INTEGRATION.md](./specs/MCP_INTEGRATION.md)) paired with standalone `mcp/` (`joycemeyer-de-mcp`, `stdio`, Vercel, Cloudflare Workers, and Node.js/Container PaaS).
