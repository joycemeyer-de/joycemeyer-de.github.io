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
  - Unified Developer Portal (`/api/`, `/mcp/`, `/docs/`): shared `.dev-breadcrumbs`, `.dev-portal-tabs`, `.docs-layout` with sticky `.docs-sidebar`, live `#docs-search-input` (`font-family: inherit`), full-width (`grid-template-columns: 1fr`) portal cards, compact icon-only `.code-tabs` (`2.35rem × 2.35rem`, `aria-label`/`title`/`.sr-only`) using flat monochrome [Devicon](https://devicon.dev/) SVGs (`DEVICON_PATHS`, `128×128`, `currentColor` at `20px`, plus `lang-curl`) in `scripts/build/icons.mjs`, and floating icon-only `.code-copy-btn` inside `.code-block-wrap`.
  - Search Date Range Picker (`/search/` & `/bible/<usfm>/`): `.drp-nav-selects .custom-select*` month/year dropdowns matching the site `.custom-select` component (light/dark/focus states), two-column `.book-popover` with chapter tile grid and compare mode, mobile modal popovers with inner scrolling, and icon-only `.btn-icon-reset` buttons.
  - Desktop-Only CSS Tooltips (`[data-tooltip]`): Styled tooltips shown only on pointer-capable desktop viewports (`@media (hover: hover) and (pointer: fine)` and hidden on `<= 1024px`), with `data-tooltip-pos="bottom"` for close/copy buttons and `data-tooltip-lang="fa"` using self-hosted `Vazirmatn` for the FA switcher tooltip.
  - CLS Stability: `html { scrollbar-gutter: stable; }`, matching `line-height: 1.4; min-height: 44px` on `.filter-bar select` and `.custom-select-trigger`, and reserved `min-height` on `#search-summary` (`1.5rem`) and `#search-results` (`520px`).

## Responsive CSS Rules (Desktop / Tablet / Mobile)
- **Desktop (`>= 1280px`):** Full horizontal nav (`>= 1280px`; inline header search `>= 1500px`), 2-column `.card-actions` / `.verse-actions` (`white-space: nowrap; font-size: 0.78rem`), `.share-actions-row` single-row (`Copy` + `Share` + 7 social/QR icons), and `.cookie-toast` `max-width: min(560px, calc(100vw - 3rem))`.
- **Landscape Tablet (`<= 1279px`):** Hamburger drawer active; `.cookie-toast` uses compact padding (`0.68rem 0.95rem`), `font-size: 0.8rem`, and `env(safe-area-inset-bottom)` offset.
- **Portrait Tablet (`<= 960px`):** `.hero-actions`, `.source-actions`, `.card-actions`, and `.verse-actions` stack 1-column with full-width buttons (`min-height: 44px`); `.filter-bar` uses a 2-column grid (`.search-input-wrap` full-width); `.share-actions-row` stays single-row on iPad mini (`641px–960px`); `.cookie-toast` caps at `max-width: min(520px, calc(100vw - 2rem))`.
- **Mobile (`<= 640px`):** `.filter-bar` stacks 1-column; `.share-actions-row` sets `display: contents` on direct `.share-shortlink-box` and `.share-buttons` children with `justify-content: space-between` so icon-only `Copy` & `Share` (`.share-btn-label { display: none; }`, `min-height: 0`) + 7 social/QR buttons form one equal-spaced row of circles (`clamp(1.72rem, 7.4vw, 2.3rem)`); `.share-short-url` scales via `clamp(0.66rem, 2.85vw, 0.88rem)`; `.pagination` uses `gap: 0.28rem` and `.page-link` compacts to `min-width: 32px; height: 34px; padding-inline: 0.5rem; font-size: 0.8rem` so prev, page numbers, and next buttons stay on one row; `.cookie-toast` spans full width (`0.73rem` text).
- **Cascade & Typography Rules:**
  - Always place `@media (max-width: 640px)` share overrides *after* base `.share-*` rules so base styles never override mobile rules.
  - Always set `font-family: inherit` on interactive `<button>` classes (`.page-link`, `.btn`) so they match `<a>` typography (`Inter`).
  - Keep `.share-bar > .share-buttons` (Official Channels) horizontal on all viewports (`display: contents` is scoped strictly to `.share-actions-row > ...`).
  - Keep `-webkit-tap-highlight-color: transparent` on `a, button, summary, [role="button"]` (preserving `:focus-visible` outlines) and deduplicate `.source-actions` buttons when `devotional_url` and `external_url` match.
