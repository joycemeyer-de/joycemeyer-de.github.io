/**
 * Automated CHANGELOG.md updater driven by Git commit history for joycemeyer-de.github.io.
 * Preserves the complete v1.0.0 development history under [1.0.0] - 2026-12-20 even after
 * main branch history consolidation, and appends any newer commits above the marker.
 *
 * Usage:
 *   node scripts/ops/updateChangelog.mjs
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectSnapshotMetrics } from './updateReadme.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const CHANGELOG_PATH = path.join(ROOT_DIR, 'CHANGELOG.md');
const BASELINE_MARKER = '<!-- AUTO-CHANGELOG-ABOVE -->';
const AUTO_SYNC_START = '<!-- AUTO-SYNC-START -->';
const AUTO_SYNC_END = '<!-- AUTO-SYNC-END -->';

const HISTORICAL_BASELINE = `## [1.0.0] - 2026-12-20

### Added
- **Documentation Suite (\`.agent/\` & \`README.md\`):** Added comprehensive English \`README.md\` with automated snapshot metrics (\`scripts/ops/updateReadme.mjs\`) and technical \`.agent/\` documentation across \`.agent/architecture/\` (\`ARCHITECTURE.md\`, \`DATABASE.md\`, \`DESIGN_SYSTEM.md\`), \`.agent/specs/\` (\`BIBLE_AND_COPYRIGHT.md\`, \`PUBLIC_API.md\`, \`SECURITY_AND_PRIVACY.md\`, \`SEO_AND_PERFORMANCE.md\`), \`.agent/ops/\` (\`AUTOMATION.md\`, \`TESTING.md\`, \`DEPLOYMENT.md\`), \`PLAN.md\`, and \`TASKS.md\`.
- **Build-Time SQLite & FTS5 (\`db/\`):** Implemented 16-table normalized SQLite schema (\`001_initial.sql\`) with idempotent migrations, foreign keys, \`content_fts\`, and parameterized queries using Node.js native \`node:sqlite\`.
- **Automated Official German Content Sync (\`scripts/sync/\`):** Built live source adapter (\`sourceAdapter.mjs\`) fetching directly from \`joyce-meyer.de\` (\`joyce_andacht\`, \`joyce_leseplan\`), \`@JoyceMeyerDeutsch\` YouTube RSS, \`/videos\`, \`/shorts\`, and \`/playlists\` (577 total items: 300 devotionals, 14 reading plans/posts, 263 videos & Shorts), plus \`resourcesSync.mjs\` (reading plans, podcasts, ebooks, TV schedule), German umlaut/eszett normalizer (\`textNormalizer.mjs\`), German Bible reference extractor (\`bibleParser.mjs\`), weighted 9-category auto-categorizer, and 7-day rolling Daily Inspiration + official Bible.com Verse of the Day sync (\`dailySelector.mjs\`, \`Europe/Berlin\`).
- **German Static Site Generator (\`scripts/build/\` & \`public/\`):** Generated **722** static LTR HTML pages (\`/\` with Hero Grid & KPI tiles, \`/devotionals/\`, \`/posts/\`, \`/videos/\`, \`/bible/\` + 66 per-book pages, \`/resources/\`, \`/reading-plans/\`, \`/podcasts/\`, \`/ebooks/\`, \`/audiobooks/\`, \`/audio/\`, \`/tv-schedule/\`, \`/airing-schedule/\`, \`/categories/\`, \`/search/\`, \`/about-joyce-meyer/\` with editorial portrait & official German social links, \`/about/\`, \`/copyright/\`, \`/privacy/\`, \`/cookies/\`, \`/imprint/\`, \`/contact/\`, \`404.html\`, \`sitemap.xml\`, \`robots.txt\`, \`.nojekyll\`) with Light/Dark Mode, self-hosted \`Inter-Variable.woff2\` (\`font-src 'self'\`), inline SVG icons (\`icons.mjs\`, including \`arrowRight\`), accessible Video/Content/Bible Modals (16:9 YouTube player), Cookie Consent Banner, and Two-Click YouTube privacy wall.
- **Footer Language Switcher:** Added compact 3-column language switcher pills (\`DE\`, \`EN\`, \`FA\`) in \`scripts/build/templates.mjs\` and \`public/assets/css/styles.css\` linking between \`joycemeyer-de.github.io\`, \`joycemeyer-en.github.io\`, and \`joycemeyer-fa.github.io\`.
- **Official Social Channel Buttons & Drawer Live Search:** Added official German Joyce Meyer social channel links on video detail pages and enabled live-search autocomplete dropdown inside the mobile and tablet navigation drawer.
- **Public Read-Only Static JSON API (\`v1.0.0\`):** Added 11 versioned static JSON endpoints (\`/api/v1/meta.json\`, \`daily.json\`, \`devotionals.json\`, \`posts.json\`, \`videos.json\`, \`categories.json\`, \`bible/translations.json\`, \`bible/books.json\`, \`resources.json\`, \`search-index.json\`, \`openapi.json\`) and interactive Live API Explorer at \`/api/\`.
- **GitHub Actions CI/CD & Testing (\`.github/workflows/\`, \`tests/\`, \`scripts/dev/\`):** Added self-contained \`sync-and-deploy.yml\`, \`ci.yml\`, \`auto-changelog.yml\`, \`scripts/ops/updateChangelog.mjs\` (\`npm run changelog\`), \`scripts/ops/updateReadme.mjs\` (\`npm run readme\`), native \`node:test\` verification suite (\`5/5\` passing), and local preview server (\`npm run preview\`).

### Changed
- **100% Design & Component Parity with \`joycemeyer-fa.github.io\`:** Aligned \`public/assets/css/styles.css\`, \`public/assets/js/app.js\`, \`public/assets/js/search.js\`, and \`scripts/build/buildSite.mjs\` (section headers, Bible book grid with live \`#bible-book-filter\` and chapter buttons, resource subpages with breadcrumbs, unified modals, Two-Click YouTube privacy wall, and live \`[data-live-stat]\` counters).
- **Responsive Header & Navigation Breakpoints:** Standardized header container width to \`1400px\`, equalized primary navigation link sizing, set tablet header switch to \`1280px\`, and raised inline desktop search breakpoint to \`1500px\`.
- **German Resource Separation:** Cleaned \`data/de_resources.json\` and \`scripts/sync/resourcesSync.mjs\` so \`/podcasts/\` (3 items) and \`/ebooks/\` (9 everyday guides) are strictly separated without navigation duplicates, and decoded remaining \`&#038;\` HTML entities.
- **CI/CD Concurrency & Automated Archive Persistence:** Moved GitHub Actions concurrency to the job level and configured \`contents: write\` in \`.github/workflows/sync-and-deploy.yml\` to automatically commit and push updated \`data/archive/*.json\`, \`data/de_resources.json\`, and \`README.md\` snapshots on scheduled/manual runs (\`[skip ci]\`).

### Fixed
- **LTR Layout & Dropdowns:** Fixed \`.filter-bar select\` arrow positioning (\`right 0.75rem center\`), \`.header-search-form .live-search-dropdown\` alignment (\`inset-inline-end: 0\`), always-visible header search icon button, and \`.books-grid\` / \`.book-tile\` sizing (\`minmax(195px, 1fr)\`) to prevent text/badge overflow.
- **Mobile Modal & Cookie Banner Scrolling:** Fixed mobile modal and cookie banner scroll behavior using \`dvh\` viewport units and \`touch-action: pan-y\`.
- **Mobile & Safari Search Input Appearance:** Matched mobile and tablet search bar styling with desktop header search across Safari and Chrome.

### Updated
- **Project Documentation (\`.agent/\` & \`README.md\`):** Rewrote \`README.md\` in English for parity across all three repositories and updated \`.agent/architecture/DESIGN_SYSTEM.md\`, \`.agent/ops/AUTOMATION.md\`, and \`.agent/TASKS.md\`.

### Improved
- **Unified Custom Scrollbars:** Applied consistent custom thin scrollbars with rounded-corner track inset (\`margin-block: 8px\`, \`scrollbar-gutter: stable\`) and smooth touch scrolling (\`touch-action: pan-y\`) across \`.live-search-dropdown\`, \`.mobile-drawer\`, \`.modal-body\`, and \`.cookie-banner\`.

### Removed
- **Duplicate Resource Entries, Video Boilerplate & Native Button Background:** Removed duplicate navigation items from German podcasts/ebooks, stripped promo blocks, hashtags, and newsletter boilerplate from synced YouTube descriptions via \`cleanVideoTitle()\` / \`cleanVideoDescription()\`, and removed native browser button background artifacts on the mobile search submit button.

### Security
- **Zero-Tracking & Strict CSP Controls:** Enforced self-hosted fonts (\`font-src 'self'\`), XSS sanitization, parameterized SQLite queries, SHA-256 content deduplication, Bible publisher copyright gating (\`LUT2017\`, \`NLB\`, \`NGU2011\`, \`HFA\`), and Two-Click YouTube privacy wall (\`youtube-nocookie.com\` loaded only after consent).
`;

const BASELINE_SUBJECTS = new Set([
  'feat: core SQLite/FTS5 pipeline, content sync, and static site generator',
  'ci: add GitHub Actions sync, deploy, CI, and changelog workflows',
  'docs: add README, CHANGELOG, and .agent architecture & ops documentation',
]);

/** Reads Git commit log as structured { hash, date, subject } records. */
function readGitCommits() {
  try {
    const raw = execFileSync(
      'git',
      ['log', '--pretty=format:%h%x09%ad%x09%s', '--date=short'],
      { cwd: ROOT_DIR, encoding: 'utf8' }
    );
    return raw
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [hash, date, subject] = line.split('\t');
        return { hash, date, subject };
      })
      .filter(
        (c) =>
          c.hash &&
          !BASELINE_SUBJECTS.has(c.subject) &&
          !c.subject.startsWith('docs(changelog):') &&
          !c.subject.startsWith('docs: update CHANGELOG.md') &&
          !c.subject.startsWith('docs(readme):') &&
          !c.subject.startsWith('chore(sync):')
      );
  } catch {
    return [];
  }
}

