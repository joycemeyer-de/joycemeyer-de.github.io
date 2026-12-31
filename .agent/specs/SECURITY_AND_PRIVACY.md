# Security & Privacy Specification — `joycemeyer-de.github.io`

## Content Security Policy (CSP)
Every layout-rendered HTML page includes a strict `<meta http-equiv="Content-Security-Policy">` header restricting `default-src 'self'`, `script-src 'self'` (FOUC-prevention theme script is self-hosted in `/assets/js/theme-init.js` with zero `'unsafe-inline'` scripts), `style-src 'self'`, `style-src-elem 'self'` (blocking `<style>` tag injection), `style-src-attr 'unsafe-inline'` (for existing inline `style="..."` layout attributes), `font-src 'self'`, `img-src 'self' data:`, `frame-src https://www.youtube-nocookie.com`, `connect-src 'self'`, `base-uri 'self'`, and `form-action 'self'` (minimal `/s/<code>/` ShortLink redirect stubs use an inline `window.location.replace(...)` script with `<noscript><meta http-equiv="refresh" ...></noscript>`).

## XSS, URL & Input Validation
- All dynamic text is escaped via `escapeHtml()` before HTML rendering, and build-time external/data-driven `href` attributes are validated with `sanitizeSafeUrl()` (allowing only `https:`, `http:`, or relative `/` paths).
- `sanitizeTextToHtml()` strips raw HTML tags and converts plain URLs into safe labeled `<a>` buttons with `rel="noopener noreferrer"`.
- All SQLite queries use parameterized prepared statements (`db.prepare(...)`).
- MCP/API validation & CI integrity: `executeSearchContent`, `search_content`, and `resolveMcpCompareRange` (`mcp/src/core/tools.mjs`) validate `from`/`to` with `isValidIsoDate()` (returning `400 Bad Request` on invalid HTTP dates), `get_share_and_qr_links` validates external `http:`/`https:` URLs via `new URL()`, HTTP/Worker transports guard `new URL(...)` (`400`) and omit wildcard CORS (`*`) on authenticated `/mcp` routes (`MCP_BEARER_TOKEN`, configurable via `MCP_CORS_ORIGIN`), and `.github/workflows/verify-docs-examples.yml` verifies the `org.json` JAR download via SHA-256 checksum.

## Privacy & GDPR Controls
- **Zero Analytics:** No third-party tracking scripts or Google Fonts requests.
- **Cookie Consent Manager (`jmde_cookie_consent_v1`):** Granular toggles for Necessary, Functional, Analytics (disabled), and External Media (YouTube).
- **Two-Click YouTube Privacy Wall:** `youtube-nocookie.com` iframes are never rendered at build time and only load after explicit user consent.
