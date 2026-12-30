# Security & Privacy Specification — `joycemeyer-de.github.io`

## Content Security Policy (CSP)
Every layout-rendered HTML page includes a strict `<meta http-equiv="Content-Security-Policy">` header restricting `default-src 'self'`, `script-src 'self'` (FOUC-prevention theme script is self-hosted in `/assets/js/theme-init.js` with zero `'unsafe-inline'` scripts), `style-src 'self' 'unsafe-inline'`, `font-src 'self'`, `img-src 'self' data:`, `frame-src https://www.youtube-nocookie.com`, `connect-src 'self'`, `base-uri 'self'`, and `form-action 'self'` (minimal `/s/<code>/` ShortLink redirect stubs use an inline `window.location.replace(...)` script with `<noscript><meta http-equiv="refresh" ...></noscript>`).

## XSS & SQL Injection Protection
- All dynamic text is escaped via `escapeHtml()` before HTML rendering.
- `sanitizeTextToHtml()` strips raw HTML tags and converts plain URLs into safe labeled `<a>` buttons with `rel="noopener noreferrer"`.
- All SQLite queries use parameterized prepared statements (`db.prepare(...)`).

## Privacy & GDPR Controls
- **Zero Analytics:** No third-party tracking scripts or Google Fonts requests.
- **Cookie Consent Manager (`jmde_cookie_consent_v1`):** Granular toggles for Necessary, Functional, Analytics (disabled), and External Media (YouTube).
- **Two-Click YouTube Privacy Wall:** `youtube-nocookie.com` iframes are never rendered at build time and only load after explicit user consent.
