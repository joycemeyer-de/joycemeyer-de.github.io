# Changelog

All notable changes to `joycemeyer-de.github.io` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

<!-- AUTO-CHANGELOG-ABOVE -->
## [Commits] - 2027-01-02

- `a06dc06` – Merge pull request #375 from joycemeyer-de/docs/english-only-comments-rule
- `43da36b` – docs: add English-only code comments rule
- `24b8d04` – Merge pull request #374 from joycemeyer-de/docs/english-apiexplorer-comment
- `ca1cb5e` – Translate apiExplorer.js header comment to English
- `bad14c4` – Merge pull request #373 from joycemeyer-de/fix/audit-yoy-duplicates-and-bibleparser
- `9c35e6d` – Fix YoY comparison year, remove duplicate code, and align bibleParser keys
- `77772a8` – Merge pull request #372 from joycemeyer-de/docs/ai-autocorrect-readme-and-ops
- `6b5c817` – docs: document AI content autocorrect cache and word fixes in README and ops docs
- `ee8b6e7` – Merge pull request #371 from joycemeyer-de/feat/ai-autocorrect-sync
- `f9e10a6` – Integrate JoyceMeyerAPI AI content autocorrect cache and word fixes
- `a8029ab` – Merge pull request #370 from joycemeyer-de/docs/votd-scraping-and-cron-update
- `7986c51` – docs: document VOTD HTML hero scraping fallback and updated cron schedule
- `7ee12b8` – Merge pull request #369 from joycemeyer-de/feat/votd-html-hero-scraping
- `1a27ca2` – Add link-independent HTML hero scraping fallback for Bible.com VOTD
- `9ab548b` – Merge pull request #368 from joycemeyer-de/fix/votd-chapter-link-fallback
- `0fd3cd2` – Fix VOTD HTML/Markdown verse link extraction and add 2027-01-02 entry

## [Commits] - 2027-01-01