function readExistingAutoSyncEntries() {
  if (!fs.existsSync(CHANGELOG_PATH)) return '';
  const prev = fs.readFileSync(CHANGELOG_PATH, 'utf8');
  const startIdx = prev.indexOf(AUTO_SYNC_START);
  const endIdx = prev.indexOf(AUTO_SYNC_END);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) return '';
  return prev.slice(startIdx + AUTO_SYNC_START.length, endIdx).trim();
}

function buildAutoSyncSection(postsLabel) {
  const { todayIso, counts } = collectSnapshotMetrics();
  const entry = `## [Auto-Sync ${todayIso}] - ${todayIso}

### Automatically Updated (\`github-actions[bot]\`)
- Static site rebuilt (**${counts.htmlCount}** HTML pages, **${counts.totalSearch}** search index entries).
- Content snapshot: **${counts.devotionals}** devotionals, **${counts.posts}** ${postsLabel}, **${counts.totalVideos}** videos & Shorts (**${counts.videosOnly}** videos + **${counts.shortsOnly}** Shorts).
- \`README.md\` snapshot metrics and cached archives updated to \`${todayIso}\`.`;

  const existing = readExistingAutoSyncEntries();
  if (!existing) return entry;
  const heading = `## [Auto-Sync ${todayIso}] - ${todayIso}`;
  const blocks = existing.split(/(?=^## \[Auto-Sync )/m).map((b) => b.trim()).filter(Boolean);
  const filtered = blocks.filter((b) => !b.startsWith(heading));
  return [entry, ...filtered].join('\n\n');
}

/** Escapes HTML angle brackets outside inline backtick spans so tags like `<code>` render safely in Markdown. */
function formatCommitSubject(subject) {
  return String(subject || '')
    .split(/(`[^`]*`)/g)
    .map((part) => (part.startsWith('`') && part.endsWith('`') ? part : part.replace(/</g, '&lt;').replace(/>/g, '&gt;')))
    .join('');
}

/** Generates updated CHANGELOG.md grouped by commit date above the historical baseline. */
export function updateChangelogFile({ autoSync = false, postsLabel = 'articles & reading plans' } = {}) {
  const commits = readGitCommits();
  const byDate = new Map();
  for (const c of commits) {
    if (!byDate.has(c.date)) byDate.set(c.date, []);
    byDate.get(c.date).push(c);
  }

  const autoSections = [];
  for (const [date, items] of byDate.entries()) {
    autoSections.push(`## [Commits] - ${date}\n`);
    for (const item of items) {
      autoSections.push(`- \`${item.hash}\` – ${formatCommitSubject(item.subject)}`);
    }
    autoSections.push('');
  }

  const autoSyncBody = autoSync ? buildAutoSyncSection(postsLabel) : readExistingAutoSyncEntries();
  const autoSyncBlock = autoSyncBody
    ? `${AUTO_SYNC_START}\n${autoSyncBody}\n${AUTO_SYNC_END}\n\n`
    : '';

  const content = `# Changelog

All notable changes to \`joycemeyer-de.github.io\` are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

${BASELINE_MARKER}
${autoSections.join('\n')}${autoSections.length ? '\n' : ''}${autoSyncBlock}${HISTORICAL_BASELINE}`;

  const prev = fs.existsSync(CHANGELOG_PATH) ? fs.readFileSync(CHANGELOG_PATH, 'utf8') : '';
  if (prev === content) {
    return { changed: false, commitCount: commits.length };
  }
  fs.writeFileSync(CHANGELOG_PATH, content, 'utf8');
  return { changed: true, commitCount: commits.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const autoSync = process.argv.includes('--auto-sync');
  const result = updateChangelogFile({ autoSync, postsLabel: 'articles & reading plans' });
  console.log('CHANGELOG.md update result:', result);
}
