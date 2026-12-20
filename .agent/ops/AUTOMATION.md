# Automation & Sync Pipeline — `joycemeyer-de.github.io`

## Sync Sources
1. **`joyce-meyer.de` WP REST API:**
   - `https://www.joyce-meyer.de/wp-json/wp/v2/joyce_andacht?per_page=100` (Daily Devotionals + `acf.verse`)
   - `https://www.joyce-meyer.de/wp-json/wp/v2/joyce_leseplan?per_page=40` (Reading Plans)
2. **YouTube (`@JoyceMeyerDeutsch`):**
   - `https://www.youtube.com/feeds/videos.xml?channel_id=UCTMS7rn-M32wTp2pamzJxdQ`
   - Channel `/videos` and `/shorts` tabs

## Resilience & Caching
- Live fetches merge into `data/archive/{posts_archive.json, videos_archive.json}` and `data/de_resources.json`.
- If an upstream endpoint is temporarily unreachable, existing cached items are preserved and the build continues safely.
- `SKIP_LIVE_FETCH=1 npm run sync` runs purely from local cached archives.

## GitHub Actions Schedule
- `.github/workflows/sync-and-deploy.yml` runs twice daily (`08:15` and `20:15 UTC`), on `workflow_dispatch`, and on every push to `main` (job-level concurrency: `build-and-verify` cancels stale builds; `deploy` never cancels mid-deploy).
- `syncBibleComVerseOfTheDay()` fetches today's official Bible.com Verse of the Day; `cleanVideoTitle()`/`cleanVideoDescription()` strips YouTube promo boilerplate (`hl=de&gl=DE`); `npm run readme` (`scripts/ops/updateReadme.mjs`) updates `README.md` snapshot counts and persists archives + `README.md` on scheduled/manual runs (`[skip ci]`).
- `.github/workflows/auto-changelog.yml` updates `CHANGELOG.md` automatically on `main` pushes (`[skip ci]`).
