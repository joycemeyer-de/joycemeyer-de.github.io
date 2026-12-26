# Public Static JSON API (`v1`) — `joycemeyer-de.github.io`

> **API Version:** `v1` (`1.0.0`)  
> **Hosting:** GitHub Pages CDN (static JSON files, zero runtime server, automatic CORS `*`)  
> **Interactive Live Tester:** `/api/` (badges: `Ready`, `Loading...`, `HTTP ... OK` / `ERROR`, `Connection error`)  
> **Developer Docs (14 Languages):** `/docs/`  
> **OpenAPI Specification:** `/api/v1/openapi.json`

## Endpoints (`GET`)

| Endpoint | Description |
| :--- | :--- |
| `/api/v1/meta.json` | API version, language (`de`), `readOnly: true`, generation timestamp, and content counts |
| `/api/v1/daily.json` | 7-day rolling Daily Inspiration and Verse of the Day windows |
| `/api/v1/devotionals.json` | German daily devotionals list |
| `/api/v1/posts.json` | German articles and reading plans list |
| `/api/v1/videos.json` | `@JoyceMeyerDeutsch` YouTube videos and Shorts |
| `/api/v1/categories.json` | 9 thematic German categories |
| `/api/v1/resources.json` | Official German reading plans, podcasts, books (`shop.joyce-meyer.de`), everyday guides (`Alltagsratgeber`), testimonies (`Zeugnisse`), and TV schedule |
| `/api/v1/bible/translations.json` | German Bible translations and license status |
| `/api/v1/bible/books.json` | 66 German Bible books with USFM codes |
| `/api/v1/shortlinks.json` | Deterministic Base62 short links (`/s/<code>/`) mapping to content, category, resource, and static routes |
| `/api/v1/search-index.json` | Normalized client search index |
| `/api/v1/openapi.json` | OpenAPI 3.1.0 specification |
| `/mcp/manifest.json` | Static MCP discovery manifest (paired with `/mcp/` setup guide and `512×512` QR PNG helpers with `qzone=2`, `#0b1324`) |
