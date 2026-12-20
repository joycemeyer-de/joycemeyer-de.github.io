# Design System — `joycemeyer-de.github.io`

## Visual Identity
- **Layout:** Left-to-Right (`lang="de" dir="ltr"`) using CSS Logical Properties (`margin-inline`, `padding-inline`, `inset-inline`).
- **Color Modes:** Warm editorial Light Mode (`#faf8f5` background, `#1d5b79` primary, `#a66c1e` accent) and Dark Mode (`#0f1722` background, `#59b4d8` primary, `#e5b25d` accent), persisted in `localStorage` under `jmde_theme_v1`.
- **Typography:** Clean system/editorial sans-serif stack (`'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif`) with zero external Google Fonts requests.
- **Components:**
  - Sticky header with live autocomplete search dropdown (`[data-live-search-input]`) and mobile drawer.
  - KPI Hero strip, Daily Inspiration & Verse of the Day cards, responsive content cards.
  - Unified accessible modal (`site-modal-backdrop`) with `Escape` closing, focus trapping, and instant YouTube iframe teardown.
  - Two-Click YouTube privacy wall (`youtube-nocookie.com`) and GDPR Cookie Consent Banner (`jmde_cookie_consent_v1`).
  - Header (`max-width: min(1400px, 100%)`, desktop nav `>= 1280px`, inline search `>= 1500px`), Mobile/Tablet Drawer with desktop-style `.mobile-search-form` + live autocomplete, footer `DE` / `EN` / `FA` language switcher, official channel buttons on video pages, `dvh` mobile-safe modal scrolling, and unified thin custom scrollbars.