- `e6db643` – Merge pull request #367 from joycemeyer-de/docs/live-search-and-filterkit-rules
- `ff1b102` – docs: document scoped live search, footer wrapping, and drpApi scope rules
- `e442b6b` – Merge pull request #366 from joycemeyer-de/fix/live-search-footer-wrap
- `d0dbf1a` – Prevent live-search footer count from splitting across lines
- `a976c9f` – Merge pull request #365 from joycemeyer-de/fix/search-live-filter-scope
- `2e3d083` – Fix live search dropdown filter scope on /search/
- `6b6118f` – Merge pull request #364 from joycemeyer-de/fix/live-search-and-search-drp-years
- `f692d5c` – fix: remove stale syncSectionMinYear in live search and destructure undatedMatched item in search.js
- `b3f9ffb` – Merge pull request #363 from joycemeyer-de/docs/sync-filterkit-and-automation
- `ccfd03d` – docs: document filterKit.js, scoped DRP years, and SHA-pinned workflows
- `a028041` – Merge pull request #362 from joycemeyer-de/feat/shared-filter-kit-component
- `0c4b041` – feat: extract reusable filterKit.js component library and refactor section filter
- `efbada4` – Merge pull request #361 from joycemeyer-de/fix/bible-and-search-drp-scoped-years
- `e549056` – fix: scope /bible/ and /search/ date picker years and calendar dots to active filters
- `a027825` – Merge pull request #360 from joycemeyer-de/fix/section-drp-scoped-years-and-dots
- `d41296d` – fix: scope section date picker years and calendar dots to active filters
- `a977118` – Merge pull request #359 from joycemeyer-de/fix/section-drp-custom-selects-and-years
- `173f804` – fix: initialize custom selects and full year range in section date picker
- `9de3cf7` – Merge pull request #358 from joycemeyer-de/fix/section-filter-dropdowns-and-reset
- `797abd1` – fix: restore resolveCompareRange in initSectionFilter, fix category reset, add section select icons
- `d09523d` – Merge pull request #352 from joycemeyer-de/ci/pin-github-actions-sha
- `1dc21e7` – ci: pin GitHub Actions to verified commit SHAs and add Dependabot
- `94ee793` – Merge pull request #351 from joycemeyer-de/fix/audit-search-drp-and-worker
- `44c6c97` – fix: preserve book filter on search, remove duplicate DRP compare handler, clean up worker errors
- `f3f6da9` – Merge pull request #350 from joycemeyer-de/docs/sync-test-counts-and-rules-index
- `6fa0f2d` – docs: update test counts and .agent rules index in README and TESTING
- `e073f00` – Merge pull request #349 from joycemeyer-de/docs/update-ui-animation-docs
- `159d621` – docs: document Lordicon-style icon-only button animations and portal UI polish
- `33667f1` – Merge pull request #348 from joycemeyer-de/feat/lordicon-icon-only-animations
- `87bf38d` – Use Lordicon-style icon-only button animations without button box effects
- `9df3d27` – Merge pull request #347 from joycemeyer-de/fix/copy-btn-hover-jump-and-card-dropdown-zindex
- `d528a43` – Prevent .code-copy-btn position jump on hover and lift .prose-card/.card with open dropdowns
- `2ecae4f` – Merge pull request #346 from joycemeyer-de/fix/api-label-copy-tooltip-uniform-buttons
- `c95169d` – Rename API v1 tab/breadcrumb to API, shorten Copy tooltip, fix .code-tab tooltip z-index, and unify button press animation
- `097d7e0` – Merge pull request #345 from joycemeyer-de/feat/tab-and-panel-animations
- `dfc6053` – Add smooth tab press, icon micro-animations, and below-tab panel entrance transitions
- `1f0dbf9` – Merge pull request #344 from joycemeyer-de/feat/button-icons-and-micro-animations
- `fcdc043` – Add fitting icons to all buttons and tailored per-icon micro-animations
- `57beec4` – Merge pull request #343 from joycemeyer-de/docs/update-design-system-and-ui-rules
- `3b7d132` – Update DESIGN_SYSTEM.md and theme-and-ui-animations.md for Reading Mode and UI animations
- `6157ba2` – Merge pull request #342 from joycemeyer-de/feat/universal-button-press-animation
- `7cc0bcd` – Add tactile button press and hover animations for Desktop, Tablet, and Mobile
- `b55e3d4` – Merge pull request #341 from joycemeyer-de/fix/reset-button-default-sort-and-clear
- `ab11c0d` – Hide reset button when search input is cleared and default sort is active
- `2987569` – Merge pull request #340 from joycemeyer-de/fix/bible-hide-empty-testament-headings
- `5f66afa` – Hide empty Testament headings when filtering Bible books on /bible/
- `7bd0899` – Merge pull request #339 from joycemeyer-de/fix/auto-close-sibling-dropdowns
- `d20168f` – Auto-close sibling dropdowns and popovers when opening another
- `7c266cb` – Merge pull request #338 from joycemeyer-de/fix/section-filter-fulltext-and-live-count
- `715b9e8` – Fix section filter full-text matching (dNorm) and live dropdown result counts
- `8c24795` – Merge pull request #337 from joycemeyer-de/feat/unify-smooth-theme-easing
- `b6d43fb` – Unify all UI animations with theme-toggle easing and spring micro-interactions
- `9120078` – Merge pull request #336 from joycemeyer-de/fix/smooth-filter-and-reset-animations
- `b326a90` – Improve exact-height filter collapse animation and reset button transitions
- `9940af6` – Merge pull request #335 from joycemeyer-de/fix/filter-animations-dropdown-zindex
- `aa5a3ab` – Fix dropdown stacking over cards, animate filter/reset buttons, sync VOTD ROM.12.2
- `e76afa7` – Merge pull request #334 from joycemeyer-de/feat/reading-mode-theme
- `5455db5` – Add Reading Mode (pure black #000000) theme, rules, and docs
- `5f08580` – Merge pull request #333 from joycemeyer-de/feat/cookie-theme-animations
- `9cb7e5b` – Add bottom-to-top cookie banner animation and circular wave theme toggle
- `da50a23` – Merge pull request #332 from joycemeyer-de/feat/smooth-ui-animations
- `1ecc56b` – Add centralized smooth open/close UI animations for modals, popovers, dropdowns, filter panels, and drawer
- `f44b4a3` – Merge pull request #331 from joycemeyer-de/docs/readme-book-dropdown-empty-state
- `6bec0fa` – Document Bible book dropdowns, empty-book states, and placeholder sync in README
- `e913bb5` – Merge pull request #330 from joycemeyer-de/feat/bible-filter-placeholder-sync
- `2f7fa2a` – Sync /bible/ search placeholder book names with selected translation
- `696c160` – Merge pull request #329 from joycemeyer-de/fix/empty-bible-books-and-search-type
- `1bacce5` – Disable empty Bible books across sections/bible and keep book picker visible on /search/ without Bible type
- `8bf43cb` – Merge pull request #328 from joycemeyer-de/feat/section-book-picker-devotionals-posts
- `f4284c2` – Enable Bible book dropdown on /devotionals/ and /posts/ like /videos/
- `e7b51fb` – Merge pull request #327 from joycemeyer-de/fix/videos-remove-bible-type-keep-books
- `87505a6` – Remove Bible from /videos/ type dropdown while keeping Bible books dropdown visible
- `06fc193` – Merge pull request #326 from joycemeyer-de/docs/sync-readme-bible-spec
- `be5af5f` – Update README and BIBLE_AND_COPYRIGHT.md for HFA default and VOTD parser
- `a269362` – Merge pull request #325 from joycemeyer-de/docs/strengthen-votd-agent-rules
- `6683f08` – Strengthen .agent rules for Bible.com VOTD parsing and regression tests
- `ee6fd5f` – chore(audit): update quarterly LanguageTool cache [skip ci]
- `dd6c8d7` – Merge pull request #324 from joycemeyer-de/fix/biblecom-primary-votd-parser
- `dd25237` – Parse primary Bible.com VOTD hero link first (fix ISA.43.18-19)
- `f12f811` – Merge pull request #323 from joycemeyer-de/fix/center-tooltips-overflow
- `10ee7c9` – Center all tooltips and allow popover overflow for edge buttons
- `8ffd57e` – Merge pull request #322 from joycemeyer-de/docs/agent-bible-votd-tooltip-rules
- `f78762c` – Add .agent rules for HFA default, VOTD integrity, and tooltip alignment
- `07dcf40` – Merge pull request #321 from joycemeyer-de/fix/tooltips-votd-default-hfa
- `87ef943` – Fix tooltip clipping, daily verse date/cache logic, and set HFA default
- `9e201d2` – Merge pull request #319 from joycemeyer-de/fix/book-tr-btn-center
- `f8923f9` – Center text inside .book-tr-btn translation pills
- `071e1d0` – Merge pull request #317 from joycemeyer-de/fix/book-popover-translation-click
- `32833d2` – Fix translation pill clicks inside book popovers (capture phase)
- `7e17563` – Merge pull request #315 from joycemeyer-de/feat/book-popover-translation-switcher
- `f198bbf` – Add translation selector pills inside book popovers and sync bible-books.json aliases
- `642069c` – Merge pull request #313 from joycemeyer-de/feat/bible-translation-book-names
- `1448dcc` – Update /bible/ book names dynamically per selected Bible.com translation

## [Commits] - 2026-12-31

- `a27100e` – Merge pull request #311 from joycemeyer-de/fix/bible-books-json-parity
- `13d0f6c` – Use canonical bible-books.json name (Psalmen) for all PSA citations
- `4d57883` – Merge pull request #309 from joycemeyer-de/docs/update-section-filters-readme
- `eb34fa6` – Document collapsible section filters and faceted Bible picker in README.md
- `4185ffb` – Merge pull request #307 from joycemeyer-de/fix/bible-psalm-citation-autocorrect
- `e46a86f` – Use singular Psalm for PSA citations and autocorrect
- `d386c04` – Merge pull request #305 from joycemeyer-de/feat/faceted-bible-book-availability
- `a6ef85c` – Dynamically disable empty Bible books and chapters based on active filters
- `1d95d51` – Merge pull request #303 from joycemeyer-de/fix/sync-all-live-search-filters
- `b74f71e` – Sync live-search dropdown with active filters on /search/ and /bible/&lt;usfm&gt;/
- `43ee4f7` – Merge pull request #301 from joycemeyer-de/fix/section-live-search-count
- `ab539fc` – Sync section live-search dropdown count and items with active filters
- `5c4c6f3` – Merge pull request #299 from joycemeyer-de/feat/section-date-compare
- `505ef72` – Add comparison mode to section date range picker
- `cf22d9d` – Merge pull request #297 from joycemeyer-de/feat/section-bible-live-search
- `1622d40` – Align section filter button right, add Bible book picker and scoped live search
- `a5dd40e` – Merge pull request #295 from joycemeyer-de/fix/section-filter-date-popover
- `6a6f475` – Fix section filter date picker alignment and hidden count badge
- `fe91337` – Merge pull request #293 from joycemeyer-de/feat/section-collapsible-filters
- `dfcd8a6` – Add collapsible section filters on /devotionals/, /videos/, and /posts/
- `f5726a9` – Merge pull request #291 from joycemeyer-de/feat/bible-pagination
- `b4ce1be` – feat(bible): add 12-per-page pagination to /bible/&lt;usfm&gt;/ matching /videos/
- `52ca2b5` – Merge pull request #289 from joycemeyer-de/fix/search-shorts-and-cards
- `62a1ec5` – fix(search): classify #shorts as short only and align /search/ cards with /bible/&lt;usfm&gt;/
- `25c9fe6` – Merge pull request #287 from joycemeyer-de/fix/bible-search-count-and-stay
- `8c121ce` – fix(bible): include ai_summary in search-index and keep /bible/&lt;usfm&gt;/ live-search footer on page
- `cb741b2` – Merge pull request #285 from joycemeyer-de/docs/sync-agent-docs
- `aacf2b3` – docs: sync SECURITY_AND_PRIVACY, AUTOMATION, and DESIGN_SYSTEM with latest changes
- `2c121e4` – Merge pull request #284 from joycemeyer-de/feat/dynamic-theme-tooltip
- `b63fd06` – feat(ui): show dynamic Hellmodus/Dunkelmodus tooltip on theme toggle
- `b924dc2` – Merge pull request #282 from joycemeyer-de/feat/theme-tooltip-design-wechseln
- `749ac1d` – feat(ui): update DE theme-toggle tooltip to Design wechseln
- `ba9b394` – Merge pull request #280 from joycemeyer-de/fix/shorten-theme-tooltip
- `a0bae7e` – fix(ui): shorten DE theme-toggle tooltip to Design
- `2176fa2` – Merge pull request #278 from joycemeyer-de/fix/center-all-tooltips
- `84c8348` – fix(css): center all desktop tooltips on their trigger elements
- `15c63e0` – Merge pull request #276 from joycemeyer-de/feat/modal-intro-subtitle
- `038a99c` – feat(ui): move intro text into developer modal subtitle
- `e8794e7` – Merge pull request #274 from joycemeyer-de/feat/modal-subtitle
- `7a57637` – feat(ui): add API & MCP & DOC subtitle to developer modal header
- `63d26dc` – Merge pull request #272 from joycemeyer-de/feat/developer-modal-copy
- `0026fa9` – feat(ui): update developer modal title, intro, and card copy
- `cca6794` – Merge pull request #270 from joycemeyer-de/feat/portal-labels-and-modal-layout
- `82ddb2a` – feat(ui): update developer footer labels and make modal cards full-width
- `ba1dc27` – Merge pull request #268 from joycemeyer-de/fix/security-and-code-quality
- `40bc477` – fix: harden security, validation, and workflow reliability
- `05bcde9` – Merge pull request #266 from joycemeyer-de/fix/center-tag-badges
- `d38e151` – fix(css): center numbers inside .book-group-count badges
- `ca2c0da` – Merge pull request #265 from joycemeyer-de/fix/bible-card-search-parity
- `3ad5fc3` – fix(bible): align /bible/&lt;usfm&gt;/ data-search index and query normalization with live search
- `bcaf3fe` – Merge pull request #264 from joycemeyer-de/fix/pin-languagetool-and-mcp-cors
- `a2e1044` – fix(security): pin LanguageTool Docker digest and restrict authenticated MCP CORS
- `34a58a5` – Merge pull request #263 from joycemeyer-de/fix/security-audit-and-docs-sync
- `1ce93a7` – fix: harden MCP date/URL validation, sanitize jq dates, and sync *.md docs
- `b5a8765` – Merge pull request #262 from joycemeyer-de/docs/sync-agent-specs-and-design
- `bf869d5` – Sync SECURITY_AND_PRIVACY.md and DESIGN_SYSTEM.md with latest CSP and UI updates
- `df19f20` – Merge pull request #260 from joycemeyer-de/docs/back-to-top-smooth-rule
- `3030e67` – Include smooth Back-to-Top button scroll in .agent rule
- `48e86fb` – Merge pull request #258 from joycemeyer-de/docs/smooth-progress-bar-rule
- `e035685` – Include smooth reading progress bar transition in .agent rule
- `5ac585f` – Merge pull request #256 from joycemeyer-de/docs/smooth-scroll-rule
- `8ead771` – Add smooth in-page anchor scrolling and progress sync rule to .agent
- `3453a9a` – Merge pull request #254 from joycemeyer-de/fix/smooth-anchor-scroll-and-progress
- `df809b8` – Enable smooth anchor scrolling on click and sync reading progress on Docs filter
- `e23ce16` – Merge pull request #252 from joycemeyer-de/fix/docs-search-tag-spacing
- `a884f70` – Add spacing between Docs search input and count badge
- `f7b8fe9` – Merge pull request #250 from joycemeyer-de/feat/library-plugzap-icons-everywhere
- `51f4a49` – Use library icon for Docs, plugZap for API everywhere, and widen Docs sidebar
- `febbc7c` – Merge pull request #248 from joycemeyer-de/feat/docs-sidebar-circular-icons-subtitles
- `56dfb86` – Use circular icon badges and 2-line title/subtitle layout in Docs sidebar
- `b41ca82` – Merge pull request #246 from joycemeyer-de/feat/portal-braces-plugzap-and-docs-icons
- `dd0fd9d` – Use braces for API/Docs dropdowns, plugZap for API v1 tab, and match Docs sidebar icons
- `87e585d` – Merge pull request #244 from joycemeyer-de/feat/docs-lucide-sidebar-icons
- `8bb72b7` – Use Lucide-style chapter icons in Docs sidebar
- `828d94e` – Merge pull request #242 from joycemeyer-de/feat/docs-sidebar-icons-and-count-tag
- `ff8040c` – Use bible icon for daily.json, add Docs sidebar icons, and style search count as tag
- `c442467` – Merge pull request #240 from joycemeyer-de/fix/mobile-codeblock-scroll-and-daily-verse-icon
- `2a57e2e` – Improve mobile/tablet codeblock inner scroll, update rules, and use bible icon for daily verse
- `05e13b2` – Merge pull request #238 from joycemeyer-de/feat/api-docs-dropdown-option-icons
- `545a306` – Add per-option icons to API endpoint and Docs example dropdowns
- `216b121` – Merge pull request #236 from joycemeyer-de/fix/csp-codeblock-scroll-and-api-dropdown-icons
- `5dc590a` – Harden CSP style-src, add codeblock inner scroll, and add API/Docs dropdown icons
- `a3c0866` – Merge pull request #234 from joycemeyer-de/fix/security-and-error-handling
- `5609eec` – Harden MCP date validation, previewServer error handling, URL sanitization, and JAR checksum
- `9249fe9` – Merge pull request #232 from joycemeyer-de/fix/chapter-button-hidden-css
- `fa400d6` – Ensure hidden chapter buttons respect [hidden] display:none
- `142fab0` – Merge pull request #230 from joycemeyer-de/docs/inner-scroll-and-tooltip-rules
- `30a4ca8` – Add inner scroll, modal, cookie toast, and tooltip rules to .agent
- `e914586` – Merge pull request #228 from joycemeyer-de/fix/tooltip-font-and-bible-live-search
- `f5c8a42` – Ensure tooltip font consistency and scope Bible live search to current book
- `bc3fa28` – Merge pull request #226 from joycemeyer-de/docs/cls-prevention-rule
- `1864f70` – Add CLS and scroll stability rule to .agent/rules
- `f77ddf7` – Merge pull request #224 from joycemeyer-de/fix/layout-shift-stability
- `6c2e75c` – Prevent layout shifts on load and update design/performance docs
- `df5d1e4` – Merge pull request #222 from joycemeyer-de/feat/vazirmatn-fa-tooltip-font
- `1b2311f` – Use self-hosted Vazirmatn font for FA language tooltip
- `5d36797` – Merge pull request #220 from joycemeyer-de/fix/tooltip-downward-position
- `b1a601b` – Open close and copy button tooltips downward to avoid container clipping
- `10beeb1` – Merge pull request #218 from joycemeyer-de/feat/icon-button-desktop-tooltips
- `8a255ad` – Add desktop-only CSS tooltips to header, modal, back-to-top, and popover close buttons
- `559c0a2` – Merge pull request #216 from joycemeyer-de/fix/mobile-tablet-filter-buttons-inline
- `2ff09ee` – Keep Search and Reset buttons side-by-side on mobile and tablet
- `9e99734` – Merge pull request #214 from joycemeyer-de/feat/desktop-only-css-tooltips
- `c9ca6bb` – Use desktop-only CSS tooltips across all title elements
- `ab4440b` – Merge pull request #212 from joycemeyer-de/feat/reset-icon-tooltip
- `97eebbc` – Add styled hover/focus tooltip to icon-only reset buttons
- `2eb8963` – Merge pull request #210 from joycemeyer-de/docs/no-asset-version-query-rule
- `a772424` – Document rule against ?v= cache-busting query strings on static assets
- `29de8b3` – Merge pull request #208 from joycemeyer-de/feat/live-search-gray-clear-and-icon-reset
- `ac62aaa` – Add live search dropdown on Bible pages, gray search cancel icon, and icon-only reset button
- `950eb89` – Merge pull request #206 from joycemeyer-de/fix/remove-asset-version-query
- `9a6e4be` – Remove ?v= cache-busting query strings from CSS and JS asset URLs
- `3174959` – Merge pull request #204 from joycemeyer-de/feat/mobile-two-col-books-and-sticky-headings
- `423171c` – Use 2-column mobile grid for Bible books and restore sticky OT/NT headings
- `2ff9973` – Merge pull request #202 from joycemeyer-de/fix/css-cache-bust-and-heading-overlap
- `600fd9e` – Bump styles.css cache version and fix sticky heading overlap in book popover
- `6556818` – Merge pull request #200 from joycemeyer-de/fix/mobile-popover-modal-scroll
- `c1e6045` – Improve mobile modal layout and inner scrolling for date and book popovers
- `fa0c8bc` – Merge pull request #198 from joycemeyer-de/feat/bible-compare-mode
- `1911610` – Add compare mode and compare banner to Bible book date range picker
- `d8af625` – Merge pull request #196 from joycemeyer-de/feat/bible-chapter-grid-popover
- `859f585` – Use chapter tile grid in right pane of Bible book popover
- `8e6de83` – Merge pull request #194 from joycemeyer-de/feat/bible-two-col-verse-popover
- `214d98c` – Use two-column book-popover layout for Bible verse picker with inactive other books
- `9b1c56d` – Merge pull request #192 from joycemeyer-de/feat/search-drp-and-title-sort
- `8408918` – Use shared date range picker on Bible pages and add Title A-Z/Z-A sort
- `6f41567` – Merge pull request #190 from joycemeyer-de/fix/btn-css-brace-syntax
- `275832a` – Fix stray closing brace inside .btn CSS rule
- `a5bc92f` – Merge pull request #188 from joycemeyer-de/feat/bible-book-search-parity
- `b78ffbf` – Align Bible book filter UI and controls with global search
- `b90dfca` – Merge pull request #186 from joycemeyer-de/fix/search-custom-select-sync-on-load
- `661a8c8` – fix(search): sync custom-select triggers and icons on page load with URL params
- `40fc50f` – Merge pull request #184 from joycemeyer-de/feat/bible-book-topic-filter-and-search-style
- `1053074` – feat(bible): add topic filter and match /search/ filter bar style on /bible/&lt;book&gt;/
- `b3009ad` – Merge pull request #182 from joycemeyer-de/feat/lucide-list-filter-and-sort-icons
- `59affcc` – feat(ui): use Lucide list-filter for Relevance and arrow-down-wide-narrow for general sort
- `0e87a86` – Merge pull request #180 from joycemeyer-de/feat/relevance-arrow-up-down-icon
- `0b5b793` – feat(ui): use arrow-up-down icon for Relevance sort option
- `71bef4b` – Merge pull request #178 from joycemeyer-de/feat/shorts-and-relevance-icons
- `2628f1d` – feat(ui): use YouTube Shorts and target Relevance icons in dropdowns
- `b4639f8` – Merge pull request #176 from joycemeyer-de/fix/custom-select-trigger-icon-sync
- `5a82ee0` – fix(ui): sync .select-icon-wrap trigger icon with selected option
- `dedfb16` – Merge pull request #174 from joycemeyer-de/feat/category-and-sort-option-icons
- `f04e46b` – feat(ui): use /categories/ icons for topic options and distinct sort icons
- `43b8fb7` – Merge pull request #172 from joycemeyer-de/feat/custom-select-option-icons
- `f263957` – feat(ui): add contextual icons to custom-select dropdown options
- `05f2fcb` – Merge pull request #170 from joycemeyer-de/fix/custom-select-icon-padding
- `36048fa` – fix(css): apply icon padding and flex sizing to .custom-select-trigger
- `dcdbb41` – Merge pull request #168 from joycemeyer-de/fix/select-icon-padding-and-bible-layout
- `35adfa9` – fix(search,bible): fix select icon padding and match /search/ layout on /bible/
- `4295841` – Merge pull request #166 from joycemeyer-de/feat/filter-icons-and-verse-popover
- `e049144` – feat(search,bible): add filter icons, dropdown spacing, and searchable verse popover
- `c8af709` – Merge pull request #164 from joycemeyer-de/style/book-popover-ot-nt-headers
- `9b15a75` – style(search): redesign OT/NT group headers as sticky accent pills
- `b5e05e4` – Merge pull request #162 from joycemeyer-de/feat/book-popover-ot-nt-divider
- `d6728cf` – feat(search): separate Old Testament (39) and New Testament (27) with divider line
- `7905d13` – Merge pull request #160 from joycemeyer-de/feat/book-chapter-count-badges
- `95ed0bd` – feat(search): show content count badges on Bible chapter buttons
- `7464d1d` – Merge pull request #158 from joycemeyer-de/fix/book-popover-two-column-chapters
- `1967c76` – fix(search): two-column Bible book + chapter popover with top search bar
- `01c847d` – Merge pull request #156 from joycemeyer-de/feat/search-bible-book-popover
- `b6ce46c` – feat(search): move Bible book picker next to date picker with searchable popover
- `b3efcd9` – Merge pull request #154 from joycemeyer-de/fix/search-type-bible-linked-content
- `4e2b6ba` – fix(search): filter verse-linked content when type=bible is selected
- `36c53d0` – Merge pull request #152 from joycemeyer-de/feat/search-type-bible
- `00ef21a` – feat(search): include Bible books as searchable type (bible) on /search/
- `0f43ccd` – Merge pull request #150 from joycemeyer-de/feat/search-bible-book-filter-and-input-fix
- `f65d16b` – feat(search,bible): add Bible book filter to /search/ and fix /bible/ filter input styling
- `51d6f3d` – Merge pull request #148 from joycemeyer-de/feat/bible-book-verse-filter
- `3187e01` – feat(bible): add verse, type, keyword filter and sort bar to /bible/&lt;book&gt;/ pages
- `454452c` – Merge pull request #146 from joycemeyer-de/fix/badge-centering
- `0f55367` – fix(css): center .badge and .badge-accent text vertically and horizontally

## [Commits] - 2026-12-30

- `89a84ff` – Merge pull request #144 from joycemeyer-de/fix/hero-video-button-no-count
- `9ea2d04` – ui: remove video count from hero Watch Videos button
- `089b0cf` – Merge pull request #142 from joycemeyer-de/fix/verify-docs-max-buffer
- `d730ab4` – fix(ci): raise execFileAsync maxBuffer to 32MB for large search-index output
- `38d7ceb` – Merge pull request #140 from joycemeyer-de/fix/swift-tuple-return
- `d83a4ca` – fix(ci): return (Data, Int) from Linux Swift syncFetch instead of URLResponse()
- `c147aa7` – Merge pull request #138 from joycemeyer-de/fix/swift-sendable-box
- `8ffdb1e` – fix(ci): use Sendable SyncBox and global URLSession replacement for Linux Swift 6
- `7755077` – Merge pull request #136 from joycemeyer-de/fix/verify-docs-swift-dart
- `54415e3` – fix(ci): use FoundationNetworking dataTask on Linux Swift, close Dart HttpClient, and sync FA content in verify-docs-examples
- `b43a017` – Merge pull request #134 from joycemeyer-de/fix/verify-docs-linux-swift
- `1082eed` – fix(ci): fix Swift Linux runner and FA build step in verify-docs-examples
- `c42eb3f` – Merge pull request #132 from joycemeyer-de/fix/csp-script-src-strict
- `3c3a1b2` – security(csp): remove unsafe-inline from script-src using theme-init.js
- `c2f7b44` – Merge pull request #130 from joycemeyer-de/fix/full-audit-and-docs-sync
- `1e2e05b` – fix: resolve code/security audit findings and sync *.md docs
- `9d6df1d` – Merge pull request #128 from joycemeyer-de/feat/lang-name-badge
- `a950275` – feat(ui): display language name pill badge above code explorer blocks
- `6e764fa` – Merge pull request #126 from joycemeyer-de/docs/sync-devicon-and-ci-docs
- `db654b6` – docs: document Devicon language icons, icon-only copy buttons, and ubuntu-24.04 CI runner
- `c45e068` – Merge pull request #124 from joycemeyer-de/feat/devicon-lang-tabs
- `b3498c9` – feat(ui): use official flat Devicon SVGs for programming language tabs
- `ca954d8` – Merge pull request #122 from joycemeyer-de/fix/ci-verify-docs-ubuntu-24
- `1980352` – ci: pin ubuntu-24.04 for verify-docs-examples (setup-swift compatibility)
- `425508c` – Merge pull request #120 from joycemeyer-de/feat/icon-only-copy-buttons
- `177fbe2` – feat(ui): place icon-only copy button inside code blocks
- `4169277` – Merge pull request #118 from joycemeyer-de/feat/icon-only-lang-tabs
- `ac29a93` – feat(ui): switch language tabs to compact icon-only buttons with tooltips
- `82342a0` – Merge pull request #116 from joycemeyer-de/feat/flat-lang-tab-icons
- `9852e7c` – feat(ui): add flat monochrome SVG logos to the 14 language tabs
- `76e787c` – Merge pull request #114 from joycemeyer-de/docs/sync-design-system-portal-ui
- `5683217` – docs: document unified developer portal and custom-select date picker in DESIGN_SYSTEM
- `b1cf874` – Merge pull request #112 from joycemeyer-de/style/custom-drp-select-dropdowns
- `e40640f` – style: use custom-select dropdowns for month and year in Date Range Picker
- `684c9aa` – Merge pull request #110 from joycemeyer-de/feat/sync-all-playlists-and-history
- `5774480` – feat: sync all YouTube playlists and full devotionals/posts history
- `7f1d364` – Merge pull request #108 from joycemeyer-de/style/full-width-portal-cards
- `05db65a` – style: render developer portal cards full-width on /api/, /mcp/, and /docs/
- `370c322` – Merge pull request #106 from joycemeyer-de/style/docs-search-font-and-portal-cards
- `43acd63` – style: inherit font-family on docs search input and replace dense notice boxes with cards on /api/ and /mcp/
- `cef9327` – Merge pull request #104 from joycemeyer-de/fix/full-audit-code-security-docs
- `ddf4fe3` – fix: resolve full code/security audit findings and sync all markdown docs
- `44c44ae` – Merge pull request #102 from joycemeyer-de/feat/unified-developer-portal
- `ad00613` – feat: unify /api/, /mcp/, and /docs/ developer portal with sidebar search, TOC, breadcrumbs, and exact MCP specs
- `eece73d` – Merge pull request #100 from joycemeyer-de/docs/sync-automation-testing-real-langs
- `f9d9e46` – docs: document test:docs-real and verify-docs-examples.yml in AUTOMATION.md and TESTING.md
- `0f9eb53` – Merge pull request #98 from joycemeyer-de/ci/verify-docs-examples-real-languages
- `7331b18` – ci: add real-language docs verification runner and GitHub Actions workflow
- `a216059` – Merge pull request #96 from joycemeyer-de/docs/clarify-date-limit-offset-pages
- `9089056` – docs: clarify date, limit, and offset on /api/, /mcp/, and /docs/ and expand /docs/ reference
- `91d0cd7` – Merge pull request #94 from joycemeyer-de/docs/sync-api-mcp-testing-specs
- `8f73caf` – docs: sync PUBLIC_API, MCP_INTEGRATION, and TESTING specs with latest filters and tests
- `4d6b50e` – Merge pull request #92 from joycemeyer-de/fix/docs-examples-real-language-tests
- `bab7ed9` – fix(de): fix binary QR PNG handling across all languages in docsExamples
- `93df86a` – Merge pull request #90 from joycemeyer-de/fix/api-keep-clean-url
- `9c6276a` – fix(de): keep browser URL clean on /api/ when changing endpoint or filters
- `62af887` – Merge pull request #88 from joycemeyer-de/style/api-single-row-actions
- `9919b77` – style(de): keep /api/ filters and action buttons on one row on desktop
- `b4b0326` – Merge pull request #86 from joycemeyer-de/style/api-controls-36px-inline-labels
- `a0c43fd` – style(de): match 36px height across /api/ controls and embed Limit/Offset labels
- `f07aea2` – Merge pull request #84 from joycemeyer-de/style/api-console-two-row-actions
- `6a36f66` – style(de): place /api/ action buttons on second row alongside filters
- `b2b5d55` – Merge pull request #82 from joycemeyer-de/fix/scope-api-filters-by-endpoint
- `44dac85` – fix(de): scope /api/ date and limit/offset filters to supporting endpoints, update docs & MCP
- `11b14de` – Merge pull request #80 from joycemeyer-de/fix/jq-slice-stepper-limit-500
- `58f43a8` – fix(de): fix jq slice on object endpoints, add stepper arrows, raise limit to 1-500, update docs
- `7a20ab7` – Merge pull request #78 from joycemeyer-de/style/api-number-inputs
- `7e3aa24` – style(de): hide native number spinners and polish focus ring on /api/ inputs
- `59fa75a` – Merge pull request #76 from joycemeyer-de/feat/rest-search-url-and-14-lang-docs
- `350d527` – feat(de): add GET /api/v1/search URL query endpoint, filtered cURL/URL in explorer, and 14-lang date/limit docs
- `729ee97` – Merge pull request #74 from joycemeyer-de/feat/api-custom-date-picker
- `3cdab20` – feat(de): use custom Date Range Picker UI on /api/ instead of native date inputs
- `b660aef` – Merge pull request #72 from joycemeyer-de/feat/drp-top-right-and-close-btn
- `ee42d17` – feat(de): move date picker to top-right bar and add popover close button
- `0070967` – Merge pull request #70 from joycemeyer-de/feat/api-mcp-limits-and-date-docs
- `7006b63` – feat(de): add min/max limits (1-100) and offset to MCP/API, dateRange in meta.json, and update /docs/
- `44c6a97` – Merge pull request #68 from joycemeyer-de/fix/drp-popover-clear-ui
- `9b4d4e8` – fix(de): keep date picker open while selecting range, add clear button, align trigger UI
- `ffd1e7c` – docs(de): document Date Range Picker in README and MCP search_content params
- `4f9f9fc` – Merge pull request #66 from joycemeyer-de/fix/compare-banner-hidden
- `0da713d` – fix(de): hide .search-compare-banner when [hidden] is set
- `905a3a8` – Merge pull request #64 from joycemeyer-de/feat/mcp-search-date-range
- `90af8ee` – feat(de): add date range, preset, and compare mode to MCP search_content
- `9eeccb7` – Merge pull request #62 from joycemeyer-de/feat/search-date-range-picker
- `08434f2` – feat(de): add Date Range Picker with Quick Select and Compare Mode to /search/
- `177ec4a` – Merge pull request #60 from joycemeyer-de/style/no-justify-headings
- `b8e3c24` – style(de): keep headings start-aligned inside .text-justify
- `f39d6bf` – Merge pull request #58 from joycemeyer-de/style/justify-card-excerpt
- `0a136e0` – style(de): justify .card-excerpt text
- `23ca4cf` – Merge pull request #56 from joycemeyer-de/docs/votd-automation-update
- `eb6e891` – docs(de): update AUTOMATION.md for VOTD no-future-fallback
- `98f30fb` – Merge pull request #54 from joycemeyer-de/fix/votd-no-future-fallback
- `9de3fec` – fix(de): stop pre-calculating future VOTD and fix 2026-12-19 to ISA.7.14
- `ceef7f3` – Merge pull request #52 from joycemeyer-de/docs/agent-lt-updates
- `973f3fc` – docs(de): document Bible-book LT protection and audit logging in .agent
- `eaa374f` – Merge pull request #50 from joycemeyer-de/chore/lt-ignore-bible-names
- `1314f72` – chore(de): add Bible translations and biblical names to LT ignore list
- `3aaaaa7` – Merge pull request #48 from joycemeyer-de/fix/lt-ignore-and-cache-cleanup
- `86e2d78` – fix(de): protect Rimland, Batseba, gottinspirierte, Reel and clean LT cache
- `2e684c1` – Merge pull request #46 from joycemeyer-de/feat/lt-bible-ignore-and-audit-log
- `1bd6894` – feat(de): auto-protect Bible books in LanguageTool and log candidates
- `b96e3c9` – Merge pull request #44 from joycemeyer-de/fix/lt-bodytext-and-dash-spacing
- `1ced2af` – fix(de): allow bodyText/bodyHtml update from LanguageTool cache
- `9387d91` – chore(audit): update quarterly LanguageTool cache [skip ci]
- `cff0ed6` – Merge pull request #42 from joycemeyer-de/docs/languagetool-audit-badge
- `8b3ee58` – docs(de): add LanguageTool Audit badge to README.md
- `8cc6d96` – Merge pull request #40 from joycemeyer-de/fix/security-and-code-audit
- `3524fdf` – fix(security): harden workflows, MCP tools, modal URLs, and sync
- `a316c6b` – Merge pull request #38 from joycemeyer-de/docs/languagetool-attribution
- `b142da2` – docs(de): add LanguageTool GitHub attribution to /copyright/ and *.md docs
- `fee1caa` – Merge pull request #36 from joycemeyer-de/feat/quarterly-languagetool-docker
- `a3a33a1` – feat(de): add quarterly self-hosted LanguageTool Docker audit workflow
- `b99192a` – Merge pull request #34 from joycemeyer-de/fix/languagetool-manual-opt-in
- `172f7a6` – fix(de): gate LanguageTool behind ENABLE_LANGUATOOL_CHECK=1 and update README Key Features
- `2107fc0` – docs(ops): document LanguageTool free-tier API endpoint and rate limits
- `b5057c5` – docs: document autocorrect-words.json, languageToolChecker, and 17/17 tests
- `d616c80` – Merge pull request #32 from joycemeyer-de/feat/languagetool-new-content-check
- `f093416` – feat(de): add safe LanguageTool check for new content
- `9d9a826` – Merge pull request #30 from joycemeyer-de/feat/autocorrect-words-json
- `6c28151` – feat(de): load whole-word autocorrect fixes from config/autocorrect-words.json

## [Commits] - 2026-12-29

- `f97e6c1` – docs: document daily_highlights_history.json and 15/15 tests
- `ba87b89` – Merge pull request #28 from joycemeyer-de/feat/daily-highlights-history
- `c00d5a4` – feat: persist daily_highlights_history.json for Daily Inspiration stability
- `e40eef7` – fix(bible): normalize Unicode thin spaces in numbered German book names
- `078d129` – docs: update README and TESTING.md for JoyceMeyerAPI and 13/13 tests
- `aa3ea94` – fix(sync): apply German auto-correction to AI video summaries
- `d7824d1` – fix(bible): parse German multi-verse dot lists (e.g. Johannes 17,11.14-16)
- `1b02567` – docs: add English JSDoc comment for loadVideoEnrichmentMap
- `f562412` – Merge pull request #26 from joycemeyer-de/feat/video-enrichment-sync
- `a2cc9f8` – feat: integrate JoyceMeyerAPI video summary and Bible references
- `6933888` – Merge pull request #24 from joycemeyer-de/docs/update-votd-cron-md
- `8a850bd` – docs: document 5-tier VOTD sync and morning cron schedule
- `8dce628` – Merge pull request #23 from joycemeyer-de/fix/mobile-back-to-top-sticky-hover
- `a27957e` – fix(mobile): prevent sticky hover/focus on back-to-top button
- `c1522cc` – Merge pull request #21 from joycemeyer-de/fix/votd-morning-cron-and-de-fallback
- `c62c9ba` – fix(votd): add morning cron checks and bible.com/de fallback

## [Commits] - 2026-12-28

- `a9ff2ab` – Merge pull request #19 from joycemeyer-de/docs/update-mcp-zod-badge
- `d70325e` – docs(mcp): update Zod badge to 4.6.7
- `edc6144` – Merge pull request #18 from joycemeyer-de/fix/security-and-code-hardening
- `c5170d0` – security: harden URL sanitization, MCP auth/error handling, previewServer, and zod
- `de58f44` – Merge pull request #16 from joycemeyer-de/docs/add-locale-autocorrect-rule
- `4033bc2` – docs(agent): add DE-specific content locale and autocorrect rules
- `04530a9` – Merge pull request #15 from joycemeyer-de/fix/de-autocorrect-spacing
- `cf25281` – fix(i18n): fix missing spaces after punctuation and 1.vJohannes typo
- `053e8d7` – Merge pull request #13 from joycemeyer-de/feat/css-text-justify
- `0f0a932` – feat(ui): add reusable .text-justify class for prose and daily spotlight
- `ae07745` – Merge pull request #11 from joycemeyer-de/docs/update-votd-and-sync-docs
- `538203c` – docs: update VOTD 4-tier peer fallback, YouTube date API, and 404 docs
- `55fcecf` – Merge pull request #10 from joycemeyer-de/fix/votd-date-and-peer-sync
- `e961040` – fix(votd): reject stale Bible.com dates and add cross-repo peer fallback

## [Commits] - 2026-12-27

- `b00a171` – Merge pull request #9 from joycemeyer-de/fix/responsive-404
- `0e18213` – fix(ui): make 404 page responsive across mobile, tablet, and desktop
- `4d6e6d3` – Merge pull request #8 from joycemeyer-de/fix/youtube-player-date
- `0ee3689` – feat(sync): use YouTube player JSON API for exact publishDate
- `8c3439e` – Merge pull request #7 from joycemeyer-de/fix/youtube-exact-dates
- `bbe1d75` – fix(sync): fetch exact YouTube publishDate instead of placeholder dates
- `9c327ab` – Merge pull request #6 from joycemeyer-de/docs/update-tap-highlight-md
- `11e5a71` – docs(.agent): document tap-highlight removal and deduplicated source buttons
- `cc08266` – Merge pull request #5 from joycemeyer-de/fix/mobile-tap-highlight
- `94c74b2` – style(mobile): disable rectangular webkit tap highlight on buttons and links
- `3ffdd82` – Merge pull request #4 from joycemeyer-de/fix/dedupe-source-buttons
- `abe2a43` – fix(ui): deduplicate source action button when devotional and external URLs match
- `b3a8270` – Merge pull request #3 from joycemeyer-de/docs/update-agent-md
- `27cca5a` – docs(.agent): document CI db:migrate/sync step and mobile pagination rule
- `fae0dcd` – Merge pull request #2 from joycemeyer-de/fix/ci-db-migrate
- `ac4d79d` – fix(ci): run db:migrate and sync before build in pull_request CI
- `028f45f` – Merge pull request #1 from joycemeyer-de/fix/mobile-pagination-wrap
- `6eda68b` – fix(mobile): keep pagination buttons in one row on mobile
- `640de8d` – docs(.agent): add English Desktop/Tablet/Mobile responsive CSS rules
- `9a74a66` – style(tablet): widen toast max-width and compact padding for landscape tablets
- `b900470` – style(pagination): inherit font-family and pointer cursor on .page-link buttons
- `5cb4b6c` – feat(search): match static pagination with sliding window and prev/next buttons
- `855dbae` – docs(.agent): document 3-tier VOTD scraping, 00:00 fallback parity, and MCP timezone
- `7e8e4df` – fix(votd): prefer date near Verse of the Day in full HTML parsing
- `0b2f388` – docs: document 3-tier Bible.com scraping, shared 00:00 fallback, and MCP timezone
- `37da85e` – fix(mcp): use Europe/Berlin date instead of UTC in get_daily_verse_and_inspiration
- `49c3561` – feat(votd): add full HTML web-scraping layer before markdown fallback
- `90bb1f7` – fix(votd): bypass Jina cache, verify Bible.com date, and unify fallback pool across FA/DE/EN
- `5934f24` – style(mobile,tablet): refine toast text size and safe-area bottom spacing

## [Commits] - 2026-12-26

- `4926ac5` – style(tablet): adapt toast notification text and spacing for tablet viewports
- `a16c6c3` – fix(mobile): scope display:contents to .share-actions-row so Official Channels stays horizontal
- `a253a75` – style(shortlink): increase shortlink URL font-size for better readability
- `a0e7767` – style(mobile): enlarge and evenly span share buttons full-width
- `55e7a3a` – fix(mobile): reset min-height so copy and share buttons are exact circles
- `58e128a` – fix(mobile): move share @media(max-width:640px) after base rules so all 9 buttons stay in one row
- `7b0c5eb` – style(mobile): make copy and share buttons icon-only beside social icons
- `399e93c` – style(tablet): keep share actions and social icons in single row on iPad mini
- `a83f562` – style(share): place social icons beside action buttons on desktop
- `dbbe4a3` – style(ui): shrink shortlink URL font-size and keep card action buttons single-line
- `7ed32df` – style(share): use stacked Share & ShortLink card layout across all viewports
- `d8bd3d5` – style(share): split ShortLink and Share into two separate cards
- `c86d5ab` – chore(ui): shorten official channels label to Offizielle Kanäle
- `37da6e4` – style(share): restore 2.35rem/0.5rem icon sizing and only compact below 420px
- `a7bd961` – style(mobile,tablet): keep share icons single-row, full-width source buttons, normalize em-dash
- `092f480` – style(tablet): stack hero action buttons vertically like mobile
- `98ea891` – style(mobile): keep shortlink URL on one line and reduce tag font size globally
- `48f291c` – feat(search): make category tags clickable links to /categories/&lt;slug&gt;/
- `e54defa` – style(video): render yellow series badge on dedicated row below category tags
- `38d6319` – style(search): place search input full-width above filter dropdowns on desktop
- `0f11981` – style(ui): stack tablet card/verse buttons, place yellow series tag below categories, tighten dropdown font
- `954e4bd` – style(cards): place category badge-neutral consistently on second row in card-meta
- `6367e0b` – fix: replace em-dash (—) with hyphen (-) in UI and German auto-correction
- `36503c8` – fix(api): unify initial Loading... text and sync custom select on quick endpoint click
- `e350fd2` – style(search): move category tag to card-meta and make View button full-width
- `c87a35d` – feat(ui): style all select dropdowns with themed custom select and inner scroll
- `ea4ba2a` – style(search): move live-search scrollbar into inner wrapper like modals
- `f0b7127` – style(mobile): widen mobile drawer to 352px and tighten live-search meta
- `5c6ddff` – docs: sync Directory Structure in ARCHITECTURE.md with actual files
- `a60860e` – style(mobile): prevent badge/date wrapping inside live-search dropdown
- `df2d572` – ci: add 7-day automatic workflow run cleanup and update retention/docs
- `37196b0` – fix(sync): prevent double German quotes on series and normalize em-dashes/entities
- `125f1c3` – style(mobile): stack .card-actions and .verse-actions full-width with equal height
- `565b045` – docs: polish PLAN.md, ARCHITECTURE.md, and PUBLIC_API.md formatting and MCP/docs refs
- `783a41e` – docs: remove duplicate bullet point below README documentation table
- `d88c7ea` – docs: polish README and mcp/README layout, tables, and quick navigation
- `d2b5c32` – docs: update TESTING.md, DEPLOYMENT.md, and TASKS.md for Phase 16 and 4/4 MCP tests
- `55ef20a` – docs: link mcp/README.md and MCP_INTEGRATION.md in README
- `2c85d96` – fix(mcp): use stateless StreamableHTTP in httpHandler and test initialize flow
- `b9c09f3` – docs(mcp): add cloud platform table with official URLs to mcp/README
- `5aba97e` – feat(mcp): add Cloudflare Workers WebStandard adapter, wrangler.toml, and docs
- `74fa267` – docs: add Vercel and Cloud PaaS badges to README and mcp/README
- `284cc19` – feat(mcp): add Vercel serverless handler and PaaS HTTP deployment support
- `8f97eda` – chore(resources): omit subtitles from resource cards
- `1916846` – chore(resources): use real book excerpts and remove boilerplate subtitles
- `f4f38d7` – fix(ui,mobile): span full width for single-button .card-actions and prevent button text overflow
- `69aced8` – feat(seo): add noindex, nofollow to 404.html and document in SEO spec
- `d0d2ef9` – feat(seo): label DE hero badge as independent archive

## [Commits] - 2026-12-25

- `4554fbe` – fix(ui,mobile): polish .cookie-toast spacing and font-size on mobile
- `dc9a790` – fix(ui,cookie): isolate cookie-banner scroll inside .cookie-banner-inner
- `af14baf` – docs(agent): update TASKS, PUBLIC_API, and TESTING for Phase 15 (/docs/, 9 MCP tools, mobile polish)
- `bf6979a` – fix(api): standardize initial #api-status-badge to Ready
- `03c98db` – fix(api): standardize statusBadge ERROR and Connection error to English
- `d0e92f3` – fix(api,mobile): icon-only quick-test button on mobile and Loading... status
- `21366c8` – fix(ui,mobile): hide modal-footer caption text on mobile
- `542970d` – fix(ui,modal): restore mobile modal-body touch scrolling and polish modal-footer layout
- `8f4e94d` – fix(ui): contain modal and cookie-banner scroll within viewport across desktop/tablet/mobile
- `a4b6134` – feat(i18n): include weekday name in German shortDate everywhere
- `3e76e3c` – fix(ui): enforce 2-col grid and equal button widths across cards, verse, and share bar
- `8f5fd5b` – fix(ui,mobile): polish .badge-accent and .card-meta .badge wrapping
- `544f004` – fix(ui): equalize paired button widths in cards, verse box, and share bar
- `0021d72` – ui(docs): simplify Swift, Kotlin, Dart, and C# language labels
- `9b51c73` – fix(ui,mobile): pin YouTube iframe to full 16:9 .yt-embed-box on mobile/tablet
- `ebcd9ad` – fix(mobile): bust CSS/JS cache, prevent li/code overflow, polish badge wrapping
- `35eb510` – fix(ui,mobile): remove duplicate JSON copy btn, move code copy btn, fix mobile/RTL polish
- `4c12966` – feat(docs,mcp): match QR PNG parameters to site style (512x512, qzone=2, #0b1324)
- `81be916` – feat(ui,docs): use layers icon for API & MCP & DOC pill and sync *.md docs
- `d4a68bf` – feat(ui): use official T3 Code SVG icon from pingdotgg/t3code
- `bb8379f` – feat(ui): use official OpenCode SVG icon
- `7739a49` – feat(ui): use Windows icon for Windows PowerShell block on /mcp/
- `4bdc1a1` – feat(mcp,docs): add OpenCode and T3 Code icons and MCP configurations
- `0f698ec` – fix(ui): unify .btn/.btn-sm heights and align DE hero buttons side-by-side
- `0ab0667` – fix(ui): restore original .cards-grid sizing on content/home/listing pages
- `c308771` – docs: format REST JSON API quickstart with URL bar and endpoint cards
- `9606c70` – feat(ui): add dedicated MCP plug icon across footer, /api/, and /docs/
- `b84b3fc` – docs(api,docs,mcp): use clean bullet lists in all feature cards
- `f9c12a0` – docs(mcp): improve OS compatibility cards and add PowerShell code block
- `9524dc3` – feat(mcp,docs): add get_archive_stats, list_categories_and_filter, and get_share_and_qr_links tools
- `eb22cf1` – docs(mcp): add macOS, Linux, and Windows setup notes on /mcp/
- `13a421f` – feat(docs,api,mcp): add English comment headers to Batch and Quickstart bash blocks
- `d4f4892` – feat(docs): add English comment header to multi-endpoint cURL examples
- `1c25184` – fix(docs): actually return mapped cases with English comment headers
- `cf99437` – feat(docs,mcp): add English comments to 14-language examples and upgrade /mcp/ page
- `912719f` – style(docs,api): make card grids full-width and wrap AI sample prompt in notice-box
- `135506a` – fix(docs): strip bash comments on copy and use English comments in code blocks
- `c235a2c` – fix(syntax): highlight unquoted URLs cleanly and add client Best Practices cards
- `502a3ea` – docs: add ready-to-copy MCP client setup configs on /docs/
- `a174df0` – feat(docs,api): add 14-language Batch & Parallel reference table to /api/ and /docs/
- `5fea775` – feat(api): upgrade Batch & Parallel section on /api/ to match /docs/ cards and code block
- `c2e16b3` – feat(docs): redesign /docs/ with quick-nav, cards, schema tables, and code blocks
- `83589fe` – fix(ui): keep Docs modal badge on a single line
- `0528140` – feat(footer): add /docs/ link under Rechtliches & Infos
- `0537e46` – docs: add data schemas, caching, status codes, MCP tools, and test commands to /docs/
- `4706982` – feat(ui,docs): update footer pill to API & MCP & DOC and improve Docs tags for 14 languages
- `ca1937e` – feat(docs,api): add multi-item and batch request examples across 14 languages
- `1d3c8ad` – feat(docs): include all share channels in share code examples
- `59b91de` – fix(css): scope fixed 460px height to #api-response-output only
- `d7d564f` – test(docs): validate all 14 languages across all 8 API scenarios
- `5f36a37` – fix(api): prevent layout shift and scroll jump in API live tester
- `fd20f6f` – docs: keep Developer Notes exclusively on /docs/
- `b29211f` – docs/test: add Share scenario, fix QR cURL, and add docsExamples unit tests
- `4dc07f0` – docs/api: match case dropdown to .filter-bar select and bust app.js cache
- `05f12ca` – docs/api: add ShortLinks, Resources, and QR scenarios across all 14 languages
- `089b927` – docs/api: add 4 selectable API scenarios across all 14 languages
- `a8b2659` – api/docs: align meta.json with FA and fix DE jq/Python examples
- `70f6659` – api/docs: add multi-endpoint cURL examples and copy cURL without comments
- `3b88f95` – api/docs: fix C++ tab bdi and add VS Code JSON highlighting + 14-lang explorer to /api/
- `021f713` – docs: fix daily.json fields, code-tabs dir=ltr, and cache-bust CSS/JS
- `e7c1b95` – docs: add VS Code syntax highlighting and 14-language code explorer (Web/Mobile/Desktop)
- `07b54db` – docs: add /docs/ page for API v1 & MCP usage and examples
- `30aeb39` – docs: update .agent/ docs for standalone mcp/ folder
- `a68e420` – docs: remove sibling repo badges from README and fix CSS icon
- `c3b7999` – docs: expand tech/language badges and remove status badge
- `2ef48d7` – docs: add for-the-badge Shields.io badges to README and mcp/README
- `d0ec4a5` – ci/mcp: add mcp/CHANGELOG.md auto-update workflow and MCP CI tests
- `9210038` – mcp: add standalone per-project mcp/ server, developer notes, and README
- `39668d3` – docs: update TASKS.md Phase 14 UI details
- `b83dc0d` – ui: remove redundant footer buttons from API & MCP modal
- `7437a6d` – icons: render Antigravity SVG in currentColor to match other icons
- `506facb` – ui: add API & MCP selector modal in footer and multi-icon MCP config header
- `2e2dec1` – api/mcp: use official Antigravity SVG and add inline JSON copy button with toast
- `f9b2059` – ui: use contextual toast icons and MCP config copy message
- `23f4abd` – mcp: label manifest button as MCP Manifest JSON
- `6d10b2a` – icons: sharpen Antigravity arch SVG path
- `7e74df6` – api/mcp: add MCP button on /api/ and scope search_content description to DE
- `9fcab3a` – mcp: use original brand SVG icons for AI platform cards
- `eab6790` – style(mcp): upgrade /mcp/ page with platform icon cards, .api-console blocks, and copy buttons
- `1ee16e3` – docs(mcp): mark MCP integration implemented in PLAN, PUBLIC_API, and MCP_INTEGRATION
- `64ce5f8` – feat(mcp): add static /mcp/ setup hub and /mcp/manifest.json
- `0fbd260` – docs(mcp): add MCP_INTEGRATION.md plan and Phase 14 tasks
- `ccfdafc` – docs(tasks): document parenthesis and punctuation normalization
- `55f826c` – fix(text): normalize parentheses, guillemets, and punctuation spacing
- `83abfaa` – docs: document QR code, VOTD history, staggered cron, and content cleanup
- `ff2d0d0` – feat(votd): persist daily Bible.com verses in data/archive/votd_history.json
- `98af783` – fix(votd): remove custom User-Agent header on r.jina.ai to avoid Cloudflare 403
- `7507155` – fix(ui,votd): wrap RTL URLs in bdi, stagger VOTD cron with retry, and use live EN books count

## [Commits] - 2026-12-24

- `98a9e2e` – fix(qr): render PNG directly on canvas to avoid CSP blob block
- `c638f26` – fix(share): move icon-only QR button next to email and cache-bust app.js
- `016844e` – feat(share): add offline SVG QR code button, modal, and PNG download to share bar
- `1b729a9` – fix(posts): strip Elementor CSS, inline JS, and signup form boilerplate from DE posts
- `4cad6f2` – fix(videos): replace repeated-title YouTube descriptions with contextual DE summaries
- `ea8456c` – docs(agent): update test counts, page counts, and resource routes
- `04fc2bc` – docs(automation): document full r.jina.ai Bible.com VOTD fallback URL
- `e081dc2` – docs: update cron schedule (15 0,6,12,18 * * *) and Bible.com VOTD fallback
- `d8a0e4b` – fix(votd): add Jina reader fallback for Bible.com 403 and shift cron to 00:15/06:15 UTC

## [Commits] - 2026-12-23

- `f378f14` – docs(agent): update PLAN, PUBLIC_API, and TASKS for separated resources and icon fix
- `9f29a8f` – fix(ui): use valid fileText icon for /ratgeber/ instead of missing file-text
- `eb3c134` – fix(footer): update DE footer links for Bücher, Alltagsratgeber, and Zeugnisse
- `7d01f4d` – feat(resources): separate Books, Study Guides/Alltagsratgeber, Podcasts, and Zeugnisse
- `7de4450` – fix(resources): separate German podcasts from Gedanken tanken and include official shop books
- `9cba4c2` – fix(resources): fix FA PDF URLs, DE podcast/ratgeber links, and EN 404 resource links
- `6919061` – docs(agent): document short_links table, Google verification, and 48x48 favicon in DATABASE.md & SEO_AND_PERFORMANCE.md
- `5368c99` – docs(architecture): document playlist-aware categorizer, series chips, and chapter-only Bible parsing
- `9fa3435` – docs(agent): record SEO favicon, chapter-only Bible parser, and playlist tagging updates
- `95dba8b` – feat(tags): improve multi-tag consistency via playlistTitle, deduplicated scoring, and series chips
- `ad6b786` – fix(bible): extract chapter-only Bible references across videos, devotionals, and posts
- `7e10026` – chore(assets): update editorial image (1152x864) and matching favicons
- `839a865` – feat(seo): add root /favicon.ico and 48x48 PNG icon for Google Search Console
- `7cb6319` – chore(seo): add Google Search Console verification file
- `a886d94` – docs: update scheduled sync cron to 30 1,7,13,19 * * *
- `b8d8713` – fix(sync,ui): shift cron to :30 UTC after Bible.com rollover and prevent horizontal overflow

## [Commits] - 2026-12-22

- `4abd19a` – fix(sync): bypass Bible.com CDN cache on VOTD fetch and shift cron to 01:10/07:10/13:10/19:10 UTC

## [Commits] - 2026-12-21

- `7b58f39` – style(ui): wrap official channels in share-bar card matching share bar design
- `97d3624` – style(ui): render official channel and inline source links as icon-only circular buttons
- `9829c24` – chore(share): remove Instagram button from share bar
- `5f99503` – fix(og): move meta refresh inside noscript so WhatsApp/social crawlers render preview
- `8604dbd` – fix(og): optimize preview image under 300KB and add image dimensions/refresh delay for WhatsApp
- `72b1656` – feat(share): add Instagram icon button to social share bar
- `0d4f549` – style(share): switch social share buttons to icon-only circles
- `9ac6dbe` – fix(changelog): escape HTML angle brackets in commit subjects
- `de93b21` – feat: add automatic ShortLinks (/s/&lt;code&gt;/), Open Graph/Twitter Cards, and social share bar
- `e7ca37d` – fix(i18n): use Unicode letter boundaries for German ß auto-correction
- `2428313` – feat(i18n): add automatic orthography normalization in sync pipeline
- `c2591dc` – fix(i18n): fix German capitalization in homepage devotionals heading
- `3c429f2` – feat(changelog): add English Auto-Sync entries to CHANGELOG.md
- `6dba59d` – docs(agent): document 6h cron, rebase autostash, daily filter, and progress bar fix
- `fed1a7f` – ci: use git pull --rebase --autostash and stage farsi_resources.json
- `ae8e87b` – fix(ui): snap reading progress bar to 100% at bottom across all viewports
- `288d60d` – fix(build): exclude future-dated devotionals from Featured Devotional
- `4c7d4f3` – ci(sync): switch scheduled sync to every 6 hours and bypass daily JSON cache

<!-- AUTO-SYNC-START -->
## [Auto-Sync 2027-01-02] - 2027-01-02

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**3404** HTML pages, **1576** search index entries).
- Content snapshot: **701** devotionals, **15** articles & reading plans, **860** videos & Shorts (**816** videos + **44** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2027-01-02`.

## [Auto-Sync 2027-01-01] - 2027-01-01

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**3398** HTML pages, **1573** search index entries).
- Content snapshot: **700** devotionals, **15** articles & reading plans, **858** videos & Shorts (**814** videos + **44** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2027-01-01`.

## [Auto-Sync 2026-12-31] - 2026-12-31

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**3386** HTML pages, **1567** search index entries).
- Content snapshot: **699** devotionals, **14** articles & reading plans, **854** videos & Shorts (**811** videos + **43** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-31`.

## [Auto-Sync 2026-12-30] - 2026-12-30

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1425** HTML pages, **626** search index entries).
- Content snapshot: **310** devotionals, **14** articles & reading plans, **302** videos & Shorts (**235** videos + **67** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-30`.

## [Auto-Sync 2026-12-29] - 2026-12-29

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1414** HTML pages, **621** search index entries).
- Content snapshot: **309** devotionals, **14** articles & reading plans, **298** videos & Shorts (**233** videos + **65** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-29`.

## [Auto-Sync 2026-12-28] - 2026-12-28

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1406** HTML pages, **617** search index entries).
- Content snapshot: **308** devotionals, **14** articles & reading plans, **295** videos & Shorts (**232** videos + **63** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-28`.

## [Auto-Sync 2026-12-27] - 2026-12-27

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1396** HTML pages, **612** search index entries).
- Content snapshot: **307** devotionals, **14** articles & reading plans, **291** videos & Shorts (**230** videos + **61** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-27`.

## [Auto-Sync 2026-12-26] - 2026-12-26

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1385** HTML pages, **607** search index entries).
- Content snapshot: **306** devotionals, **14** articles & reading plans, **287** videos & Shorts (**228** videos + **59** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-26`.

## [Auto-Sync 2026-12-25] - 2026-12-25

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1379** HTML pages, **604** search index entries).
- Content snapshot: **305** devotionals, **14** articles & reading plans, **285** videos & Shorts (**227** videos + **58** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-25`.

## [Auto-Sync 2026-12-24] - 2026-12-24

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1371** HTML pages, **601** search index entries).
- Content snapshot: **304** devotionals, **14** articles & reading plans, **283** videos & Shorts (**226** videos + **57** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-24`.

## [Auto-Sync 2026-12-23] - 2026-12-23

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1349** HTML pages, **593** search index entries).
- Content snapshot: **303** devotionals, **14** articles & reading plans, **276** videos & Shorts (**223** videos + **53** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-23`.

## [Auto-Sync 2026-12-22] - 2026-12-22

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1343** HTML pages, **590** search index entries).
- Content snapshot: **302** devotionals, **14** articles & reading plans, **274** videos & Shorts (**222** videos + **52** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-22`.

## [Auto-Sync 2026-12-21] - 2026-12-21

### Automatically Updated (`github-actions[bot]`)
- Static site rebuilt (**1333** HTML pages, **585** search index entries).
- Content snapshot: **301** devotionals, **14** articles & reading plans, **270** videos & Shorts (**220** videos + **50** Shorts).
- `README.md` snapshot metrics and cached archives updated to `2026-12-21`.
<!-- AUTO-SYNC-END -->

## [1.0.0] - 2026-12-20

### Added
- **Documentation Suite (`.agent/` & `README.md`):** Added comprehensive English `README.md` with automated snapshot metrics (`scripts/ops/updateReadme.mjs`) and technical `.agent/` documentation across `.agent/architecture/` (`ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_SYSTEM.md`), `.agent/specs/` (`BIBLE_AND_COPYRIGHT.md`, `PUBLIC_API.md`, `SECURITY_AND_PRIVACY.md`, `SEO_AND_PERFORMANCE.md`), `.agent/ops/` (`AUTOMATION.md`, `TESTING.md`, `DEPLOYMENT.md`), `PLAN.md`, and `TASKS.md`.
- **Build-Time SQLite & FTS5 (`db/`):** Implemented 16-table normalized SQLite schema (`001_initial.sql`) with idempotent migrations, foreign keys, `content_fts`, and parameterized queries using Node.js native `node:sqlite`.
- **Automated Official German Content Sync (`scripts/sync/`):** Built live source adapter (`sourceAdapter.mjs`) fetching directly from `joyce-meyer.de` (`joyce_andacht`, `joyce_leseplan`), `@JoyceMeyerDeutsch` YouTube RSS, `/videos`, `/shorts`, and `/playlists` (577 total items: 300 devotionals, 14 reading plans/posts, 263 videos & Shorts), plus `resourcesSync.mjs` (reading plans, podcasts, ebooks, TV schedule), German umlaut/eszett normalizer (`textNormalizer.mjs`), German Bible reference extractor (`bibleParser.mjs`), weighted 9-category auto-categorizer, and 7-day rolling Daily Inspiration + official Bible.com Verse of the Day sync (`dailySelector.mjs`, `Europe/Berlin`).
- **German Static Site Generator (`scripts/build/` & `public/`):** Generated **722** static LTR HTML pages (`/` with Hero Grid & KPI tiles, `/devotionals/`, `/posts/`, `/videos/`, `/bible/` + 66 per-book pages, `/resources/`, `/reading-plans/`, `/podcasts/`, `/ebooks/`, `/audiobooks/`, `/audio/`, `/tv-schedule/`, `/airing-schedule/`, `/categories/`, `/search/`, `/about-joyce-meyer/` with editorial portrait & official German social links, `/about/`, `/copyright/`, `/privacy/`, `/cookies/`, `/imprint/`, `/contact/`, `404.html`, `sitemap.xml`, `robots.txt`, `.nojekyll`) with Light/Dark Mode, self-hosted `Inter-Variable.woff2` (`font-src 'self'`), inline SVG icons (`icons.mjs`, including `arrowRight`), accessible Video/Content/Bible Modals (16:9 YouTube player), Cookie Consent Banner, and Two-Click YouTube privacy wall.
- **Footer Language Switcher:** Added compact 3-column language switcher pills (`DE`, `EN`, `FA`) in `scripts/build/templates.mjs` and `public/assets/css/styles.css` linking between `joycemeyer-de.github.io`, `joycemeyer-en.github.io`, and `joycemeyer-fa.github.io`.
- **Official Social Channel Buttons & Drawer Live Search:** Added official German Joyce Meyer social channel links on video detail pages and enabled live-search autocomplete dropdown inside the mobile and tablet navigation drawer.
- **Public Read-Only Static JSON API (`v1.0.0`):** Added 11 versioned static JSON endpoints (`/api/v1/meta.json`, `daily.json`, `devotionals.json`, `posts.json`, `videos.json`, `categories.json`, `bible/translations.json`, `bible/books.json`, `resources.json`, `search-index.json`, `openapi.json`) and interactive Live API Explorer at `/api/`.
- **GitHub Actions CI/CD & Testing (`.github/workflows/`, `tests/`, `scripts/dev/`):** Added self-contained `sync-and-deploy.yml`, `ci.yml`, `auto-changelog.yml`, `scripts/ops/updateChangelog.mjs` (`npm run changelog`), `scripts/ops/updateReadme.mjs` (`npm run readme`), native `node:test` verification suite (`5/5` passing), and local preview server (`npm run preview`).

### Changed
- **100% Design & Component Parity with `joycemeyer-fa.github.io`:** Aligned `public/assets/css/styles.css`, `public/assets/js/app.js`, `public/assets/js/search.js`, and `scripts/build/buildSite.mjs` (section headers, Bible book grid with live `#bible-book-filter` and chapter buttons, resource subpages with breadcrumbs, unified modals, Two-Click YouTube privacy wall, and live `[data-live-stat]` counters).
- **Responsive Header & Navigation Breakpoints:** Standardized header container width to `1400px`, equalized primary navigation link sizing, set tablet header switch to `1280px`, and raised inline desktop search breakpoint to `1500px`.
- **German Resource Separation:** Cleaned `data/de_resources.json` and `scripts/sync/resourcesSync.mjs` so `/podcasts/` (3 items) and `/ebooks/` (9 everyday guides) are strictly separated without navigation duplicates, and decoded remaining `&#038;` HTML entities.
- **CI/CD Concurrency & Automated Archive Persistence:** Moved GitHub Actions concurrency to the job level and configured `contents: write` in `.github/workflows/sync-and-deploy.yml` to automatically commit and push updated `data/archive/*.json`, `data/de_resources.json`, and `README.md` snapshots on scheduled/manual runs (`[skip ci]`).

### Fixed
- **LTR Layout & Dropdowns:** Fixed `.filter-bar select` arrow positioning (`right 0.75rem center`), `.header-search-form .live-search-dropdown` alignment (`inset-inline-end: 0`), always-visible header search icon button, and `.books-grid` / `.book-tile` sizing (`minmax(195px, 1fr)`) to prevent text/badge overflow.
- **Mobile Modal & Cookie Banner Scrolling:** Fixed mobile modal and cookie banner scroll behavior using `dvh` viewport units and `touch-action: pan-y`.
- **Mobile & Safari Search Input Appearance:** Matched mobile and tablet search bar styling with desktop header search across Safari and Chrome.

### Updated
- **Project Documentation (`.agent/` & `README.md`):** Rewrote `README.md` in English for parity across all three repositories and updated `.agent/architecture/DESIGN_SYSTEM.md`, `.agent/ops/AUTOMATION.md`, and `.agent/TASKS.md`.

### Improved
- **Unified Custom Scrollbars:** Applied consistent custom thin scrollbars with rounded-corner track inset (`margin-block: 8px`, `scrollbar-gutter: stable`) and smooth touch scrolling (`touch-action: pan-y`) across `.live-search-dropdown`, `.mobile-drawer`, `.modal-body`, and `.cookie-banner`.

### Removed
- **Duplicate Resource Entries, Video Boilerplate & Native Button Background:** Removed duplicate navigation items from German podcasts/ebooks, stripped promo blocks, hashtags, and newsletter boilerplate from synced YouTube descriptions via `cleanVideoTitle()` / `cleanVideoDescription()`, and removed native browser button background artifacts on the mobile search submit button.

### Security
- **Zero-Tracking & Strict CSP Controls:** Enforced self-hosted fonts (`font-src 'self'`), XSS sanitization, parameterized SQLite queries, SHA-256 content deduplication, Bible publisher copyright gating (`LUT2017`, `NLB`, `NGU2011`, `HFA`), and Two-Click YouTube privacy wall (`youtube-nocookie.com` loaded only after consent).
