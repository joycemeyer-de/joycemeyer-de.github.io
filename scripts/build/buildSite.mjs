import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from '../../db/database.mjs';
import { escapeHtml } from '../sync/sourceAdapter.mjs';
import { buildSearchableGerman, formatGermanDate } from '../sync/textNormalizer.mjs';
import { buildBibleComUrl } from '../sync/bibleParser.mjs';
import { formatDateInTimezone } from '../sync/dailySelector.mjs';
import { loadCachedResources } from '../sync/resourcesSync.mjs';
import { highlightCode } from './syntaxHighlight.mjs';
import { buildMultiLangExamples, buildMultiEndpointCurlExamples, renderMultiLangExplorer } from './docsExamples.mjs';
import {
  renderLayout,
  renderContentCard,
  renderTranslationSelector,
  renderPagination,
  renderDateBadge,
  renderShareBar,
  withBase,
  contentUrl,
  CONTENT_TYPE_LABELS,
} from './templates.mjs';
import {
  syncShortLinks,
  renderShortLinkRedirectHtml,
  resolvePreviewImage,
} from './shortLinks.mjs';
import { renderIcon } from './icons.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function sanitizeSafeUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '#';
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return s;
  } catch {
    return '#';
  }
  return '#';
}
const ROOT_DIR = path.resolve(__dirname, '../..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const CONFIG_DIR = path.join(ROOT_DIR, 'config');

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function renderBibleRefsChips(refs) {
  if (!refs || refs.length === 0) return '';
  return `
    <div style="margin-top:1.5rem;">
      <h2 style="font-size:1rem;margin:0 0 0.6rem;">Genannte Bibelstellen:</h2>
      <div class="bible-ref-chips">
        ${refs
          .map(
            (r) => `
          <button type="button" class="bible-ref-chip"
            data-open-bible-modal
            data-ref-display="${escapeHtml(r.display_local)}"
            data-ref-path="${escapeHtml(r.bible_com_path)}">
            ${renderIcon('bible', 14)} ${escapeHtml(r.display_local)}
          </button>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

export function buildStaticSite(options = {}) {
  const siteConfigBase = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'site.json'), 'utf8'));
  const siteConfig = {
    ...siteConfigBase,
    basePath: options.basePath ?? process.env.BASE_PATH ?? siteConfigBase.basePath ?? '',
    siteUrl: options.siteUrl ?? process.env.SITE_URL ?? siteConfigBase.siteUrl,
  };

  const outDir = options.distDir || DIST_DIR;
  const db = openDatabase(options.dbPath);
  const basePath = siteConfig.basePath || '';

  try {
    const categories = db
      .prepare(`
        SELECT cat.*, COUNT(DISTINCT c.id) AS item_count
        FROM categories cat
        LEFT JOIN content_categories cc ON cc.category_id = cat.id
        LEFT JOIN contents c ON c.id = cc.content_id AND c.status = 'published'
        GROUP BY cat.id
        ORDER BY cat.sort_order ASC
      `)
      .all();
    const translations = db
      .prepare(`
        SELECT bt.*, bp.status, bp.allow_full_text_display, bp.copyright_text_local, bp.required_copyright_text, bp.license_type
        FROM bible_translations bt
        LEFT JOIN bible_permissions bp ON bp.translation_code = bt.code
        WHERE bt.is_active = 1
        ORDER BY bt.is_default DESC, bt.code ASC
      `)
      .all();

    const defaultTranslation = translations.find((t) => t.is_default) || translations[0];
    const versionIdMap = Object.fromEntries(translations.map((t) => [t.code, t.youversion_version_id]));
    const versionIdMapJson = JSON.stringify(versionIdMap);

    const allContents = db
      .prepare(`
        SELECT
          c.*,
          vm.youtube_video_id, vm.kind AS video_kind, vm.duration_seconds, vm.duration_text,
          vm.view_count, vm.playlist_title, vm.playlist_id, vm.ai_summary,
          cp.copyright_notice_local, cp.source_url AS copyright_source_url
        FROM contents c
        LEFT JOIN video_metadata vm ON vm.content_id = c.id
        LEFT JOIN copyright_permissions cp ON cp.id = c.copyright_permission_id
        WHERE c.status = 'published'
        ORDER BY c.published_at DESC, c.id DESC
      `)
      .all();

    const catsByContentId = new Map();
    for (const row of db
      .prepare(`
        SELECT cc.content_id, cat.id, cat.slug, cat.name_local, cat.icon
        FROM content_categories cc
        INNER JOIN categories cat ON cat.id = cc.category_id
        ORDER BY cc.confidence DESC
      `)
      .all()) {
      if (!catsByContentId.has(row.content_id)) catsByContentId.set(row.content_id, []);
      catsByContentId.get(row.content_id).push(row);
    }

    const refsByContentId = new Map();
    for (const row of db
      .prepare(`
        SELECT cbr.content_id, br.*
        FROM content_bible_references cbr
        INNER JOIN bible_references br ON br.id = cbr.bible_reference_id
        ORDER BY br.id ASC
      `)
      .all()) {
      if (!refsByContentId.has(row.content_id)) refsByContentId.set(row.content_id, []);
      refsByContentId.get(row.content_id).push(row);
    }

    for (const item of allContents) {
      item.categories = catsByContentId.get(item.id) || [];
      item.bibleRefs = refsByContentId.get(item.id) || [];
    }

    const contentById = new Map(allContents.map((c) => [c.id, c]));
    const devotionals = allContents.filter((c) => c.content_type === 'devotional');
    const posts = allContents.filter((c) => c.content_type === 'post' || c.content_type === 'article');
    const videos = allContents.filter((c) => c.content_type === 'video' || c.content_type === 'short');

    const dailyHighlightsRows = db.prepare('SELECT * FROM daily_highlights ORDER BY highlight_date ASC').all();
    const dailyVersesRows = db
      .prepare(`
        SELECT dv.*, br.ref_key, br.book_code, br.book_name_local, br.chapter, br.verse_start, br.verse_end, br.display_local, br.bible_com_path
        FROM daily_bible_verses dv
        INNER JOIN bible_references br ON br.id = dv.bible_reference_id
        ORDER BY dv.verse_date ASC
      `)
      .all();

    const todayIso = formatDateInTimezone(new Date(), siteConfig.timezone);
    const todayHighlightRow =
      dailyHighlightsRows.find((r) => r.highlight_date === todayIso) || dailyHighlightsRows[0];
    const todayHighlight = todayHighlightRow
      ? contentById.get(todayHighlightRow.content_id) || devotionals[0] || allContents[0]
      : devotionals[0] || allContents[0];

    const todayVerseRow =
      dailyVersesRows.find((r) => r.verse_date === todayIso) || null;

    const bibleBooks = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'bible-books.json'), 'utf8'));
    const allRefs = db.prepare('SELECT * FROM bible_references ORDER BY book_code ASC, chapter ASC').all();
    const refsByBook = new Map();
    for (const r of allRefs) {
      if (!refsByBook.has(r.book_code)) refsByBook.set(r.book_code, []);
      refsByBook.get(r.book_code).push(r);
    }

    const resourcesData = loadCachedResources();

    // Clean & copy static assets
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });
    copyDirRecursive(PUBLIC_DIR, outDir);

    const sitemapRoutes = [];
    let totalPages = 0;

    function writePage(route, html) {
      const cleanRoute = route.startsWith('/') ? route : `/${route}`;
      const filePath =
        cleanRoute === '/'
          ? path.join(outDir, 'index.html')
          : cleanRoute.endsWith('.html')
          ? path.join(outDir, cleanRoute.slice(1))
          : path.join(outDir, cleanRoute.slice(1), 'index.html');
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, html, 'utf8');
      if (!cleanRoute.endsWith('404.html')) {
        sitemapRoutes.push(cleanRoute);
      }
      totalPages += 1;
    }

    function writeJson(relPath, data) {
      const filePath = path.join(outDir, relPath.replace(/^\/+/, ''));
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, JSON.stringify(data), 'utf8');
    }

    function writeFileEnsuringDir(filePath, content) {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, content, 'utf8');
    }

    // Client JSON data files
    const dailyHighlightsMap = {};
    for (const row of dailyHighlightsRows) {
      const item = contentById.get(row.content_id);
      if (!item) continue;
      dailyHighlightsMap[row.highlight_date] = {
        slug: item.slug,
        title: item.title,
        description: item.description,
        url: contentUrl('', item),
      durationText: item.duration_text || '',
      youtubeId: item.youtube_video_id || '',
      sourceUrl: item.devotional_url || item.external_url || '',
        dateDisplay: formatGermanDate(item.published_at).formatted,
      };
    }
    if (todayHighlight) {
      dailyHighlightsMap._fallback = {
        slug: todayHighlight.slug,
        title: todayHighlight.title,
        description: todayHighlight.description,
        url: contentUrl('', todayHighlight),
        dateDisplay: formatGermanDate(todayHighlight.published_at).formatted,
      };
    }
    writeJson('/data/daily-highlights.json', dailyHighlightsMap);

    const dailyVersesMap = {};
    for (const row of dailyVersesRows) {
      dailyVersesMap[row.verse_date] = {
        refKey: row.ref_key,
        displayLocal: row.display_local,
        bibleComPath: row.bible_com_path,
        bibleComUrl: buildBibleComUrl(
          defaultTranslation.youversion_version_id,
          row.book_code,
          row.chapter,
          row.verse_start,
          row.verse_end
        ),
      };
    }
    writeJson('/data/daily-verses.json', dailyVersesMap);
    writeJson('/data/bible-translations.json', translations);

    const searchIndex = allContents.map((item) => ({
      id: item.id,
      type: item.content_type,
      title: item.title,
      description: item.description,
      date: item.published_at,
      dateDisplay: formatGermanDate(item.published_at).shortDate,
      url: contentUrl('', item),
      durationText: item.duration_text || '',
      youtubeId: item.youtube_video_id || '',
      sourceUrl: item.devotional_url || item.external_url || '',
      categories: item.categories.map((c) => c.slug),
      categoryNames: item.categories.map((c) => c.name_local),
      tNorm: buildSearchableGerman(item.title),
      dNorm: buildSearchableGerman(`${item.description} ${item.playlist_title || ''} ${item.body_markdown} ${item.ai_summary || ''}`),
      cNorm: buildSearchableGerman(item.categories.map((c) => c.name_local).join(' ')),
      rNorm: buildSearchableGerman(item.bibleRefs.map((r) => r.display_local).join(' ')),
      bibleBooks: Array.from(new Set(item.bibleRefs.map((r) => r.book_code).filter(Boolean))),
      bibleChapters: Array.from(new Set(item.bibleRefs.filter((r) => r.book_code && r.chapter).map((r) => `${r.book_code}.${r.chapter}`))),
    }));
    writeJson('/data/search-index.json', searchIndex);

    const { map: shortLinkMap, allLinks: shortLinksAll } = syncShortLinks(db, {
      siteConfig,
      basePath,
      contents: allContents,
      categories,
      resourcePages: [
        { key: 'resources', route: '/resources/', title: 'Offizielle deutsche Ressourcen', description: 'Lesepläne, Podcasts, E-Books und TV-Sendezeiten auf Deutsch' },
        { key: 'reading-plans', route: '/reading-plans/', title: 'Lesepläne', description: 'Deutsche Bibel-Lesepläne von Joyce Meyer' },
        { key: 'podcasts', route: '/podcasts/', title: 'Podcasts & Audio', description: 'Deutsche Predigten und Podcasts zum Anhören' },
        { key: 'ebooks', route: '/ebooks/', title: 'Bücher', description: 'Offizielle deutsche Bücher von Joyce Meyer' },
        { key: 'ratgeber', route: '/ratgeber/', title: 'Alltagsratgeber', description: 'Kostenlose geistliche Alltagsratgeber auf joyce-meyer.de' },
        { key: 'zeugnisse', route: '/zeugnisse/', title: 'Zeugnisse', description: 'Ermutigende Lebensgeschichten und Zeugnisse auf joyce-meyer.de' },
        { key: 'tv-schedule', route: '/tv-schedule/', title: 'TV & Sendezeiten', description: 'Sendezeiten der deutschen Joyce-Meyer-Sendungen' },
      ],
      staticPages: [
        { key: 'bible', route: '/bible/', title: 'Deutsche Bibelübersicht', description: 'Alle 66 Bücher der Bibel mit Direktlinks zu Bible.com' },
        { key: 'about-jm', route: '/about-joyce-meyer/', title: 'Über Joyce Meyer', description: 'Biografie und offizielle deutsche Kanäle von Joyce Meyer' },
      ],
    });

    const siteRootUrl = siteConfig.siteUrl.replace(/\/+$/, '');
    function shortInfoForKey(entityKey) {
      const link = shortLinkMap.get(entityKey);
      if (!link) return { shortCode: null, shortUrl: null };
      return {
        shortCode: link.code,
        shortUrl: `${siteRootUrl}${withBase(basePath, `/s/${link.code}/`)}`,
      };
    }

    for (const link of shortLinksAll) {
      writeFileEnsuringDir(
        path.join(outDir, 's', link.code, 'index.html'),
        renderShortLinkRedirectHtml({ siteConfig, basePath, link })
      );
    }

    // 1. HOME PAGE (/)
    const currentDevotionals = devotionals.filter(
      (d) => String(d.published_at || '').slice(0, 10) <= todayIso
    );
    const featuredDevotionals = (currentDevotionals.length > 0 ? currentDevotionals : devotionals).slice(0, 6);
    const latestVideos = videos.slice(0, 6);
    const heroFeatured = currentDevotionals[0] || devotionals[0] || allContents[0] || null;
    const homeHtml = renderLayout({
      siteConfig,
      title: '',
      canonicalPath: '/',
      activeNav: 'home',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: siteConfig.siteName,
        url: siteConfig.siteUrl,
        inLanguage: 'de-DE',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteConfig.siteUrl}/search/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      bodyHtml: `
        <section class="hero-section">
          <div class="container hero-grid">
            <div>
              <span class="badge badge-accent">${renderIcon('sparkles', 14)} Unabhängiges Archiv · Joyce Meyer Deutsch</span>
              <h1 class="hero-title"><span class="gradient-text">Tägliche Andachten, Videos</span> und biblische Ermutigung auf Deutsch</h1>
              <p class="hero-lead">${escapeHtml(siteConfig.siteDescription)}</p>
              <div class="hero-actions">
                <a class="btn btn-primary" href="${withBase(basePath, '/devotionals/')}">${renderIcon('devotional', 16)} Tägliche Andachten</a>
                <a class="btn btn-secondary" href="${withBase(basePath, '/videos/')}">${renderIcon('video', 16)} Videos ansehen</a>
                <a class="btn btn-ghost" href="${withBase(basePath, '/bible/')}">${renderIcon('bible', 16)} Bibelstellen</a>
              </div>
              <div class="hero-kpis" aria-label="Statistiken">
                <div class="kpi-tile"><span class="kpi-value" data-live-stat="devotionals">${devotionals.length}</span><span class="kpi-label">Tägliche Andachten</span></div>
                <div class="kpi-tile"><span class="kpi-value" data-live-stat="videos">${videos.length}</span><span class="kpi-label">Videos &amp; Shorts</span></div>
                <div class="kpi-tile"><span class="kpi-value" data-live-stat="categories">${categories.length}</span><span class="kpi-label">Themenbereiche</span></div>
                <div class="kpi-tile"><span class="kpi-value" data-live-stat="bibleBooks">${bibleBooks.length}</span><span class="kpi-label">Bücher der Bibel</span></div>
              </div>
            </div>
            ${
              heroFeatured
                ? `
              <article class="hero-featured-card">
                <div class="card-meta" style="margin-bottom:0.5rem;">
                  <span class="badge">Empfohlene Andacht</span>
                  ${renderDateBadge(heroFeatured.published_at)}
                </div>
                <h2 style="margin:0 0 0.6rem;font-size:1.25rem;">
                  <a href="${escapeHtml(contentUrl(basePath, heroFeatured))}" style="color:var(--text-primary);">${escapeHtml(heroFeatured.title)}</a>
                </h2>
                <p style="margin:0 0 1.1rem;color:var(--text-secondary);font-size:0.95rem;">${escapeHtml(heroFeatured.description)}</p>
                <a class="btn btn-primary btn-sm" href="${escapeHtml(contentUrl(basePath, heroFeatured))}">${renderIcon('book-open', 15)} Weiterlesen</a>
              </article>
            `
                : ''
            }
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="daily-grid">
              ${
                todayHighlight
                  ? `
                <article id="daily-highlight-card" class="daily-card daily-card-primary" data-date="${escapeHtml(todayIso)}">
                  <div class="card-meta">
                    <span class="badge">${renderIcon('sparkles', 14)} Impuls des Tages</span>
                    ${renderDateBadge(todayHighlight.published_at)}
                    <span class="badge badge-neutral">${escapeHtml(CONTENT_TYPE_LABELS[todayHighlight.content_type] || todayHighlight.content_type)}</span>
                  </div>
                  <h2 style="margin:0;font-size:1.25rem;">
                    <a data-daily-title href="${escapeHtml(contentUrl(basePath, todayHighlight))}" style="color:var(--text-primary);">${escapeHtml(todayHighlight.title)}</a>
                  </h2>
                  <p class="text-justify" data-daily-excerpt style="margin:0;color:var(--text-secondary);">${escapeHtml(todayHighlight.description)}</p>
                  <div style="margin-top:auto;">
                    <a data-daily-cta class="btn btn-primary btn-sm" href="${escapeHtml(contentUrl(basePath, todayHighlight))}">${renderIcon('sparkles', 15)} Heutigen Impuls lesen</a>
                  </div>
                </article>
              `
                  : ''
              }
                <article id="daily-verse-card" class="daily-card daily-card-accent" data-date="${todayVerseRow ? escapeHtml(todayVerseRow.verse_date) : ''}">
                  <div class="card-meta">
                    <span class="badge badge-accent">Bibelvers des Tages</span>
                    <span data-active-translation-label>${escapeHtml(defaultTranslation.name_local)} (${escapeHtml(defaultTranslation.code)})</span>
                  </div>
                  <h2 data-verse-display style="margin:0;font-size:1.35rem;color:var(--brand-accent);">${todayVerseRow ? escapeHtml(todayVerseRow.display_local) : 'Aktuell nicht verfügbar'}</h2>
                  <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">
                    Aus Respekt vor den Urheberrechten der Bibelübersetzungen wird der Volltext direkt über offizielle Bible.com-Links geöffnet.
                  </p>
                  <div class="verse-actions" style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:auto;">
                    <button type="button" class="btn btn-primary btn-sm"
                      ${todayVerseRow ? '' : 'hidden '}data-open-bible-modal
                      data-default-ref-display="${todayVerseRow ? escapeHtml(todayVerseRow.display_local) : ''}"
                      data-ref-display="${todayVerseRow ? escapeHtml(todayVerseRow.display_local) : ''}"
                      data-ref-path="${todayVerseRow ? escapeHtml(todayVerseRow.bible_com_path) : ''}">${renderIcon('bible', 15)} Im Bibel-Fenster öffnen</button>
                    <a class="btn btn-secondary btn-sm"
                      ${todayVerseRow ? '' : 'hidden '}data-bible-path="${todayVerseRow ? escapeHtml(todayVerseRow.bible_com_path) : ''}"
                      href="${todayVerseRow ? escapeHtml(
                        buildBibleComUrl(defaultTranslation.youversion_version_id, todayVerseRow.book_code, todayVerseRow.chapter, todayVerseRow.verse_start, todayVerseRow.verse_end)
                      ) : '#'}" target="_blank" rel="noopener noreferrer">${renderIcon('external', 14)} Auf Bible.com lesen</a>
                  </div>
                </article>
            </div>
          </div>
        </section>

        <section class="section section-alt">
          <div class="container">
            <div class="section-header">
              <div>
                <h2 class="section-title">Aktuelle tägliche Andachten</h2>
                <p class="section-subtitle">Automatisch synchronisierte deutsche Andachten von Joyce Meyer Ministries</p>
              </div>
              <a class="btn btn-ghost btn-sm" href="${withBase(basePath, '/devotionals/')}">Alle ansehen (${devotionals.length}) ${renderIcon('arrowRight', 15)}</a>
            </div>
            <div class="cards-grid">
              ${featuredDevotionals.map((d) => renderContentCard(basePath, d)).join('')}
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="section-header">
              <div>
                <h2 class="section-title">Neueste YouTube-Videos</h2>
                <p class="section-subtitle">Sendungen von „Das Leben genießen“ und Shorts mit Zwei-Klick-Datenschutz</p>
              </div>
              <a class="btn btn-ghost btn-sm" href="${withBase(basePath, '/videos/')}">Alle ansehen (${videos.length}) ${renderIcon('arrowRight', 15)}</a>
            </div>
            <div class="cards-grid">
              ${latestVideos.map((v) => renderContentCard(basePath, v)).join('')}
            </div>
          </div>
        </section>

        <section class="section section-alt">
          <div class="container">
            <div class="section-header">
              <div>
                <h2 class="section-title">Beliebte Themen</h2>
                <p class="section-subtitle">Einheitliche Kategorisierung für alle Andachten, Beiträge und Videos</p>
              </div>
              <a class="btn btn-ghost btn-sm" href="${withBase(basePath, '/categories/')}">Alle Themen ${renderIcon('arrowRight', 15)}</a>
            </div>
            <div class="categories-grid">
              ${categories
                .map(
                  (c) => `
                <a class="card" href="${withBase(basePath, `/categories/${c.slug}/`)}" style="text-decoration:none;">
                  <div class="card-meta" style="justify-content:space-between;">
                    <span class="cat-icon-box">${renderIcon(c.icon, 19)}</span>
                    <span class="badge">${c.item_count} Inhalte</span>
                  </div>
                  <h3 class="card-title">${escapeHtml(c.name_local)}</h3>
                  <p class="card-excerpt" style="font-size:0.86rem;">${escapeHtml(c.description_local)}</p>
                </a>
              `
                )
                .join('')}
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="section-header">
              <div>
                <h2 class="section-title">Neueste Beiträge &amp; Lesepläne</h2>
                <p class="section-subtitle">Geistliche Ermutigungen und praktische Beiträge auf Deutsch</p>
              </div>
              <a class="btn btn-ghost btn-sm" href="${withBase(basePath, '/posts/')}">Alle ansehen (${posts.length}) ${renderIcon('arrowRight', 15)}</a>
            </div>
            <div class="cards-grid">
              ${posts.slice(0, 3).map((p) => renderContentCard(basePath, p)).join('')}
            </div>
          </div>
        </section>
      `,
    });
    writePage('/', homeHtml);

    // 2. LISTING & DETAIL PAGES (Devotionals, Posts, Videos)
    function buildPaginatedSection({ items, perPage, sectionRoot, title, subtitle, navKey }) {
      const totalPages = Math.max(1, Math.ceil(items.length / perPage));
      const filterPanelHtml = `
        <div id="section-filter-panel" class="section-filter-collapse" data-section-filter-root data-section-scope="${escapeHtml(navKey)}" data-section-total="${items.length}" data-count-tpl="{n} von ${items.length} Inhalten" hidden>
          <div class="section-filter-top">
            <span class="badge" data-section-count hidden></span>
            <div class="drp-wrap" data-section-book-picker>
              <button type="button" class="drp-trigger" data-section-book-trigger aria-haspopup="dialog" aria-expanded="false">
                ${renderIcon('bible', 16)}
                <span class="drp-trigger-text">
                  <span class="drp-trigger-preset" data-section-book-label>Alle Bibelbücher</span>
                </span>
                <span class="drp-trigger-chevron" aria-hidden="true">${renderIcon('chevronDown', 14)}</span>
              </button>
              <button type="button" class="drp-clear" data-section-book-clear aria-label="Bibelbuchfilter löschen" title="Bibelbuchfilter löschen" hidden>${renderIcon('x', 14)}</button>
              <div class="drp-popover book-popover" data-section-book-popover role="dialog" aria-label="Bibelbuch auswählen" hidden>
                <div class="book-popover-head">
                  <div class="book-popover-search-wrap">
                    ${renderIcon('search', 15)}
                    <input type="search" class="book-popover-search" data-section-book-search placeholder="Bibelbuch suchen..." aria-label="Bibelbuch suchen" autocomplete="off">
                  </div>
                  <button type="button" class="drp-close-btn" data-section-book-close aria-label="Schließen" data-tooltip="Schließen">${renderIcon('x', 14)}</button>
                </div>
                <div class="book-popover-translations" role="group" aria-label="Übersetzung wählen">
                  ${translations.map((t) => `<button type="button" class="book-tr-btn" data-translation-code="${escapeHtml(t.code)}" aria-pressed="false">${escapeHtml(t.code)}</button>`).join('')}
                </div>
                <div class="book-popover-list" data-section-book-list>
                  <button type="button" class="drp-preset-btn is-active" data-book="all" data-book-label="Alle Bibelbücher">Alle Bibelbücher</button>
                  <div class="book-group-heading" data-book-group="OT"><span>Altes Testament</span><span class="book-group-count">39</span></div>
                  ${bibleBooks.filter((b) => b.testament === 'OT').map((b) => `<button type="button" class="drp-preset-btn" data-book="${escapeHtml(b.usfm)}" data-default-book-name="${escapeHtml(b.nameLocal)}" data-book-testament="OT" data-book-label="${escapeHtml(b.nameLocal)}" data-book-chapters="${escapeHtml(String(b.chapters))}" data-book-search="${escapeHtml([b.nameLocal, b.usfm, ...(b.aliases || [])].join(' ').toLowerCase())}">${escapeHtml(b.nameLocal)}</button>`).join('')}
                  <div class="book-group-heading book-group-nt" data-book-group="NT"><span>Neues Testament</span><span class="book-group-count">27</span></div>
                  ${bibleBooks.filter((b) => b.testament === 'NT').map((b) => `<button type="button" class="drp-preset-btn" data-book="${escapeHtml(b.usfm)}" data-default-book-name="${escapeHtml(b.nameLocal)}" data-book-testament="NT" data-book-label="${escapeHtml(b.nameLocal)}" data-book-chapters="${escapeHtml(String(b.chapters))}" data-book-search="${escapeHtml([b.nameLocal, b.usfm, ...(b.aliases || [])].join(' ').toLowerCase())}">${escapeHtml(b.nameLocal)}</button>`).join('')}
                  <p class="book-popover-empty" data-section-book-empty hidden>Kein Bibelbuch gefunden.</p>
                </div>
                <div class="book-popover-chapters" data-section-book-chapters></div>
              </div>
            </div>
            <div class="drp-wrap" data-section-date-picker>
              <button type="button" class="drp-trigger" data-section-date-trigger aria-haspopup="dialog" aria-expanded="false">
                ${renderIcon('calendar', 16)}
                <span class="drp-trigger-text">
                  <span class="drp-trigger-preset" data-section-date-label>Gesamter Zeitraum</span>
                  <span class="drp-trigger-range" data-section-date-range hidden></span>
                </span>
                <span class="drp-trigger-chevron" aria-hidden="true">${renderIcon('chevronDown', 14)}</span>
              </button>
              <button type="button" class="drp-clear" data-section-date-clear aria-label="Datumsfilter löschen" title="Datumsfilter löschen" hidden>${renderIcon('x', 14)}</button>
              <div class="drp-popover" data-section-date-popover role="dialog" aria-label="Zeitraum auswählen" hidden></div>
            </div>
          </div>
          <div class="filter-bar bible-filter-bar" role="region" aria-label="Inhalte filtern">
            <div class="search-input-wrap">
              ${renderIcon('search', 16)}
              <input type="search" data-section-q data-live-search-input placeholder="Titel oder Stichwort filtern..." aria-label="Treffer filtern" autocomplete="off">
              <div class="live-search-dropdown" data-live-search-dropdown role="listbox" hidden></div>
            </div>
            ${
              navKey === 'videos'
                ? `<div class="select-icon-wrap">
              ${renderIcon('layers', 15)}
              <select data-section-type aria-label="Video-Typ">
                <option value="">Alle Videos &amp; Shorts</option>
                <option value="video" data-icon="video">Videos</option>
                <option value="short" data-icon="short">Shorts</option>
              </select>
            </div>`
                : ''
            }
            <div class="select-icon-wrap">
              ${renderIcon('tag', 15)}
              <select data-section-category aria-label="Thema">
                <option value="" data-icon="categories">Alle Themen</option>
                ${categories.map((c) => `<option value="${escapeHtml(c.slug)}" data-icon="${escapeHtml(c.icon || 'tag')}">${escapeHtml(c.name_local)}</option>`).join('')}
              </select>
            </div>
            <div class="select-icon-wrap">
              ${renderIcon('sliders', 15)}
              <select data-section-sort aria-label="Sortierung">
                <option value="relevance">Relevanz</option>
                <option value="date_desc">Neueste</option>
                <option value="date_asc">Älteste</option>
                <option value="title_asc">Titel A–Z</option>
                <option value="title_desc">Titel Z–A</option>
              </select>
            </div>
            <div class="filter-bar-actions">
              <button type="button" class="btn btn-primary" data-section-submit>${renderIcon('search', 15)} Suchen</button>
              <button type="button" class="btn btn-icon-reset" data-section-reset aria-label="Zurücksetzen" data-tooltip="Zurücksetzen" hidden>${renderIcon('trash', 15)}</button>
            </div>
          </div>
          <div class="search-compare-banner" data-section-compare-banner hidden></div>
        </div>
      `;
      for (let page = 1; page <= totalPages; page += 1) {
        const slice = items.slice((page - 1) * perPage, page * perPage);
        const route = page === 1 ? sectionRoot : `${sectionRoot}page/${page}/`;
        writePage(
          route,
          renderLayout({
            siteConfig,
            title: page === 1 ? title : `${title} – Seite ${page}`,
            description: subtitle,
            canonicalPath: route,
            activeNav: navKey,
            bodyHtml: `
              <section class="section">
                <div class="container">
                  <div class="section-header">
                    <div>
                      <h1 class="section-title">${escapeHtml(title)}</h1>
                      <p class="section-subtitle">${escapeHtml(subtitle)} - insgesamt ${items.length} Einträge (Seite ${page} von ${totalPages})</p>
                    </div>
                    <button type="button" class="btn btn-secondary btn-sm section-filter-toggle" data-section-filter-toggle aria-expanded="false" aria-controls="section-filter-panel">
                      ${renderIcon('sliders', 15)} <span>Filter</span>
                    </button>
                  </div>
                  ${filterPanelHtml}
                  ${
                    slice.length > 0
                      ? `<div class="cards-grid" data-section-grid>${slice.map((item) => renderContentCard(basePath, item)).join('')}</div>`
                      : `<div class="empty-state" data-section-grid>Noch keine Einträge vorhanden.</div>`
                  }
                  <div class="empty-state" data-section-empty hidden>
                    <p style="margin:0 0 0.75rem;">Keine passenden Inhalte für diese Filterauswahl gefunden.</p>
                    <button type="button" class="btn btn-secondary btn-sm" data-section-reset>${renderIcon('trash', 14)} Filter zurücksetzen</button>
                  </div>
                  <div data-section-pagination>${renderPagination(basePath, sectionRoot, page, totalPages)}</div>
                </div>
              </section>
            `,
          })
        );
      }
    }

    buildPaginatedSection({
      items: devotionals,
      perPage: siteConfig.pagination.devotionalsPerPage,
      sectionRoot: '/devotionals/',
      title: 'Tägliche Andachten',
      subtitle: 'Deutschsprachige tägliche Andachten von Joyce Meyer mit Bibelstellen',
      navKey: 'devotionals',
    });

    buildPaginatedSection({
      items: posts,
      perPage: siteConfig.pagination.postsPerPage,
      sectionRoot: '/posts/',
      title: 'Beiträge & Lesepläne',
      subtitle: 'Geistliche Impulse, Artikel und Lesepläne auf Deutsch',
      navKey: 'posts',
    });

    buildPaginatedSection({
      items: videos,
      perPage: siteConfig.pagination.videosPerPage,
      sectionRoot: '/videos/',
      title: 'YouTube-Videos & Shorts',
      subtitle: 'Offizielle deutschsprachige Predigten und Kurzimpulse von @JoyceMeyerDeutsch',
      navKey: 'videos',
    });

    // Detail pages
    for (const item of allContents) {
      const route = contentUrl('', item);
      const isVideo = item.content_type === 'video' || item.content_type === 'short';
      const activeNav = item.content_type === 'devotional' ? 'devotionals' : isVideo ? 'videos' : 'posts';
      const typeLabel = CONTENT_TYPE_LABELS[item.content_type] || item.content_type;
      const primaryCatSlug = item.categories[0]?.slug;
      const relatedItems = primaryCatSlug
        ? allContents
            .filter((other) => other.id !== item.id && other.categories.some((c) => c.slug === primaryCatSlug))
            .slice(0, 3)
        : [];

      const sectionRoute =
        item.content_type === 'devotional'
          ? '/devotionals/'
          : isVideo
          ? '/videos/'
          : '/posts/';
      const sectionLabel =
        item.content_type === 'devotional'
          ? 'Tägliche Andachten'
          : isVideo
          ? 'Videos'
          : 'Beiträge';

      const itemShort = shortInfoForKey(
        item.source_id ? `content:${item.source_id}` : `content:slug:${item.slug}`
      );
      writePage(
        route,
        renderLayout({
          siteConfig,
          title: item.title,
          description: item.description,
          canonicalPath: route,
          activeNav,
          ogImage: resolvePreviewImage(siteConfig, basePath, item),
          ogType: isVideo ? 'video.other' : 'article',
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': isVideo ? 'VideoObject' : 'Article',
            headline: item.title,
            name: item.title,
            description: item.description,
            datePublished: item.published_at,
            inLanguage: 'de-DE',
            author: { '@type': 'Person', name: 'Joyce Meyer' },
          },
          bodyHtml: `
            <section class="section">
              <div class="container prose-container">
                <nav class="breadcrumb" aria-label="Breadcrumb">
                  <a href="${withBase(basePath, '/')}">Startseite</a>
                  <span class="breadcrumb-sep" aria-hidden="true">/</span>
                  <a href="${withBase(basePath, sectionRoute)}">${escapeHtml(sectionLabel)}</a>
                  <span class="breadcrumb-sep" aria-hidden="true">/</span>
                  <span aria-current="page">${escapeHtml(item.title)}</span>
                </nav>
                <article class="prose-card">
                  <div class="card-meta" style="margin-bottom:0.8rem;">
                    <span class="badge">${escapeHtml(typeLabel)}</span>
                    ${renderDateBadge(item.published_at)}
                    ${item.categories
                      .map(
                        (c) =>
                          `<a class="badge badge-neutral" href="${withBase(basePath, `/categories/${c.slug}/`)}">${escapeHtml(c.name_local)}</a>`
                      )
                      .join('')}
                  </div>
                  ${
                    isVideo && item.playlist_title
                      ? `<div style="margin:-0.25rem 0 0.9rem;display:flex;flex-wrap:wrap;gap:0.45rem;"><a class="badge badge-accent" href="${withBase(basePath, `/search/?q=${encodeURIComponent(item.playlist_title)}`)}" title="Reihe / Playlist">${renderIcon('video', 13)} ${escapeHtml(item.playlist_title)}</a></div>`
                      : ''
                  }
                  <h1 style="margin:0 0 1.2rem;font-size:clamp(1.45rem,2.5vw,1.95rem);line-height:1.4;">${escapeHtml(item.title)}</h1>
                  ${
                    isVideo && item.youtube_video_id
                      ? `<div class="yt-embed-box" data-yt-embed="${escapeHtml(item.youtube_video_id)}" data-yt-title="${escapeHtml(item.title)}" style="margin-bottom:1.35rem;"></div>`
                      : ''
                  }
                  <div class="prose-body text-justify">
                    ${item.body_html || `<p>${escapeHtml(item.description)}</p>`}
                  </div>
                  ${
                    isVideo && item.ai_summary
                      ? `<div class="notice-box" style="margin:1.25rem 0;">
                          <strong>KI-Zusammenfassung (Video):</strong>
                          <p class="text-justify" style="margin:0.35rem 0 0;">${escapeHtml(item.ai_summary)}</p>
                        </div>`
                      : ''
                  }
                  ${
                    isVideo
                      ? `
                    <section class="share-bar" aria-label="Offizielle Kanäle">
                      <div class="share-bar-header">
                        <span class="share-bar-label">${renderIcon('globe', 16)} <span>Offizielle Kanäle</span></span>
                      </div>
                      <div class="share-buttons">
                        <a class="share-btn" href="${escapeHtml(siteConfig.officialSiteUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Offizielle Website (joyce-meyer.de)" title="Offizielle Website (joyce-meyer.de)">${renderIcon('globe', 18)}</a>
                        <a class="share-btn" href="${escapeHtml(siteConfig.facebookUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook">${renderIcon('facebook', 18)}</a>
                        <a class="share-btn" href="${escapeHtml(siteConfig.instagramUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram">${renderIcon('instagram', 18)}</a>
                        <a class="share-btn" href="${escapeHtml(siteConfig.pinterestUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Pinterest" title="Pinterest">${renderIcon('pinterest', 18)}</a>
                      </div>
                    </section>
                  `
                      : ''
                  }
                  ${renderBibleRefsChips(item.bibleRefs)}
                  ${renderShareBar({ title: item.title, shortUrl: itemShort.shortUrl })}
                  <div class="notice-box" style="margin-top:1.75rem;">
                    <strong>Quelle &amp; Urheberrecht:</strong>
                    <p style="margin:0.35rem 0 0.65rem;">
                      ${escapeHtml(item.copyright_notice_local || 'Originalquelle: Joyce Meyer Ministries Deutschland')}
                    </p>
                    <div class="source-actions">
                      ${item.devotional_url && item.devotional_url.trim() !== (item.external_url || '').trim() ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(sanitizeSafeUrl(item.devotional_url))}" target="_blank" rel="noopener noreferrer">${renderIcon('external', 14)} Auf joyce-meyer.de lesen</a>` : ''}
                      ${item.external_url ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(sanitizeSafeUrl(item.external_url))}" target="_blank" rel="noopener noreferrer">${renderIcon('external', 14)} ${isVideo ? 'Auf YouTube ansehen' : 'Originalquelle öffnen'}</a>` : item.devotional_url ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(sanitizeSafeUrl(item.devotional_url))}" target="_blank" rel="noopener noreferrer">${renderIcon('external', 14)} Originalquelle öffnen</a>` : ''}
                    </div>
                  </div>
                </article>
              </div>
              ${
                relatedItems.length > 0
                  ? `
                <div class="container" style="margin-top:2.5rem;">
                  <div class="section-header">
                    <h2 class="section-title" style="font-size:1.22rem;">Ähnliche Beiträge &amp; Videos</h2>
                  </div>
                  <div class="cards-grid">
                    ${relatedItems.map((rel) => renderContentCard(basePath, rel)).join('')}
                  </div>
                </div>
              `
                  : ''
              }
            </section>
          `,
        })
      );
    }

    // 3. BIBLE PAGE (/bible/)
    const otBooks = bibleBooks.filter((b) => b.testament === 'OT');
    const ntBooks = bibleBooks.filter((b) => b.testament === 'NT');
    writePage(
      '/bible/',
      renderLayout({
        siteConfig,
        title: 'Bibelstellen & Deutsche Übersetzungen',
        description: 'Deutsche Bibelübersetzungen (LUT2017, NLB, NGU2011, HFA) und alle 66 Bücher der Bibel.',
        canonicalPath: '/bible/',
        activeNav: 'bible',
        bodyHtml: `
          <section class="section">
            <div class="container">
              <div class="section-header">
                <div>
                  <h1 class="section-title">Deutsche Bibel &amp; Bible.com-Integration</h1>
                  <p class="section-subtitle">Wähle deine deutsche Bibelübersetzung, durchsuche alle 66 Bücher der Bibel und entdecke passende Andachten</p>
                </div>
              </div>

              <div style="margin-bottom:1.75rem;">
                <h2 style="font-size:1.1rem;margin:0 0 0.75rem;">Deutsche Übersetzung wählen (LUT2017 · NLB · NGU2011 · HFA)</h2>
                ${renderTranslationSelector(translations)}
              </div>

              <div class="notice-box notice-box-warning" style="margin-bottom:1.5rem;">
                <strong>Respekt vor den Urheberrechten der Bibel:</strong>
                Vollständige Bibeltexte werden ohne Genehmigung der Verlage niemals lokal gespeichert oder angezeigt. Mit Klick auf ein Buch oder einen Vers öffnet sich der direkte Link zur gewählten Übersetzung auf <a href="https://www.bible.com/de/bible/" target="_blank" rel="noopener noreferrer">Bible.com</a> zusammen mit passenden Andachten.
              </div>

              <div class="filter-bar" style="margin-bottom:1.75rem;">
                <label class="sr-only" for="bible-book-filter">Bibelbuch schnell filtern</label>
                <input id="bible-book-filter" type="search" placeholder="Bibelbuch schnell suchen (z. B. Johannes, Psalm, Römer, Philipper)..." autocomplete="off" style="width:100%;">
              </div>

              <h2 style="font-size:1.2rem;margin:0 0 0.9rem;">Neues Testament (${ntBooks.length} Bücher)</h2>
              <div class="books-grid" style="margin-bottom:2rem;">
                ${ntBooks
                  .map((b) => {
                    const count = (refsByBook.get(b.usfm) || []).length;
                    const tag = count > 0 ? 'a' : 'span';
                    const attrs = count > 0
                      ? `href="${withBase(basePath, `/bible/${b.usfm.toLowerCase()}/`)}"`
                      : 'aria-disabled="true"';
                    return `<${tag} class="book-tile${count === 0 ? ' is-empty' : ''}" data-book-usfm="${escapeHtml(b.usfm)}" data-default-book-name="${escapeHtml(b.nameLocal)}" data-book-name="${escapeHtml(b.nameLocal)}" ${attrs}>
                      <span>${escapeHtml(b.nameLocal)}</span>
                      <span class="badge ${count > 0 ? 'badge-accent' : 'badge-neutral'}">${count > 0 ? count : b.chapters}</span>
                    </${tag}>`;
                  })
                  .join('')}
              </div>

              <h2 style="font-size:1.2rem;margin:0 0 0.9rem;">Altes Testament (${otBooks.length} Bücher)</h2>
              <div class="books-grid">
                ${otBooks
                  .map((b) => {
                    const count = (refsByBook.get(b.usfm) || []).length;
                    const tag = count > 0 ? 'a' : 'span';
                    const attrs = count > 0
                      ? `href="${withBase(basePath, `/bible/${b.usfm.toLowerCase()}/`)}"`
                      : 'aria-disabled="true"';
                    return `<${tag} class="book-tile${count === 0 ? ' is-empty' : ''}" data-book-usfm="${escapeHtml(b.usfm)}" data-default-book-name="${escapeHtml(b.nameLocal)}" data-book-name="${escapeHtml(b.nameLocal)}" ${attrs}>
                      <span>${escapeHtml(b.nameLocal)}</span>
                      <span class="badge ${count > 0 ? 'badge-accent' : 'badge-neutral'}">${count > 0 ? count : b.chapters}</span>
                    </${tag}>`;
                  })
                  .join('')}
              </div>
            </div>
          </section>
        `,
      })
    );

    // Per-book Bible pages (/bible/<usfm>/)
    for (const book of bibleBooks) {
      const bookRefs = refsByBook.get(book.usfm) || [];
      const matchingItems = allContents.filter((c) =>
        c.bibleRefs.some((r) => r.book_code === book.usfm)
      );
      const chaptersHtml = Array.from({ length: book.chapters }, (_, i) => i + 1)
        .map(
          (ch) => `
          <a class="page-link"
            data-bible-path="${escapeHtml(book.usfm)}.${ch}"
            href="${escapeHtml(buildBibleComUrl(defaultTranslation.youversion_version_id, book.usfm, ch))}"
            target="_blank" rel="noopener noreferrer"
            title="Kapitel ${ch} auf Bible.com lesen">${ch}</a>
        `
        )
        .join('');

      writePage(
        `/bible/${book.usfm.toLowerCase()}/`,
        renderLayout({
          siteConfig,
          title: `Buch ${book.nameLocal}`,
          description: `Bibelstellen und passende Andachten zum biblischen Buch ${book.nameLocal}.`,
          canonicalPath: `/bible/${book.usfm.toLowerCase()}/`,
          activeNav: 'bible',
          bodyHtml: `
            <section class="section">
              <div class="container">
                <div class="section-header">
                  <div>
                    <h1 class="section-title">${escapeHtml(book.nameLocal)}</h1>
                    <p class="section-subtitle">${book.chapters} Kapitel · ${bookRefs.length} erkannte Bibelstellen in Andachten &amp; Videos</p>
                  </div>
                  <a class="btn btn-secondary btn-sm" href="${withBase(basePath, '/bible/')}">${renderIcon('arrowLeft', 14)} Zurück zur Buchübersicht</a>
                </div>

                <div style="margin-bottom:1.5rem;">
                  ${renderTranslationSelector(translations)}
                </div>

                <h2 style="font-size:1.1rem;margin:0 0 0.75rem;">Kapitel auf Bible.com lesen</h2>
                <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:2rem;">
                  ${chaptersHtml}
                </div>

                ${
                  bookRefs.length > 0
                    ? `
                  <h2 style="font-size:1.1rem;margin:0 0 0.75rem;">Genannte Verse aus ${escapeHtml(book.nameLocal)}</h2>
                  <div class="bible-ref-chips" style="margin-bottom:2rem;">
                    ${bookRefs
                      .map(
                        (r) => `
                      <button type="button" class="bible-ref-chip"
                        data-open-bible-modal
                        data-ref-display="${escapeHtml(r.display_local)}"
                        data-ref-path="${escapeHtml(r.bible_com_path)}">
                        ${renderIcon('bible', 14)} ${escapeHtml(r.display_local)}
                      </button>
                    `
                      )
                      .join('')}
                  </div>
                `
                    : ''
                }

                ${
                  matchingItems.length > 0
                    ? (() => {
                        const sortedRefs = [...bookRefs].sort(
                          (a, b) =>
                            (a.chapter - b.chapter) ||
                            ((a.verse_start || 0) - (b.verse_start || 0)) ||
                            ((a.verse_end || 0) - (b.verse_end || 0))
                        );
                        const refCounts = new Map();
                        const chapterCounts = new Map();
                        for (const m of matchingItems) {
                          const seen = new Set();
                          const seenCh = new Set();
                          for (const r of m.bibleRefs) {
                            if (r.book_code === book.usfm && r.ref_key && !seen.has(r.ref_key)) {
                              seen.add(r.ref_key);
                              refCounts.set(r.ref_key, (refCounts.get(r.ref_key) || 0) + 1);
                            }
                            if (r.book_code === book.usfm && r.chapter && !seenCh.has(r.chapter)) {
                              seenCh.add(r.chapter);
                              chapterCounts.set(r.chapter, (chapterCounts.get(r.chapter) || 0) + 1);
                            }
                          }
                        }
                        const chaptersTotal = Number(book.chapters || 0);
                        return `
                  <div data-bible-filter-root data-book-usfm="${escapeHtml(book.usfm)}" data-total="${matchingItems.length}" data-count-tpl="{n} von ${matchingItems.length} Inhalten">
                    <div class="bible-results-header">
                      <h2 style="font-size:1.15rem;margin:0;">Passende Andachten &amp; Videos zu ${escapeHtml(book.nameLocal)}</h2>
                      <span class="badge" data-bible-count>${matchingItems.length} von ${matchingItems.length} Inhalten</span>
                    </div>
                    <div class="search-date-bar">
                      <div class="drp-wrap" data-bible-verse-picker>
                        <button type="button" class="drp-trigger" data-verse-trigger aria-haspopup="dialog" aria-expanded="false">
                          ${renderIcon('bible', 16)}
                          <span class="drp-trigger-text">
                            <span class="drp-trigger-preset" data-verse-label>Alle Kapitel</span>
                          </span>
                          <span class="drp-trigger-chevron" aria-hidden="true">${renderIcon('chevronDown', 14)}</span>
                        </button>
                        <button type="button" class="drp-clear" data-verse-clear aria-label="Kapitelfilter löschen" title="Kapitelfilter löschen" hidden>${renderIcon('x', 14)}</button>
                        <div class="drp-popover book-popover" data-verse-popover role="dialog" aria-label="Kapitel auswählen" hidden>
                          <div class="book-popover-head">
                            <div class="book-popover-search-wrap">
                              ${renderIcon('search', 15)}
                              <input type="search" class="book-popover-search" data-verse-search placeholder="Kapitel suchen..." aria-label="Kapitel suchen" autocomplete="off">
                            </div>
                            <button type="button" class="drp-close-btn" data-verse-close aria-label="Schließen" data-tooltip="Schließen">${renderIcon('x', 14)}</button>
                          </div>
                          <div class="book-popover-translations" role="group" aria-label="Übersetzung wählen">
                            ${translations.map((t) => `<button type="button" class="book-tr-btn" data-translation-code="${escapeHtml(t.code)}" aria-pressed="false">${escapeHtml(t.code)}</button>`).join('')}
                          </div>
                          <div class="book-popover-list">
                            <div class="book-group-heading"><span>Altes Testament</span><span class="book-group-count">39</span></div>
                            ${otBooks.map((b) => b.usfm === book.usfm
                              ? `<button type="button" class="drp-preset-btn is-active" data-book-active="1" data-book-usfm="${escapeHtml(b.usfm)}" data-default-book-name="${escapeHtml(b.nameLocal)}">${escapeHtml(b.nameLocal)}</button>`
                              : `<button type="button" class="drp-preset-btn is-disabled" data-book-usfm="${escapeHtml(b.usfm)}" data-default-book-name="${escapeHtml(b.nameLocal)}" disabled aria-disabled="true">${escapeHtml(b.nameLocal)}</button>`).join('')}
                            <div class="book-group-heading book-group-nt"><span>Neues Testament</span><span class="book-group-count">27</span></div>
                            ${ntBooks.map((b) => b.usfm === book.usfm
                              ? `<button type="button" class="drp-preset-btn is-active" data-book-active="1" data-book-usfm="${escapeHtml(b.usfm)}" data-default-book-name="${escapeHtml(b.nameLocal)}">${escapeHtml(b.nameLocal)}</button>`
                              : `<button type="button" class="drp-preset-btn is-disabled" data-book-usfm="${escapeHtml(b.usfm)}" data-default-book-name="${escapeHtml(b.nameLocal)}" disabled aria-disabled="true">${escapeHtml(b.nameLocal)}</button>`).join('')}
                          </div>
                          <div class="book-popover-chapters" data-verse-list>
                            <div class="book-chapters-head">
                              <h4 class="book-chapters-title">${escapeHtml(book.nameLocal)} · ${chaptersTotal} Kapitel</h4>
                              <button type="button" class="book-chapters-all is-active" data-verse-value="" data-verse-text="Alle Kapitel">Alle Kapitel</button>
                            </div>
                            <div class="book-chapters-grid">
                              ${Array.from({ length: chaptersTotal }, (_, i) => {
                                const ch = i + 1;
                                const cnt = chapterCounts.get(ch) || 0;
                                const badgeHtml = cnt > 0 ? `<span class="book-chapter-badge">${cnt}</span>` : '';
                                return `<button type="button" class="book-chapter-btn${cnt === 0 ? ' is-empty' : ''}" data-verse-value="${ch}" data-verse-text="${escapeHtml(book.nameLocal)} ${ch}${cnt ? ` (${cnt})` : ''}" data-verse-search="${ch}">${ch}${badgeHtml}</button>`;
                              }).join('')}
                            </div>
                            <p class="book-popover-empty" data-verse-empty hidden>Kein Kapitel gefunden.</p>
                          </div>
                        </div>
                      </div>
                      <div class="drp-wrap" data-bible-date-picker>
                        <button type="button" class="drp-trigger" data-bible-date-trigger aria-haspopup="dialog" aria-expanded="false">
                          ${renderIcon('calendar', 16)}
                          <span class="drp-trigger-text">
                            <span class="drp-trigger-preset" data-bible-date-label>Gesamter Zeitraum</span>
                            <span class="drp-trigger-range" data-bible-date-range hidden></span>
                          </span>
                          <span class="drp-trigger-chevron" aria-hidden="true">${renderIcon('chevronDown', 14)}</span>
                        </button>
                        <button type="button" class="drp-clear" data-bible-date-clear aria-label="Datumsfilter löschen" title="Datumsfilter löschen" hidden>${renderIcon('x', 14)}</button>
                        <div class="drp-popover" data-bible-date-popover role="dialog" aria-label="Zeitraum auswählen" hidden></div>
                      </div>
                    </div>
                    <div class="filter-bar bible-filter-bar" role="region" aria-label="Inhalte nach Vers, Typ und Sortierung filtern">
                      <div class="search-input-wrap">
                        ${renderIcon('search', 16)}
                        <input type="search" data-bible-q placeholder="Titel oder Stichwort filtern..." aria-label="Treffer filtern" autocomplete="off" data-live-search-input>
                        <div class="live-search-dropdown" data-live-search-dropdown role="listbox" hidden></div>
                      </div>
                      <div class="select-icon-wrap">
                        ${renderIcon('layers', 15)}
                        <select data-bible-type aria-label="Nach Inhaltstyp filtern">
                          <option value="">Alle Typen</option>
                          <option value="devotional">Tägliche Andachten</option>
                          <option value="video">Videos</option>
                          <option value="short">Shorts</option>
                          <option value="post">Beiträge</option>
                        </select>
                      </div>
                      <div class="select-icon-wrap">
                        ${renderIcon('tag', 15)}
                        <select data-bible-category aria-label="Thema">
                          <option value="" data-icon="categories">Alle Themen</option>
                          ${categories.map((c) => `<option value="${escapeHtml(c.slug)}" data-icon="${escapeHtml(c.icon || 'tag')}">${escapeHtml(c.name_local)}</option>`).join('')}
                        </select>
                      </div>
                      <div class="select-icon-wrap">
                        ${renderIcon('sliders', 15)}
                        <select data-bible-sort aria-label="Sortierung">
                          <option value="relevance">Relevanz</option>
                          <option value="date_desc">Neueste</option>
                          <option value="date_asc">Älteste</option>
                          <option value="title_asc">Titel A–Z</option>
                          <option value="title_desc">Titel Z–A</option>
                        </select>
                      </div>
                      <div class="filter-bar-actions">
                        <button type="button" class="btn btn-primary" data-bible-submit>${renderIcon('search', 16)} Suchen</button>
                        <button type="button" class="btn btn-icon-reset" data-bible-reset aria-label="Filter zurücksetzen" data-tooltip="Filter zurücksetzen" hidden>${renderIcon('trash', 16)}</button>
                      </div>
                    </div>
                    <div class="search-compare-banner" data-bible-compare-banner hidden></div>
                    <div class="cards-grid" data-bible-grid>
                      ${matchingItems
                        .map((m, idx) => {
                          const refKeys = Array.from(
                            new Set(m.bibleRefs.filter((r) => r.book_code === book.usfm && r.ref_key).map((r) => r.ref_key))
                          );
                          const refTexts = m.bibleRefs.filter((r) => r.book_code === book.usfm).map((r) => r.display_local).join(' ');
                          const catSlugs = (m.categories || []).map((c) => c.slug).filter(Boolean);
                          const searchHay = buildSearchableGerman(
                            `${m.title || ''} ${m.description || ''} ${m.playlist_title || ''} ${(m.body_markdown || '').slice(0, 600)} ${m.ai_summary || ''} ${refTexts}`
                          );
                          return `<div class="bible-card-slot" data-bible-card data-type="${escapeHtml(m.content_type || '')}" data-date="${escapeHtml(m.published_at || '')}" data-title="${escapeHtml((m.title || '').toLowerCase())}" data-refs="|${escapeHtml(refKeys.join('|'))}|" data-categories="|${escapeHtml(catSlugs.join('|'))}|" data-search="${escapeHtml(searchHay)}"${idx >= 12 ? ' hidden' : ''}>${renderContentCard(basePath, m)}</div>`;
                        })
                        .join('')}
                    </div>
                    <div class="empty-state" data-bible-empty hidden>
                      <p style="margin:0 0 0.75rem;">Keine passenden Inhalte für diese Filterauswahl gefunden.</p>
                      <button type="button" class="btn btn-secondary btn-sm" data-bible-reset>${renderIcon('trash', 14)} Filter zurücksetzen</button>
                    </div>
                    <nav class="pagination" data-bible-pagination aria-label="Seitennummerierung"></nav>
                  </div>
                `;
                      })()
                    : `<div class="empty-state">Noch keine verknüpften Andachten für ${escapeHtml(book.nameLocal)} gefunden.</div>`
                }
              </div>
            </section>
          `,
        })
      );
    }

    // 4. CATEGORIES (/categories/ & /categories/<slug>/)
    writePage(
      '/categories/',
      renderLayout({
        siteConfig,
        title: 'Themenbereiche',
        description: 'Alle 9 thematischen Kategorien für Andachten, Videos und Beiträge.',
        canonicalPath: '/categories/',
        activeNav: 'categories',
        bodyHtml: `
          <section class="section">
            <div class="container">
              <div class="section-header">
                <div>
                  <h1 class="section-title">Themen &amp; Kategorien</h1>
                  <p class="section-subtitle">Einheitliche Kategorisierung für tägliche Andachten, Beiträge und YouTube-Videos</p>
                </div>
              </div>
              <div class="categories-grid">
                ${categories
                  .map(
                    (c) => `
                  <a class="card" href="${withBase(basePath, `/categories/${c.slug}/`)}" style="text-decoration:none;">
                    <div class="card-meta" style="justify-content:space-between;">
                      <span class="cat-icon-box">${renderIcon(c.icon, 19)}</span>
                      <span class="badge">${c.item_count} Inhalte</span>
                    </div>
                    <h2 class="card-title">${escapeHtml(c.name_local)}</h2>
                    <p class="card-excerpt">${escapeHtml(c.description_local)}</p>
                  </a>
                `
                  )
                  .join('')}
              </div>
            </div>
          </section>
        `,
      })
    );

    for (const cat of categories) {
      const catItems = allContents.filter((item) =>
        item.categories.some((ic) => ic.slug === cat.slug)
      );
      const catShort = shortInfoForKey(`category:${cat.slug}`);
      writePage(
        `/categories/${cat.slug}/`,
        renderLayout({
          siteConfig,
          title: cat.name_local,
          description: cat.description_local,
          canonicalPath: `/categories/${cat.slug}/`,
          activeNav: 'categories',
          bodyHtml: `
            <section class="section">
              <div class="container">
                <div class="section-header">
                  <div>
                    <h1 class="section-title">${escapeHtml(cat.name_local)}</h1>
                    <p class="section-subtitle">${escapeHtml(cat.description_local)} (${catItems.length} Einträge)</p>
                  </div>
                  <a class="btn btn-secondary btn-sm" href="${withBase(basePath, `/search/?category=${cat.slug}`)}">${renderIcon('search', 14)} Erweiterter Filter in der Suche</a>
                </div>
                ${renderShareBar({ title: cat.name_local, shortUrl: catShort.shortUrl })}
                ${
                  catItems.length > 0
                    ? `<div class="cards-grid">${catItems.slice(0, 36).map((item) => renderContentCard(basePath, item)).join('')}</div>`
                    : '<div class="empty-state">In dieser Kategorie sind aktuell keine Einträge vorhanden.</div>'
                }
              </div>
            </section>
          `,
        })
      );
    }

    // 5. RESOURCES & SUBPAGES
    const renderResourceSubpage = ({ route, title, subtitle, sourceUrl, icon, items }) => {
      writePage(
        route,
        renderLayout({
          siteConfig,
          title,
          description: subtitle,
          canonicalPath: route,
          activeNav: 'resources',
          bodyHtml: `
            <section class="section">
              <div class="container">
                <nav class="breadcrumb" aria-label="Breadcrumb">
                  <a href="${withBase(basePath, '/')}">Startseite</a>
                  <span class="breadcrumb-sep" aria-hidden="true">/</span>
                  <a href="${withBase(basePath, '/resources/')}">Ressourcen</a>
                  <span class="breadcrumb-sep" aria-hidden="true">/</span>
                  <span aria-current="page">${escapeHtml(title)}</span>
                </nav>

                <div class="section-header">
                  <div>
                    <h1 class="section-title">${escapeHtml(title)}</h1>
                    <p class="section-subtitle">${escapeHtml(subtitle)} (${items.length} Einträge)</p>
                  </div>
                  <a class="btn btn-secondary btn-sm" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">${renderIcon('external', 14)} Offizielle Seite auf joyce-meyer.de</a>
                </div>

                ${
                  items.length > 0
                    ? `<div class="cards-grid">${items
                        .map(
                          (r) => `
                      <article class="card">
                        <div class="card-meta">
                          <span class="cat-icon-box">${renderIcon(icon, 17)}</span>
                          <span class="badge">Offizielle Quelle</span>
                        </div>
                        <h2 class="card-title">${escapeHtml(r.title)}</h2>
                        <div class="card-actions">
                          <a class="btn btn-primary btn-sm" href="${escapeHtml(sanitizeSafeUrl(r.url))}" target="_blank" rel="noopener noreferrer">${renderIcon('external', 14)} Auf joyce-meyer.de öffnen</a>
                        </div>
                      </article>
                    `
                        )
                        .join('')}</div>`
                    : `<div class="empty-state">Die Übersicht wird bei der nächsten Synchronisation von <a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">joyce-meyer.de</a> aktualisiert.</div>`
                }
              </div>
            </section>
          `,
        })
      );
    };

    writePage(
      '/resources/',
      renderLayout({
        siteConfig,
        title: 'Deutsche Ressourcen',
        description: 'Offizielle deutsche Lesepläne, Podcasts, E-Books und TV-Sendezeiten von Joyce Meyer Deutschland.',
        canonicalPath: '/resources/',
        activeNav: 'resources',
        bodyHtml: `
          <section class="section">
            <div class="container">
              <div class="section-header">
                <div>
                  <h1 class="section-title">Offizielle deutsche Ressourcen</h1>
                  <p class="section-subtitle">Automatisch synchronisierte Lesepläne, Podcasts, Ratgeber und TV-Sendezeiten von joyce-meyer.de</p>
                </div>
              </div>
              <div class="categories-grid" style="margin-bottom:2rem;">
                <a class="card" href="${withBase(basePath, '/reading-plans/')}" style="text-decoration:none;">
                  <div class="card-meta" style="justify-content:space-between;">
                    <span class="cat-icon-box">${renderIcon('calendar', 19)}</span>
                    <span class="badge">${resourcesData.readingPlans.length} Einträge</span>
                  </div>
                  <h2 class="card-title">Lesepläne</h2>
                  <p class="card-excerpt" style="font-size:0.86rem;">Offizielle Lesepläne von Joyce Meyer Deutschland auf joyce-meyer.de.</p>
                </a>
                <a class="card" href="${withBase(basePath, '/podcasts/')}" style="text-decoration:none;">
                  <div class="card-meta" style="justify-content:space-between;">
                    <span class="cat-icon-box">${renderIcon('headphones', 19)}</span>
                    <span class="badge">${resourcesData.podcasts.length} Einträge</span>
                  </div>
                  <h2 class="card-title">Podcasts &amp; Audio</h2>
                  <p class="card-excerpt" style="font-size:0.86rem;">Predigten und tägliche Ermutigungen zum Anhören.</p>
                </a>
                <a class="card" href="${withBase(basePath, '/ebooks/')}" style="text-decoration:none;">
                  <div class="card-meta" style="justify-content:space-between;">
                    <span class="cat-icon-box">${renderIcon('book-open', 19)}</span>
                    <span class="badge">${(resourcesData.ebooks || []).length} Bücher</span>
                  </div>
                  <h2 class="card-title">Bücher</h2>
                  <p class="card-excerpt" style="font-size:0.86rem;">Alle offiziellen Bücher von Joyce Meyer auf shop.joyce-meyer.de.</p>
                </a>
                <a class="card" href="${withBase(basePath, '/ratgeber/')}" style="text-decoration:none;">
                  <div class="card-meta" style="justify-content:space-between;">
                    <span class="cat-icon-box">${renderIcon('fileText', 19)}</span>
                    <span class="badge">${(resourcesData.guides || []).length} Ratgeber</span>
                  </div>
                  <h2 class="card-title">Alltagsratgeber</h2>
                  <p class="card-excerpt" style="font-size:0.86rem;">Kostenlose geistliche Studienhilfen und Ratgeber auf joyce-meyer.de.</p>
                </a>
                <a class="card" href="${withBase(basePath, '/zeugnisse/')}" style="text-decoration:none;">
                  <div class="card-meta" style="justify-content:space-between;">
                    <span class="cat-icon-box">${renderIcon('heart', 19)}</span>
                    <span class="badge">${(resourcesData.testimonies || []).length} Einträge</span>
                  </div>
                  <h2 class="card-title">Zeugnisse</h2>
                  <p class="card-excerpt" style="font-size:0.86rem;">Echte Lebensgeschichten und ermutigende Zeugnisse auf joyce-meyer.de.</p>
                </a>
                <a class="card" href="${withBase(basePath, '/tv-schedule/')}" style="text-decoration:none;">
                  <div class="card-meta" style="justify-content:space-between;">
                    <span class="cat-icon-box">${renderIcon('tv', 19)}</span>
                    <span class="badge">${resourcesData.tvSchedule.channels.length} Sender</span>
                  </div>
                  <h2 class="card-title">TV-Sendezeiten</h2>
                  <p class="card-excerpt" style="font-size:0.86rem;">Deutschsprachige Ausstrahlungen von „Das Leben genießen“.</p>
                </a>
              </div>
              <div class="notice-box notice-box-warning">
                <strong>Urheberrechtshinweis:</strong>
                Auf dieser Website werden keine Audio- oder Buchdateien neu gehostet; alle Links führen direkt zu den offiziellen Seiten auf <bdi dir="ltr">joyce-meyer.de</bdi>.
              </div>
            </div>
          </section>
        `,
      })
    );

    renderResourceSubpage({
      route: '/reading-plans/',
      title: 'Offizielle Lesepläne',
      subtitle: 'Offizielle deutsche Lesepläne von Joyce Meyer Deutschland auf joyce-meyer.de',
      sourceUrl: 'https://www.joyce-meyer.de/leseplaene/',
      icon: 'calendar',
      items: resourcesData.readingPlans || [],
    });

    renderResourceSubpage({
      route: '/podcasts/',
      title: 'Podcasts & Audio',
      subtitle: 'Offizielle deutsche Podcasts und Audio-Impulse von joyce-meyer.de',
      sourceUrl: 'https://www.joyce-meyer.de/fuer-dich/audio-podcasts/',
      icon: 'headphones',
      items: resourcesData.podcasts || [],
    });

    renderResourceSubpage({
      route: '/ebooks/',
      title: 'Bücher',
      subtitle: 'Alle offiziellen deutschen Bücher von Joyce Meyer auf shop.joyce-meyer.de',
      sourceUrl: 'https://shop.joyce-meyer.de/collections/books',
      icon: 'book-open',
      items: resourcesData.ebooks || [],
    });

    renderResourceSubpage({
      route: '/ratgeber/',
      title: 'Alltagsratgeber',
      subtitle: 'Kostenlose geistliche Alltagsratgeber und Studienhilfen auf joyce-meyer.de',
      sourceUrl: 'https://www.joyce-meyer.de/ratgeber/',
      icon: 'fileText',
      items: resourcesData.guides || [],
    });

    renderResourceSubpage({
      route: '/zeugnisse/',
      title: 'Zeugnisse',
      subtitle: 'Echte Lebensgeschichten und Zeugnisse auf joyce-meyer.de',
      sourceUrl: 'https://www.joyce-meyer.de/zeugnisse/',
      icon: 'heart',
      items: resourcesData.testimonies || [],
    });

    const tvScheduleChannels = resourcesData.tvSchedule?.channels || [];
    const tvScheduleBody = `
      <section class="section">
        <div class="container prose-container">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="${withBase(basePath, '/')}">Startseite</a>
            <span class="breadcrumb-sep" aria-hidden="true">/</span>
            <a href="${withBase(basePath, '/resources/')}">Ressourcen</a>
            <span class="breadcrumb-sep" aria-hidden="true">/</span>
            <span aria-current="page">TV-Sendezeiten</span>
          </nav>

          <article class="prose-card">
            <div class="section-header" style="margin-bottom:1rem;">
              <div>
                <h1 class="section-title">${renderIcon('tv', 22)} TV-Sendezeiten</h1>
                <p class="section-subtitle">${escapeHtml(resourcesData.tvSchedule?.intro || 'Deutschsprachige TV-Sendungen von Joyce Meyer („Das Leben genießen“).')}</p>
              </div>
              <a class="btn btn-secondary btn-sm" href="${escapeHtml(sanitizeSafeUrl(resourcesData.tvSchedule?.url || 'https://www.joyce-meyer.de/sendungen/'))}" target="_blank" rel="noopener noreferrer">${renderIcon('external', 14)} Offizielle Quelle</a>
            </div>

            ${
              tvScheduleChannels.length > 0
                ? `<div class="info-pillars-grid">${tvScheduleChannels
                    .map(
                      (ch) => `
                  <div class="pillar-card">
                    <h3>${renderIcon('tv', 17)} ${escapeHtml(ch.name)}</h3>
                    <p style="margin:0 0 0.5rem;font-size:0.88rem;color:var(--text-primary);">${escapeHtml(ch.schedule)}</p>
                    ${ch.details ? `<p style="margin:0;font-size:0.8rem;color:var(--text-muted);">${escapeHtml(ch.details)}</p>` : ''}
                  </div>
                `
                    )
                    .join('')}</div>`
                : `<div class="empty-state">Die Sendezeiten werden bei der nächsten Synchronisation aktualisiert.</div>`
            }

            <div class="notice-box" style="margin-top:1rem;">
              Die Sendezeiten verweisen direkt auf <a href="${escapeHtml(sanitizeSafeUrl(resourcesData.tvSchedule?.url || 'https://www.joyce-meyer.de/sendungen/'))}" target="_blank" rel="noopener noreferrer">joyce-meyer.de/sendungen/</a>.
            </div>
          </article>
        </div>
      </section>
    `;

    writePage(
      '/tv-schedule/',
      renderLayout({
        siteConfig,
        title: 'TV-Sendezeiten',
        description: 'Deutschsprachige TV-Sendezeiten von Joyce Meyer.',
        canonicalPath: '/tv-schedule/',
        activeNav: 'resources',
        bodyHtml: tvScheduleBody,
      })
    );

    writePage(
      '/airing-schedule/',
      renderLayout({
        siteConfig,
        title: 'TV-Sendezeiten',
        description: 'Deutschsprachige TV-Sendezeiten von Joyce Meyer.',
        canonicalPath: '/airing-schedule/',
        activeNav: 'resources',
        bodyHtml: tvScheduleBody,
      })
    );

    renderResourceSubpage({
      route: '/audiobooks/',
      title: 'Hörbücher & Audio',
      subtitle: 'Offizielle deutsche Hörbücher und Podcasts von Joyce Meyer Deutschland',
      sourceUrl: 'https://www.joyce-meyer.de/fuer-dich/audio-podcasts/',
      icon: 'headphones',
      items: resourcesData.podcasts || [],
    });

    renderResourceSubpage({
      route: '/audio/',
      title: 'Audio-Archiv',
      subtitle: 'Offizielle deutsche Audio-Impulse und Podcasts auf joyce-meyer.de',
      sourceUrl: 'https://www.joyce-meyer.de/fuer-dich/audio-podcasts/',
      icon: 'headphones',
      items: resourcesData.podcasts || [],
    });

    // 6. GLOBAL SEARCH PAGE (/search/)
    writePage(
      '/search/',
      renderLayout({
        siteConfig,
        title: 'Suche',
        description: 'Durchsuche alle deutschsprachigen Andachten, Videos, Beiträge und Bibelstellen.',
        canonicalPath: '/search/',
        extraScripts: ['/assets/js/search.js'],
        bodyHtml: `
          <section class="section">
            <div class="container">
              <div class="section-header">
                <div>
                  <h1 class="section-title">Globale Suche</h1>
                  <p class="section-subtitle">Durchsuche alle deutschsprachigen Andachten, Videos, Beiträge und Bibelstellen</p>
                </div>
              </div>
              <div class="search-date-bar">
                <div id="bible-book-picker" class="drp-wrap">
                  <button type="button" id="book-trigger" class="drp-trigger" aria-haspopup="dialog" aria-expanded="false">
                    ${renderIcon('bible', 16)}
                    <span class="drp-trigger-text">
                      <span class="drp-trigger-preset" id="book-trigger-label">Alle Bibelbücher</span>
                    </span>
                    <span class="drp-trigger-chevron" aria-hidden="true">${renderIcon('chevronDown', 14)}</span>
                  </button>
                  <button type="button" id="book-clear" class="drp-clear" aria-label="Bibelbuchfilter löschen" title="Bibelbuchfilter löschen" hidden>${renderIcon('x', 14)}</button>
                  <div id="book-popover" class="drp-popover book-popover" role="dialog" aria-label="Bibelbuch auswählen" hidden>
                    <div class="book-popover-head">
                      <div class="book-popover-search-wrap">
                        ${renderIcon('search', 15)}
                        <input id="book-popover-search" type="search" class="book-popover-search" placeholder="Bibelbuch suchen..." aria-label="Bibelbuch suchen" autocomplete="off">
                      </div>
                      <button type="button" id="book-popover-close" class="drp-close-btn" aria-label="Schließen" data-tooltip="Schließen">${renderIcon('x', 14)}</button>
                    </div>
                    <div class="book-popover-translations" role="group" aria-label="Übersetzung wählen">
                      ${translations.map((t) => `<button type="button" class="book-tr-btn" data-translation-code="${escapeHtml(t.code)}" aria-pressed="false">${escapeHtml(t.code)}</button>`).join('')}
                    </div>
                    <div id="book-popover-list" class="book-popover-list">
                      <button type="button" class="drp-preset-btn is-active" data-book="all" data-book-label="Alle Bibelbücher">Alle Bibelbücher</button>
                      <div class="book-group-heading" data-book-group="OT"><span>Altes Testament</span><span class="book-group-count">39</span></div>
                      ${bibleBooks.filter((b) => b.testament === 'OT').map((b) => `<button type="button" class="drp-preset-btn" data-book="${escapeHtml(b.usfm)}" data-default-book-name="${escapeHtml(b.nameLocal)}" data-book-testament="OT" data-book-label="${escapeHtml(b.nameLocal)}" data-book-chapters="${escapeHtml(String(b.chapters))}" data-book-search="${escapeHtml([b.nameLocal, b.usfm, ...(b.aliases || [])].join(' ').toLowerCase())}">${escapeHtml(b.nameLocal)}</button>`).join('')}
                      <div class="book-group-heading book-group-nt" data-book-group="NT"><span>Neues Testament</span><span class="book-group-count">27</span></div>
                      ${bibleBooks.filter((b) => b.testament === 'NT').map((b) => `<button type="button" class="drp-preset-btn" data-book="${escapeHtml(b.usfm)}" data-default-book-name="${escapeHtml(b.nameLocal)}" data-book-testament="NT" data-book-label="${escapeHtml(b.nameLocal)}" data-book-chapters="${escapeHtml(String(b.chapters))}" data-book-search="${escapeHtml([b.nameLocal, b.usfm, ...(b.aliases || [])].join(' ').toLowerCase())}">${escapeHtml(b.nameLocal)}</button>`).join('')}
                      <p id="book-popover-empty" class="book-popover-empty" hidden>Kein Bibelbuch gefunden.</p>
                    </div>
                    <div id="book-popover-chapters" class="book-popover-chapters"></div>
                  </div>
                </div>
                <div id="date-range-picker" class="drp-wrap">
                  <button type="button" id="drp-trigger" class="drp-trigger" aria-haspopup="dialog" aria-expanded="false">
                    ${renderIcon('calendar', 16)}
                    <span class="drp-trigger-text">
                      <span class="drp-trigger-preset" id="drp-preset-label">Gesamter Zeitraum</span>
                      <span class="drp-trigger-range" id="drp-range-label" hidden></span>
                    </span>
                    <span class="drp-trigger-chevron" aria-hidden="true">${renderIcon('chevronDown', 14)}</span>
                  </button>
                  <button type="button" id="drp-clear" class="drp-clear" aria-label="Datumsfilter löschen" title="Datumsfilter löschen" hidden>${renderIcon('x', 14)}</button>
                  <div id="drp-popover" class="drp-popover" role="dialog" aria-label="Zeitraum auswählen" hidden></div>
                </div>
              </div>
              <form id="global-search-form" class="filter-bar" role="search">
                <label class="sr-only" for="search-q">Suchbegriff</label>
                <div class="search-input-wrap">
                  ${renderIcon('search', 16)}
                  <input id="search-q" type="search" name="q" placeholder="z. B. Frieden, Vergebung, Johannes, Glaube..." autocomplete="off" data-live-search-input>
                  <div class="live-search-dropdown" data-live-search-dropdown role="listbox" hidden></div>
                </div>
                <div class="select-icon-wrap">
                  ${renderIcon('layers', 15)}
                  <select id="search-type" name="type" aria-label="Inhaltstyp">
                    <option value="all">Alle Typen</option>
                    <option value="devotional">Tägliche Andachten</option>
                    <option value="video">Videos</option>
                    <option value="short">Shorts</option>
                    <option value="post">Beiträge</option>
                  </select>
                </div>
                <div class="select-icon-wrap">
                  ${renderIcon('tag', 15)}
                  <select id="search-category" name="category" aria-label="Thema">
                    <option value="all" data-icon="categories">Alle Themen</option>
                    ${categories.map((c) => `<option value="${escapeHtml(c.slug)}" data-icon="${escapeHtml(c.icon || 'tag')}">${escapeHtml(c.name_local)}</option>`).join('')}
                  </select>
                </div>
                <div class="select-icon-wrap">
                  ${renderIcon('sliders', 15)}
                  <select id="search-sort" name="sort" aria-label="Sortierung">
                    <option value="relevance">Relevanz</option>
                    <option value="date_desc">Neueste</option>
                    <option value="date_asc">Älteste</option>
                    <option value="title_asc">Titel A–Z</option>
                    <option value="title_desc">Titel Z–A</option>
                  </select>
                </div>
                <div class="filter-bar-actions">
                  <button type="submit" class="btn btn-primary">${renderIcon('search', 16)} Suchen</button>
                  <button type="button" id="search-reset" class="btn btn-icon-reset" aria-label="Filter zurücksetzen" data-tooltip="Filter zurücksetzen" hidden>${renderIcon('trash', 16)}</button>
                </div>
              </form>
              <p id="search-summary" style="color:var(--text-secondary);margin-bottom:1rem;font-weight:600;"></p>
              <div id="search-compare-banner" class="search-compare-banner" hidden></div>
              <div id="search-results"></div>
              <div id="search-pagination" class="pagination"></div>
            </div>
          </section>
        `,
      })
    );

    // 7. PUBLIC READ-ONLY JSON API v1 & LIVE EXPLORER (/api/ & /api/v1/*.json)
    const apiSiteBase = siteConfig.siteUrl.replace(/\/+$/, '');
    const apiMeta = {
      name: `${siteConfig.siteName} Public Static API`,
      version: '1.0.0',
      language: 'de',
      apiPrefix: '/api/v1',
      baseUrl: `${apiSiteBase}/api/v1`,
      generatedAt: new Date().toISOString(),
      timezone: siteConfig.timezone || 'Europe/Berlin',
      readOnly: true,
      cors: '*',
      counts: {
        total: allContents.length,
        devotionals: devotionals.length,
        posts: posts.length,
        videos: videos.length,
        categories: categories.length,
        bibleBooks: bibleBooks.length,
      },
      dateRange: (() => {
        const dates = allContents.map((c) => String(c.published_at || '').slice(0, 10)).filter(Boolean).sort();
        return { earliest: dates[0] || null, latest: dates[dates.length - 1] || null };
      })(),
      limits: {
        min: 1,
        max: 500,
        default: 10,
        offsetMin: 0,
        note: 'MCP tools and /api/v1/search enforce limit 1–500 with offset (0+); static JSON arrays can be filtered by date and sliced client-side.',
      },
      attribution: {
        independentProject: true,
        joyceMeyerRights: 'All original devotional and teaching rights belong to Joyce Meyer Ministries Deutschland.',
        bibleRights: 'No unlicensed Bible full text is served; references link to official Bible.com pages.',
      },
      endpoints: [
        `${apiSiteBase}/api/v1/meta.json`,
        `${apiSiteBase}/api/v1/daily.json`,
        `${apiSiteBase}/api/v1/devotionals.json`,
        `${apiSiteBase}/api/v1/posts.json`,
        `${apiSiteBase}/api/v1/videos.json`,
        `${apiSiteBase}/api/v1/categories.json`,
        `${apiSiteBase}/api/v1/bible/translations.json`,
        `${apiSiteBase}/api/v1/bible/books.json`,
        `${apiSiteBase}/api/v1/resources.json`,
        `${apiSiteBase}/api/v1/shortlinks.json`,
        `${apiSiteBase}/api/v1/search-index.json`,
        `${apiSiteBase}/api/v1/openapi.json`,
      ],
    };
    writeJson('/api/v1/meta.json', apiMeta);
    writeJson('/api/v1/daily.json', { highlights: dailyHighlightsMap, verses: dailyVersesMap });
    writeJson('/api/v1/devotionals.json', devotionals.map((d) => ({ id: d.id, slug: d.slug, title: d.title, date: d.published_at, description: d.description, url: contentUrl('', d), ...shortInfoForKey(d.source_id ? `content:${d.source_id}` : `content:slug:${d.slug}`), externalUrl: d.devotional_url })));
    writeJson('/api/v1/posts.json', posts.map((p) => ({ id: p.id, slug: p.slug, title: p.title, date: p.published_at, description: p.description, url: contentUrl('', p), ...shortInfoForKey(p.source_id ? `content:${p.source_id}` : `content:slug:${p.slug}`), externalUrl: p.external_url })));
    writeJson('/api/v1/videos.json', videos.map((v) => ({ id: v.id, slug: v.slug, title: v.title, date: v.published_at, youtubeVideoId: v.youtube_video_id, kind: v.video_kind, url: contentUrl('', v), ...shortInfoForKey(v.source_id ? `content:${v.source_id}` : `content:slug:${v.slug}`), externalUrl: v.external_url })));
    writeJson('/api/v1/categories.json', categories.map((c) => ({ ...c, ...shortInfoForKey(`category:${c.slug}`) })));
    writeJson('/api/v1/resources.json', resourcesData);
    writeJson('/api/v1/shortlinks.json', {
      version: '1.0.0',
      count: shortLinksAll.length,
      items: shortLinksAll.map((l) => ({
        code: l.code,
        shortUrl: `${siteRootUrl}${withBase(basePath, `/s/${l.code}/`)}`,
        targetUrl: `${siteRootUrl}${withBase(basePath, l.target_path)}`,
        entityType: l.entity_type,
        title: l.title,
        status: l.status,
      })),
    });
    writeJson('/api/v1/bible/translations.json', translations);
    writeJson('/api/v1/bible/books.json', bibleBooks);
    writeJson('/api/v1/search-index.json', searchIndex);
    writeJson('/api/v1/openapi.json', {
      openapi: '3.1.0',
      info: { title: 'Joyce Meyer Deutsch Static JSON API', version: '1.0.0' },
      servers: [{ url: siteConfig.siteUrl }],
      paths: {
        '/api/v1/meta.json': { get: { summary: 'API Metadaten & Zähler' } },
        '/api/v1/daily.json': { get: { summary: 'Impuls & Bibelvers des Tages (7-Tage-Fenster)' } },
        '/api/v1/devotionals.json': { get: { summary: 'Liste täglicher Andachten' } },
        '/api/v1/posts.json': { get: { summary: 'Liste der Beiträge' } },
        '/api/v1/videos.json': { get: { summary: 'Liste der YouTube-Videos' } },
        '/api/v1/categories.json': { get: { summary: '9 Themenbereiche' } },
        '/api/v1/resources.json': { get: { summary: 'Offizielle deutsche Ressourcen' } },
        '/api/v1/shortlinks.json': { get: { summary: 'ShortLink-Verzeichnis' } },
        '/api/v1/bible/translations.json': { get: { summary: 'Deutsche Bibelübersetzungen' } },
        '/api/v1/bible/books.json': { get: { summary: '66 Bücher der Bibel' } },
        '/api/v1/search-index.json': { get: { summary: 'Vollständiger Suchindex' } },
      },
    });

    const apiEndpoints = [
      { path: '/api/v1/meta.json', label: 'API-Metadaten & Zähler', filters: '—' },
      { path: '/api/v1/daily.json', label: 'Impuls & Bibelvers des Tages (7-Tage-Fenster)', filters: '—' },
      { path: '/api/v1/devotionals.json', label: 'Alle täglichen Andachten', filters: 'Datum + Limit/Offset' },
      { path: '/api/v1/posts.json', label: 'Beiträge & Lesepläne', filters: 'Datum + Limit/Offset' },
      { path: '/api/v1/videos.json', label: 'YouTube-Videos & Shorts (@JoyceMeyerDeutsch)', filters: 'Datum + Limit/Offset' },
      { path: '/api/v1/categories.json', label: '9 Themenbereiche', filters: 'Limit/Offset' },
      { path: '/api/v1/resources.json', label: 'Offizielle deutsche Ressourcen', filters: '—' },
      { path: '/api/v1/shortlinks.json', label: `ShortLink-Verzeichnis (/s/...) (${shortLinksAll.length})`, filters: 'Limit/Offset' },
      { path: '/api/v1/bible/translations.json', label: 'Deutsche Bibelübersetzungen & Lizenzstatus', filters: '—' },
      { path: '/api/v1/bible/books.json', label: '66 Bücher der Bibel', filters: 'Limit/Offset' },
      { path: '/api/v1/search-index.json', label: 'Vollständiger Suchindex', filters: 'Datum + Limit/Offset' },
      { path: '/api/v1/openapi.json', label: 'OpenAPI 3.1.0 Spezifikation', filters: '—' },
    ];

    const renderDevPortalNav = (activeKey, crumbLabel) => `
      <nav class="dev-breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><a href="${withBase(basePath, '/')}">Startseite</a></li>
          <li><a href="${withBase(basePath, '/docs/')}">Entwicklerportal</a></li>
          <li aria-current="page">${escapeHtml(crumbLabel)}</li>
        </ol>
      </nav>
      <div class="dev-portal-tabs" role="navigation" aria-label="Entwicklerportal">
        <div class="dev-portal-tab-group">
          <a class="dev-portal-tab${activeKey === 'api' ? ' is-active' : ''}" href="${withBase(basePath, '/api/')}"${activeKey === 'api' ? ' aria-current="page"' : ''}>${renderIcon('plugZap', 15)} API v1</a>
          <a class="dev-portal-tab${activeKey === 'mcp' ? ' is-active' : ''}" href="${withBase(basePath, '/mcp/')}"${activeKey === 'mcp' ? ' aria-current="page"' : ''}>${renderIcon('mcp', 15)} MCP</a>
          <a class="dev-portal-tab${activeKey === 'docs' ? ' is-active' : ''}" href="${withBase(basePath, '/docs/')}"${activeKey === 'docs' ? ' aria-current="page"' : ''}>${renderIcon('library', 15)} Docs</a>
        </div>
        <div class="dev-portal-tab-group">
          <a class="btn btn-secondary btn-sm" href="${withBase(basePath, '/api/v1/openapi.json')}" target="_blank" rel="noopener noreferrer">${renderIcon('external', 14)} OpenAPI 3.1 JSON</a>
          <a class="btn btn-secondary btn-sm" href="${withBase(basePath, '/mcp/manifest.json')}" target="_blank" rel="noopener noreferrer">${renderIcon('external', 14)} MCP Manifest JSON</a>
        </div>
      </div>
    `;

    writePage(
      '/api/',
      renderLayout({
        siteConfig,
        title: 'Entwickler & Öffentliche API (v1)',
        description: 'Statische, schreibgeschützte JSON-API v1 mit OpenAPI 3.1 und interaktivem Live-Tester.',
        canonicalPath: '/api/',
        extraScripts: ['/assets/js/apiExplorer.js'],
        bodyHtml: `
          <section class="section">
            <div class="container">
              ${renderDevPortalNav('api', 'API v1')}
              <div class="section-header">
                <div>
                  <span class="badge">REST JSON API · v1.0.0</span>
                  <h1 class="section-title" style="margin-top:0.5rem;">Öffentliche JSON-API (v1) &amp; Live-Tester</h1>
                  <p class="section-subtitle">Kostenlose, schreibgeschützte (Read-Only) Endpunkte ohne API-Key über GitHub Pages CDN</p>
                </div>
              </div>

              <div class="api-console" style="margin-bottom:2rem;">
                <div class="filter-bar" style="margin:0;padding:0.75rem;">
                  <label class="sr-only" for="api-endpoint-select">Endpunkt wählen</label>
                  <div class="select-icon-wrap" style="flex:1 1 100%;min-width:240px;">
                    ${renderIcon('braces', 15)}
                    <select id="api-endpoint-select">
                      ${apiEndpoints.map((e) => `<option value="${escapeHtml(e.path)}">${escapeHtml(e.path)} - ${escapeHtml(e.label)}</option>`).join('')}
                    </select>
                  </div>
                </div>

                <div id="api-filter-bar" class="filter-bar api-actions-bar" style="margin:0.5rem 0 0;padding:0.65rem 0.75rem;gap:0.6rem;align-items:center;">
                  <div id="api-filter-controls" class="api-filter-controls">
                    <input id="api-filter-from" type="hidden">
                    <input id="api-filter-to" type="hidden">
                    <div id="api-drp" class="drp-wrap">
                      <button type="button" id="api-drp-trigger" class="drp-trigger" aria-haspopup="dialog" aria-expanded="false">
                        ${renderIcon('calendar', 16)}
                        <span class="drp-trigger-text">
                          <span class="drp-trigger-preset" id="api-drp-preset-label">Gesamter Zeitraum</span>
                          <span class="drp-trigger-range" id="api-drp-range-label" hidden></span>
                        </span>
                        <span class="drp-trigger-chevron" aria-hidden="true">${renderIcon('chevronDown', 14)}</span>
                      </button>
                      <button type="button" id="api-drp-clear" class="drp-clear" aria-label="Datumsfilter löschen" title="Datumsfilter löschen" hidden>${renderIcon('x', 14)}</button>
                      <div id="api-drp-popover" class="drp-popover" role="dialog" aria-label="Zeitraum auswählen" hidden></div>
                    </div>
                    <span class="api-stepper">
                      <label class="api-stepper-label" for="api-filter-limit">Limit</label>
                      <input id="api-filter-limit" type="number" min="1" max="500" placeholder="1–500" style="width:62px;">
                      <span class="api-stepper-btns">
                        <button type="button" class="api-step-btn" data-step-target="api-filter-limit" data-step-delta="1" aria-label="Limit erhöhen">▲</button>
                        <button type="button" class="api-step-btn" data-step-target="api-filter-limit" data-step-delta="-1" aria-label="Limit verringern">▼</button>
                      </span>
                    </span>
                    <span class="api-stepper">
                      <label class="api-stepper-label" for="api-filter-offset">Offset</label>
                      <input id="api-filter-offset" type="number" min="0" placeholder="0" style="width:54px;">
                      <span class="api-stepper-btns">
                        <button type="button" class="api-step-btn" data-step-target="api-filter-offset" data-step-delta="10" aria-label="Offset +10">▲</button>
                        <button type="button" class="api-step-btn" data-step-target="api-filter-offset" data-step-delta="-10" aria-label="Offset -10">▼</button>
                      </span>
                    </span>
                  </div>
                  <div class="api-action-btns">
                    <button id="api-run-btn" type="button" class="btn btn-primary btn-sm">${renderIcon('send', 14)} Anfrage testen</button>
                    <button id="api-copy-url-btn" type="button" class="btn btn-secondary btn-sm">${renderIcon('copy', 14)} URL kopieren</button>
                    <button id="api-copy-curl-btn" type="button" class="btn btn-secondary btn-sm">${renderIcon('code', 14)} cURL kopieren</button>
                    <button id="api-copy-json-btn" type="button" class="btn btn-secondary btn-sm">${renderIcon('copy', 14)} JSON kopieren</button>
                  </div>
                </div>

                <div class="api-url-bar">
                  <span class="api-method-pill">GET</span>
                  <span id="api-url-preview"></span>
                </div>

                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem;">
                  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;">
                    <span id="api-status-badge" class="badge badge-neutral" aria-live="polite">Ready</span>
                    <span id="api-response-meta" style="font-size:0.82rem;color:var(--text-muted);"></span>
                  </div>

                </div>

                <pre id="api-response-output" class="api-output-pre">Loading...</pre>
              </div>

              <div class="cards-grid" style="grid-template-columns:1fr;margin-bottom:1.75rem;">
                <div class="card" style="padding:0.95rem;">
                  <div class="card-meta"><span class="badge">Datum · from / to</span></div>
                  <p class="card-excerpt" style="font-size:0.84rem;margin:0;">Filtert <code>search-index.json</code>, <code>devotionals.json</code>, <code>posts.json</code> &amp; <code>videos.json</code> nach <code>YYYY-MM-DD</code>.</p>
                </div>
                <div class="card" style="padding:0.95rem;">
                  <div class="card-meta"><span class="badge">Limit (1–500) &amp; Offset (0+)</span></div>
                  <p class="card-excerpt" style="font-size:0.84rem;margin:0;"><strong>Limit</strong> begrenzt Treffer, <strong>Offset</strong> blättert weiter (z. B. Seite 2: <code>limit=50, offset=50</code>).</p>
                </div>
                <div class="card" style="padding:0.95rem;">
                  <div class="card-meta"><span class="badge">Statisch vs. REST</span></div>
                  <p class="card-excerpt" style="font-size:0.84rem;margin:0;">Live-Tester filtert im Browser &amp; baut <code>jq</code>-cURL; URL-Query bietet <code>GET /api/v1/search</code> (<a href="${withBase(basePath, '/docs/#date-limit-offset')}">Docs</a>).</p>
                </div>
              </div>

              <div class="prose-card" style="margin-bottom:2rem;overflow-x:auto;">
                <h2 style="margin:0 0 1rem;font-size:1.2rem;">Endpunkte der Version v1</h2>
                <table class="api-endpoint-table">
                  <thead>
                    <tr>
                      <th>Methode</th>
                      <th>Pfad (Endpoint)</th>
                      <th>Beschreibung</th>
                      <th>Filter</th>
                      <th>Test</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${apiEndpoints
                      .map(
                        (e) => `
                      <tr>
                        <td><span class="api-method-pill">GET</span></td>
                        <td><code>${escapeHtml(e.path)}</code></td>
                        <td>${escapeHtml(e.label)}</td>
                        <td><span class="badge badge-neutral" style="white-space:nowrap;">${escapeHtml(e.filters)}</span></td>
                        <td><button type="button" class="btn btn-secondary btn-sm" data-api-quick-endpoint="${escapeHtml(e.path)}" aria-label="Live testen">${renderIcon('play', 13)} <span class="api-quick-label">Live testen</span></button></td>
                      </tr>
                    `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>

              <div class="prose-card" style="margin-bottom:2rem;">
                <h2 style="margin:0 0 0.75rem;font-size:1.15rem;">Authentifizierung, Caching &amp; Versionierung</h2>
                <div class="cards-grid" style="grid-template-columns:1fr;">
                  <div class="card" style="padding:0.95rem;">
                    <div class="card-meta"><span class="badge">Auth &amp; Rechte</span></div>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;"><strong>Read-Only ohne API-Key:</strong> Alle <code>/api/v1/*.json</code>-Endpunkte sind öffentlich per <code>GET</code> abrufbar (<code>CORS: *</code>).</p>
                  </div>
                  <div class="card" style="padding:0.95rem;">
                    <div class="card-meta"><span class="badge">Rate Limits &amp; Cache</span></div>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;">Auslieferung über GitHub Pages CDN mit <code>ETag</code>/<code>304</code>-Caching. Große Dateien lokal puffern.</p>
                  </div>
                  <div class="card" style="padding:0.95rem;">
                    <div class="card-meta"><span class="badge">Versionierung</span></div>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;">Stabile Version <code>v1</code> (<code>1.0.0</code>) nach OpenAPI 3.1.0; neue Felder werden abwärtskompatibel ergänzt.</p>
                  </div>
                  <div class="card" style="padding:0.95rem;">
                    <div class="card-meta"><span class="badge">Statuscodes</span></div>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;"><code>200 OK</code> bei gültigem JSON, <code>404</code> bei unbekanntem Pfad; der Live-Tester meldet Netzwerkfehler als <code>Connection error</code>.</p>
                  </div>
                </div>
              </div>

              ${renderMultiLangExplorer({
                title: 'Code-Beispiele in 14 Top-Sprachen (Web, Mobile iOS/Android & Desktop)',
                subtitle: 'Wähle eine Sprache aus und kopiere den fertigen Code mit Syntax-Highlighting',
                copyLabel: 'Code kopieren',
                copyMsg: 'Code-Beispiel in die Zwischenablage kopiert.',
                copyErr: 'Code konnte nicht kopiert werden.',
                examples: buildMultiLangExamples('https://joycemeyer-de.github.io'),
              })}

              ${renderMcpBlock('cURL - Beispiele für alle API-Endpunkte', 'meta · daily · devotionals · posts · videos · search · resources · shortlinks · bible', 'code', buildMultiEndpointCurlExamples('https://joycemeyer-de.github.io'), 'bash')}

              <div class="prose-card" style="margin-bottom:1.5rem;">
                <h2 style="margin:0 0 0.75rem;font-size:1.15rem;">Mehrere Items oder mehrere Endpunkte parallel abrufen</h2>
                <div class="cards-grid" style="grid-template-columns:1fr;margin-bottom:1rem;">
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">Slice &amp; Filter</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Mehrere Items aus einem Endpunkt</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.3rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>jq / Python / Go:</strong> Statt <code>[0]</code> einfach <code>[:5]</code> oder <code>[]</code> nutzen.</li>
                      <li><strong>JS / Mobile / Rust / C#:</strong> <code>slice(0, 5)</code>, <code>take(5)</code> oder <code>first(5)</code>.</li>
                    </ul>
                  </div>
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">Parallel Requests</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Mehrere Endpunkte in allen 14 Sprachen</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.3rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>Web &amp; Skripte:</strong> <code>curl ... | jq -s</code>, <code>Promise.all</code> oder <code>ThreadPoolExecutor</code>.</li>
                      <li><strong>Mobile &amp; Backend:</strong> <code>async let</code>, <code>Future.wait</code>, <code>tokio::join!</code> oder <code>Task.WhenAll</code>.</li>
                    </ul>
                  </div>
                </div>
                <div style="overflow-x:auto;">
                  <table class="api-endpoint-table">
                    <thead>
                      <tr>
                        <th>Sprache</th>
                        <th>Mehrere Items (Slice)</th>
                        <th>Mehrere Endpunkte parallel</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td>cURL + jq</td><td><code>.items[:5]</code> / <code>.items[]</code></td><td><code>curl url1 url2 | jq -s '.'</code></td></tr>
                      <tr><td>JavaScript / TS</td><td><code>items.slice(0, 5)</code></td><td><code>await Promise.all([fetch(u1), fetch(u2)])</code></td></tr>
                      <tr><td>Python 3</td><td><code>data['items'][:5]</code></td><td><code>ThreadPoolExecutor().map(load, urls)</code></td></tr>
                      <tr><td>Swift</td><td><code>items.prefix(5)</code></td><td><code>async let a = ...; async let b = ...</code></td></tr>
                      <tr><td>Kotlin / Java</td><td><code>items.take(5)</code> / <code>subList(0, 5)</code></td><td><code>async { ... }.await()</code> / <code>CompletableFuture.allOf(...)</code></td></tr>
                      <tr><td>Dart</td><td><code>items.take(5).toList()</code></td><td><code>await Future.wait([get(u1), get(u2)])</code></td></tr>
                      <tr><td>Rust</td><td><code>items.iter().take(5)</code></td><td><code>tokio::join!(get(u1), get(u2))</code></td></tr>
                      <tr><td>Go</td><td><code>items[:5]</code></td><td><code>sync.WaitGroup</code> + Goroutines</td></tr>
                      <tr><td>C#</td><td><code>items.EnumerateArray().Take(5)</code></td><td><code>await Task.WhenAll(t1, t2)</code></td></tr>
                      <tr><td>PHP / Ruby / C++</td><td><code>array_slice($a,0,5)</code> / <code>first(5)</code> / <code>std::min</code></td><td><code>curl_multi_exec</code> / <code>Threads</code> / <code>std::async</code></td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              ${renderMcpBlock('Batch & Parallel - Mehrere Endpunkte & Slices in cURL', 'meta + daily + shortlinks[:5]', 'code', '# Fetch multiple endpoints and slice items in parallel\ncurl -s \\\n  "https://joycemeyer-de.github.io/api/v1/meta.json" \\\n  "https://joycemeyer-de.github.io/api/v1/daily.json" \\\n  "https://joycemeyer-de.github.io/api/v1/shortlinks.json" \\\n| jq -s \'{counts: .[0].counts, today: .[1].verses._fallback.displayLocal, links: .[2].items[:5]}\'', 'bash')}

              <div class="prose-card" style="margin-bottom:1.5rem;">
                <h2 style="margin:0 0 0.75rem;font-size:1.15rem;">Best Practices im Client (Suche, Tagesvers &amp; Caching)</h2>
                <div class="cards-grid" style="grid-template-columns:1fr;">
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">search-index.json</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Client-Suche &amp; Filterung</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.3rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>Einmal laden:</strong> <code>search-index.json</code> lokal im Client cachen.</li>
                      <li><strong>Endpunkt-Filter:</strong> Zeitraum (<code>from</code>–<code>to</code>) + <code>limit</code>/<code>offset</code> gelten für <code>search-index.json</code>, <code>devotionals.json</code>, <code>posts.json</code>, <code>videos.json</code>; nur <code>limit</code>/<code>offset</code> für <code>shortlinks.json</code>, <code>categories.json</code>, <code>bible/books.json</code>.</li>
                    </ul>
                  </div>
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">daily.json · ETag</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Tagesdatum (_fallback) &amp; Caching</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.3rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>Kein <code>null</code>:</strong> Immer <code>verses[today] ?? verses._fallback</code> lesen.</li>
                      <li><strong>Client-Cache:</strong> Große JSONs in <code>localStorage</code> oder per <code>ETag</code> puffern.</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div class="notice-box notice-box-warning">
                <strong>Nutzungsbedingungen &amp; Urheberrecht der API:</strong>
                Die Nutzung dieser schreibgeschützten API ist für nicht-kommerzielle Projekte unter Angabe der Originalquellen (<bdi dir="ltr">Joyce Meyer Ministries Deutschland</bdi> und Bibelverlage) frei. Es werden keine unlizenzierten Bibelvolltexte ausgeliefert, und Videos enthalten ausschließlich offizielle YouTube-Metadaten.
              </div>
            </div>
          </section>
        `,
      })
    );

    // 8. STATIC INFO & LEGAL PAGES (1:1 Parity with FA)
    const staticPages = [
      {
        route: '/about-joyce-meyer/',
        nav: 'about-jm',
        title: 'Über Joyce Meyer',
        body: `
          <div class="about-jm-hero">
            <figure class="about-jm-portrait" style="margin:0;">
              <img src="${withBase(basePath, '/assets/images/joyce-meyer-editorial.jpg')}" alt="Joyce Meyer beim Bibelstudium" width="1152" height="864" loading="eager">
            </figure>
            <div>
              <span class="badge badge-accent">${renderIcon('user', 14)} Bibellehrerin &amp; Bestsellerautorin</span>
              <h1 style="margin:0.6rem 0 0.75rem;font-size:clamp(1.45rem,2.6vw,1.95rem);line-height:1.35;">Über Joyce Meyer</h1>
              <p style="margin:0;color:var(--text-secondary);">
                Joyce Meyer (geboren am 4. Juni 1943 in St. Louis, Missouri) gehört zu den weltweit bekanntesten praktischen Bibellehrerinnen und Autorinnen. Ihre klaren, alltagsnahen Lehren helfen Menschen, biblische Wahrheiten auf konkrete Herausforderungen des Lebens anzuwenden.
              </p>
            </div>
          </div>

          <h2>Lebensgeschichte &amp; Dienst</h2>
          <p>
            Nach einer sehr schwierigen Kindheit erlebte Joyce Meyer tiefgreifende innere Heilung und Freiheit durch den Glauben an Jesus Christus. Diese Erfahrung wurde zum Kern ihrer Botschaft: Deine Vergangenheit bestimmt nicht deine Zukunft in Gott.
          </p>
          <p>
            1985 gründete sie <strong>Joyce Meyer Ministries</strong>. Heute erreichen ihre Sendungen, täglichen Andachten und Bücher Millionen Menschen weltweit - auch auf Deutsch über <a href="${escapeHtml(siteConfig.officialSiteUrl)}" target="_blank" rel="noopener noreferrer">joyce-meyer.de</a> und <a href="${escapeHtml(siteConfig.youtubeChannelUrl)}" target="_blank" rel="noopener noreferrer">@JoyceMeyerDeutsch</a>.
          </p>

          <div class="info-pillars-grid">
            <div class="pillar-card">
              <h3>${renderIcon('video', 18)} Das Leben genießen</h3>
              <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">
                Die internationale TV- und Online-Sendung (<bdi dir="ltr">Enjoying Everyday Life</bdi>) mit über <span data-live-stat="videos">${videos.length}</span> deutschsprachigen Videos und Shorts zu Glaube, Frieden und Alltag.
              </p>
            </div>
            <div class="pillar-card">
              <h3>${renderIcon('heart', 18)} Hand of Hope</h3>
              <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">
                Das humanitäre Hilfswerk von Joyce Meyer Ministries für Ernährung, sauberes Wasser, medizinische Hilfe und Katastrophenhilfe weltweit.
              </p>
            </div>
            <div class="pillar-card">
              <h3>${renderIcon('devotional', 18)} Bücher &amp; Tägliche Andachten</h3>
              <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">
                <span data-live-stat="en-books">${resourcesData.englishBooksCount || 184}</span> Bücher im offiziellen englischen Katalog (<bdi dir="ltr">joycemeyer.org/Shop</bdi>) - darunter der Bestseller <em>„Das Schlachtfeld der Gedanken“</em> (<bdi dir="ltr">Battlefield of the Mind</bdi>) - übersetzt in zahlreiche Sprachen.
              </p>
            </div>
          </div>

          <h2>Schwerpunkte der Lehren von Joyce Meyer</h2>
          <ul>
            <li><strong>Erneuerung des Denkens:</strong> Sorgen, Entmutigung und negative Gedankenmuster mit Gottes Wort überwinden.</li>
            <li><strong>Vergebung &amp; innere Heilung:</strong> Freiheit von Bitterkeit, Scham und alten Verletzungen durch Gottes Gnade.</li>
            <li><strong>Identität in Christus:</strong> Den eigenen Wert in Gottes Augen erkennen und ein gesundes Selbstwertgefühl entwickeln.</li>
            <li><strong>Praktischer Glaube im Alltag:</strong> Gebet, Dankbarkeit, Selbstbeherrschung und gesunde Beziehungen in Ehe, Familie und Beruf.</li>
          </ul>

          <h2>Offizielle deutsche Kanäle</h2>
          <div class="social-icon-row" role="group" aria-label="Offizielle deutsche Kanäle von Joyce Meyer">
            <a class="social-icon-btn" href="${escapeHtml(siteConfig.officialSiteUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Offizielle deutsche Website" title="joyce-meyer.de">${renderIcon('globe', 20)}</a>
            <a class="social-icon-btn" href="${escapeHtml(siteConfig.facebookUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Facebook Joyce Meyer Deutschland" title="Facebook">${renderIcon('facebook', 20)}</a>
            <a class="social-icon-btn" href="${escapeHtml(siteConfig.instagramUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Instagram Joyce Meyer Deutschland" title="Instagram">${renderIcon('instagram', 20)}</a>
            <a class="social-icon-btn" href="${escapeHtml(siteConfig.youtubeChannelUrl)}" target="_blank" rel="noopener noreferrer" aria-label="YouTube Joyce Meyer Deutschland" title="YouTube">${renderIcon('video', 20)}</a>
            <a class="social-icon-btn" href="${escapeHtml(siteConfig.pinterestUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Pinterest Joyce Meyer Deutschland" title="Pinterest">${renderIcon('pinterest', 20)}</a>
          </div>

          <div class="notice-box notice-box-warning" style="margin-top:1.5rem;">
            <strong>Transparenz- &amp; Unabhängigkeitshinweis:</strong> Diese Website ist ein unabhängiges, nicht-kommerzielles Archivprojekt und steht in keiner offiziellen Verbindung zu <bdi dir="ltr">Joyce Meyer Ministries</bdi>.
          </div>
        `,
      },
      {
        route: '/about/',
        nav: '',
        title: 'Über diese Website',
        body: `
          <h1>Über die Website <bdi dir="ltr" style="display:inline-block;white-space:nowrap;">joycemeyer-de.github.io</bdi></h1>
          <p>Diese Website ist eine schnelle, vollständig automatisierte statische Web-Plattform auf <bdi dir="ltr">GitHub Pages</bdi>, die deutschsprachige tägliche Andachten, Lesepläne, YouTube-Videos und Bibelstellenverweise übersichtlich und durchsuchbar bündelt.</p>
          <div class="info-pillars-grid">
            <div class="pillar-card">
              <h3>${renderIcon('sparkles', 18)} Automatische Synchronisation</h3>
              <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">Inhalte werden regelmäßig automatisch aus den offiziellen deutschen Quellen (<bdi dir="ltr">joyce-meyer.de</bdi> &amp; <bdi dir="ltr">@JoyceMeyerDeutsch</bdi>) synchronisiert, bereinigt und kategorisiert.</p>
            </div>
            <div class="pillar-card">
              <h3>${renderIcon('bible', 18)} Bibelstellen &amp; deutsche Suche</h3>
              <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">Index aller 66 Bücher der Bibel mit direkter Verlinkung auf <bdi dir="ltr">Bible.com</bdi> sowie umlaut- und <bdi dir="ltr">ß</bdi>-toleranter Volltextsuche.</p>
            </div>
            <div class="pillar-card">
              <h3>${renderIcon('shield', 18)} Datenschutz &amp; Transparenz</h3>
              <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">Keine Werbung, kein Tracking, kein Admin-Backend und Zwei-Klick-Datenschutz für eingebettete YouTube-Videos.</p>
            </div>
          </div>
          <p>Aktuell umfasst das Archiv <strong data-live-stat="devotionals">${devotionals.length}</strong> tägliche Andachten, <strong data-live-stat="posts">${posts.length}</strong> Beiträge &amp; Lesepläne sowie <strong data-live-stat="videos">${videos.length}</strong> YouTube-Videos und Shorts (insgesamt <strong data-live-stat="total">${allContents.length}</strong> Einträge).</p>
          <h2>Offizielle Kanäle &amp; Quellen</h2>
          <div class="social-icon-row" role="group" aria-label="Offizielle Kanäle">
            <a class="social-icon-btn" href="${escapeHtml(siteConfig.officialSiteUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Offizielle Website joyce-meyer.de" title="joyce-meyer.de">${renderIcon('globe', 20)}</a>
            <a class="social-icon-btn" href="${escapeHtml(siteConfig.facebookUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook">${renderIcon('facebook', 20)}</a>
            <a class="social-icon-btn" href="${escapeHtml(siteConfig.instagramUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram">${renderIcon('instagram', 20)}</a>
            <a class="social-icon-btn" href="${escapeHtml(siteConfig.youtubeChannelUrl)}" target="_blank" rel="noopener noreferrer" aria-label="YouTube @JoyceMeyerDeutsch" title="YouTube">${renderIcon('video', 20)}</a>
            <a class="social-icon-btn" href="${escapeHtml(siteConfig.pinterestUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Pinterest" title="Pinterest">${renderIcon('pinterest', 20)}</a>
          </div>
        `,
      },
      {
        route: '/copyright/',
        nav: '',
        title: 'Urheberrecht & Lizenzen',
        body: `
          <h1>Urheberrecht, Quellen &amp; Lizenzen</h1>
          <div class="notice-box notice-box-warning" style="margin-bottom:1.25rem;">
            <strong>Unabhängigkeitshinweis:</strong> Diese Website ist ein unabhängiges, nicht-kommerzielles Projekt und steht in keiner offiziellen Verbindung zu <bdi dir="ltr">Joyce Meyer Ministries</bdi>.
          </div>
          <h2>1. Plattform &amp; Quellcode</h2>
          <p>Quellcode, technische Architektur und Design dieser Plattform gehören zum Open-Source-Projekt <bdi dir="ltr">joycemeyer-de.github.io</bdi>. Die automatische Qualitätsprüfung von Texten beim Build nutzt zudem das Open-Source-Projekt <a href="https://github.com/languagetool-org/languagetool" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">LanguageTool</bdi></a> (LGPL-2.1).</p>
          <h2>2. Inhalte von Joyce Meyer</h2>
          <p>Alle Urheberrechte an den Originalandachten, Texten und Lehren liegen bei <strong>Joyce Meyer Ministries Deutschland</strong> (<bdi dir="ltr">joyce-meyer.de</bdi>). Jede Seite verweist direkt auf die Originalquelle.</p>
          <h2>3. YouTube-Videos</h2>
          <p>Es werden keine Videos heruntergeladen oder neu gehostet. Die Wiedergabe erfolgt ausschließlich über den offiziellen YouTube-Player (<bdi dir="ltr">youtube-nocookie.com</bdi>) nach Zustimmung der Nutzer.</p>
          <h2>4. Deutsche Bibelübersetzungen</h2>
          <div class="info-pillars-grid">
            ${translations
              .map(
                (t) => `
              <div class="pillar-card">
                <h3 style="justify-content:space-between;">
                  <span>${escapeHtml(t.name_local)}</span>
                  <span class="badge">${escapeHtml(t.code)}</span>
                </h3>
                <p style="margin:0 0 0.45rem;font-size:0.84rem;color:var(--text-secondary);"><strong>Verlag:</strong> ${escapeHtml(t.publisher)}</p>
                <p style="margin:0 0 0.45rem;font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(t.copyright_text_local || '')}</p>
                <p style="margin:0;font-size:0.76rem;color:var(--text-muted);">${escapeHtml(t.required_copyright_text || '')}</p>
              </div>
            `
              )
              .join('')}
          </div>
          <h2>5. Kontakt für rechtliche Hinweise</h2>
          <p>Bei Fragen zum Urheberrecht oder Löschungswünschen nutzen Sie bitte die Seite <a href="${withBase(basePath, '/contact/')}">Kontakt</a>.</p>
        `,
      },
      {
        route: '/privacy/',
        nav: '',
        title: 'Datenschutz',
        body: `
          <h1>Datenschutzerklärung</h1>
          <p>Diese Website wurde nach dem Prinzip „Privacy by Design“ ohne Benutzerkonten, Admin-Backend oder Werbe-Tracker entwickelt:</p>
          <ul>
            <li><strong>Statisches Hosting (GitHub Pages):</strong> Alle Seiten werden rein statisch ausgeliefert; es existiert keine serverseitige Benutzerdatenbank.</li>
            <li>
              <strong>YouTube Zwei-Klick-Lösung:</strong>
              Um eine ungewollte Übertragung von IP-Adressen oder Cookies an YouTube/Google zu verhindern, wird beim Seitenaufruf kein Player automatisch geladen. Der Player (<bdi dir="ltr">youtube-nocookie.com</bdi>) startet erst nach aktivem Klick auf <strong>„Zustimmen &amp; Video laden“</strong> oder entsprechender Cookie-Freigabe.
            </li>
            <li><strong>Lokaler Font (<bdi dir="ltr">Inter-Variable.woff2</bdi>):</strong> Die Schriftart wird vollständig lokal auf dieser Domain gehostet - es erfolgen keine Anfragen an externe Google-Fonts-Server.</li>
            <li><strong>Browserspeicher (<bdi dir="ltr">localStorage</bdi>):</strong> Dein Cookie-Status (notwendig) sowie optional Hell-/Dunkelmodus und bevorzugte Bibelübersetzung werden ausschließlich lokal in deinem Browser gespeichert.</li>
            <li><strong>Bible.com-Links:</strong> Bibelstellen verlinken direkt auf <bdi dir="ltr">Bible.com</bdi>; vor dem Anklicken werden keine Daten übertragen.</li>
          </ul>
          <p style="margin-top:1.25rem;"><a class="btn btn-primary btn-sm" href="${withBase(basePath, '/cookies/')}">${renderIcon('shield', 14)} Cookie-Einstellungen verwalten</a></p>
        `,
      },
      {
        route: '/cookies/',
        nav: '',
        title: 'Cookie-Einstellungen',
        body: `
          <h1>Cookie-Verwaltung &amp; Datenschutzeinstellungen</h1>
          <p>Hier kannst du deine Einstellungen für funktionale Präferenzen und externe Medien jederzeit anpassen.</p>
          <div id="cookie-page-form" class="cookie-options-panel" style="border:0;margin-top:1rem;">
            <label class="cookie-option-row is-disabled">
              <span><strong>Notwendig (immer aktiv)</strong><br><small>Speichert deinen aktuellen Datenschutz-Status.</small></span>
              <input type="checkbox" class="toggle-switch" role="switch" checked disabled>
            </label>
            <label class="cookie-option-row">
              <span><strong>Funktional</strong><br><small>Speichert Hell-/Dunkelmodus und deine bevorzugte Bibelübersetzung.</small></span>
              <input type="checkbox" class="toggle-switch" role="switch" data-consent-toggle="functional">
            </label>
            <label class="cookie-option-row is-disabled">
              <span><strong>Statistik (deaktiviert)</strong><br><small>Derzeit ist kein Tracking-Dienst aktiv.</small></span>
              <input type="checkbox" class="toggle-switch" role="switch" data-consent-toggle="analytics" disabled>
            </label>
            <label class="cookie-option-row">
              <span><strong>Externe Medien (YouTube)</strong><br><small>Erlaubt das direkte Laden des offiziellen YouTube-Players.</small></span>
              <input type="checkbox" class="toggle-switch" role="switch" data-consent-toggle="external_media">
            </label>
            <div class="cookie-actions">
              <button type="button" class="btn btn-primary btn-sm" data-cookie-action="accept-all">Alle akzeptieren</button>
              <button type="button" class="btn btn-secondary btn-sm" data-cookie-action="save-custom">Auswahl speichern</button>
              <button type="button" class="btn btn-secondary btn-sm" data-cookie-action="reject-optional">Optionale ablehnen</button>
            </div>
          </div>
        `,
      },
      {
        route: '/imprint/',
        nav: '',
        title: 'Impressum & Rechtliche Hinweise',
        body: `
          <h1>Impressum &amp; Rechtliche Hinweise</h1>
          <p><bdi dir="ltr">joycemeyer-de.github.io</bdi> ist ein nicht-kommerzielles, unabhängiges Informations- und Archivprojekt auf Deutsch, das rein statisch über <bdi dir="ltr">GitHub Pages</bdi> bereitgestellt wird.</p>
          <h2>Datenquellen &amp; Unabhängigkeit</h2>
          <ul>
            <li>Alle Beiträge, Andachten und Videos werden automatisch aus den offiziellen deutschen Quellen (<bdi dir="ltr">joyce-meyer.de</bdi> und <bdi dir="ltr">@JoyceMeyerDeutsch</bdi>) synchronisiert.</li>
            <li>Es besteht keine offizielle Verbindung zu <bdi dir="ltr">Joyce Meyer Ministries</bdi>, YouTube oder den Bibelverlagen.</li>
          </ul>
          <h2>Haftung für externe Links</h2>
          <p>Diese Website enthält direkte Links zu externen Angeboten (<bdi dir="ltr">joyce-meyer.de</bdi>, <bdi dir="ltr">youtube.com</bdi>, <bdi dir="ltr">bible.com</bdi>). Für die Inhalte der verlinkten Seiten sind ausschließlich deren Betreiber verantwortlich.</p>
          <p>Für technische oder rechtliche Anfragen nutzen Sie bitte die Seite <a href="${withBase(basePath, '/contact/')}">Kontakt</a>.</p>
        `,
      },
      {
        route: '/contact/',
        nav: '',
        title: 'Kontakt & Über den Entwickler',
        body: `
          <h1>Kontakt &amp; Über den Entwickler</h1>

          <div class="notice-box" style="margin-bottom:1.5rem;">
            <h2 style="margin:0 0 0.5rem;font-size:1.1rem;color:var(--text-primary);">Über mich &amp; das Ziel dieses Projekts</h2>
            <p style="margin:0 0 0.65rem;">
              Ich bin <strong>Amir Argani</strong>, Software-Ingenieur und Spezialist für Data Science &amp; KI (<bdi dir="ltr">Data Science &amp; AI</bdi>) mit Wohnsitz in Deutschland. Meine Leidenschaft für automatisierte, saubere und zuverlässige Systeme hat mich dazu bewegt, diese Plattform völlig unabhängig und nicht-kommerziell zu entwickeln.
            </p>
            <p style="margin:0 0 0.85rem;">
              <strong>Mein Ziel mit dieser Website</strong> ist es, deutschsprachige tägliche Andachten, Videos, Lesepläne, Podcasts und Bibelverweise in einer modernen, schnellen, werbefreien und datenschutzfreundlichen Umgebung dauerhaft zugänglich zu machen.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:0.6rem;">
              <a class="btn btn-primary btn-sm" href="https://linkedin.com/in/amir-argani" target="_blank" rel="noopener noreferrer">${renderIcon('linkedin', 15)} LinkedIn</a>
              <a class="btn btn-secondary btn-sm" href="https://github.com/amirargani" target="_blank" rel="noopener noreferrer">${renderIcon('github', 15)} GitHub</a>
              <a class="btn btn-secondary btn-sm" href="https://amirargani.github.io/" target="_blank" rel="noopener noreferrer">${renderIcon('globe', 15)} Persönliche Website (<bdi dir="ltr">amirargani.github.io</bdi>)</a>
            </div>
          </div>

          <p>Für Verbesserungsvorschläge, Fehlermeldungen oder urheberrechtliche Anfragen stehen dir folgende Kontaktwege zur Verfügung:</p>
          <div class="info-pillars-grid">
            <div class="pillar-card">
              <h3>${renderIcon('code', 18)} GitHub-Repository</h3>
              <p style="margin:0 0 0.75rem;font-size:0.88rem;color:var(--text-secondary);">Fehlermeldungen, Feedback oder rechtliche Hinweise direkt über das öffentliche Repository einreichen.</p>
              <a class="btn btn-primary btn-sm" href="${escapeHtml(siteConfig.websiteRepo)}/issues" target="_blank" rel="noopener noreferrer">Issue auf GitHub öffnen ${renderIcon('external', 13)}</a>
            </div>
            <div class="pillar-card">
              <h3>${renderIcon('shield', 18)} Offizielle Organisation</h3>
              <p style="margin:0 0 0.75rem;font-size:0.88rem;color:var(--text-secondary);">Für direkte Anfragen an Joyce Meyer Ministries Deutschland besuche bitte die offizielle Website.</p>
              <a class="btn btn-secondary btn-sm" href="${escapeHtml(siteConfig.officialSiteUrl)}" target="_blank" rel="noopener noreferrer">Offizielle deutsche Website ${renderIcon('external', 13)}</a>
            </div>
          </div>
        `,
      },
    ];

    for (const p of staticPages) {
      writePage(
        p.route,
        renderLayout({
          siteConfig,
          title: p.title,
          canonicalPath: p.route,
          activeNav: p.nav,
          bodyHtml: `<section class="section"><div class="container prose-container"><article class="prose-card prose-body text-justify">${p.body}</article></div></section>`,
        })
      );
    }

    // 9. 404, SITEMAP, ROBOTS, .nojekyll
    writePage(
      '/404.html',
      renderLayout({
        siteConfig,
        title: 'Seite nicht gefunden (404)',
        canonicalPath: '/404.html',
        robots: 'noindex, nofollow',
        bodyHtml: `
          <section class="section">
            <div class="container prose-container">
              <div class="empty-state error-404-state">
                <h1 class="error-404-title">404 - Seite nicht gefunden</h1>
                <p class="error-404-desc">Die angeforderte Adresse wurde möglicherweise verschoben oder existiert nicht mehr.</p>
                <div class="error-404-actions">
                  <a class="btn btn-primary" href="${withBase(basePath, '/')}">${renderIcon('home', 15)} Zur Startseite</a>
                  <a class="btn btn-secondary" href="${withBase(basePath, '/search/')}">${renderIcon('search', 15)} Website durchsuchen</a>
                </div>
              </div>
            </div>
          </section>
        `,
      })
    );

    const baseRoot = siteConfig.siteUrl.replace(/\/+$/, '');
    const mcpManifest = {
      name: 'joycemeyer-mcp',
      version: '1.0.0',
      language: 'de',
      siteUrl: baseRoot,
      apiBaseUrl: `${baseRoot}/api/v1`,
      transports: ['stdio', 'streamable-http'],
      tools: [
        { name: 'search_content', description: 'Durchsucht Andachten, Beiträge und Videos in DE' },
        { name: 'get_daily_verse_and_inspiration', description: 'Liefert Bibelvers des Tages & Impuls des Tages' },
        { name: 'get_latest_items', description: 'Listet aktuelle Andachten, Beiträge oder Videos auf' },
        { name: 'get_resources', description: 'Listet Bücher, Podcasts, Lesepläne, Ratgeber & Sendezeiten auf' },
        { name: 'lookup_shortlink', description: 'Löst /s/<code>/ ShortLinks auf' },
        { name: 'list_bible_books', description: 'Alle 66 Bibelbücher mit Bible.com-Links' },
        { name: 'get_archive_stats', description: 'Aktuelle Archiv-Statistiken (Andachten, Beiträge, Videos, Kategorien)' },
        { name: 'list_categories_and_filter', description: 'Themen/Kategorien auflisten und Inhalte nach Kategorie filtern' },
        { name: 'get_share_and_qr_links', description: 'Social-Share-Links (Telegram/WhatsApp/X/...) & QR-PNG-URL erzeugen' },
      ],
    };
    writeJson('/mcp/manifest.json', mcpManifest);

    const mcpToolParams = {
      search_content: 'query?, type?, preset?, from?, to?, compare?, limit? (1–500), offset? (0+)',
      get_daily_verse_and_inspiration: 'date? (YYYY-MM-DD, Europe/Berlin)',
      get_latest_items: 'kind, limit? (1–500), offset? (0+)',
      get_resources: 'category?',
      lookup_shortlink: 'code',
      list_bible_books: '—',
      get_archive_stats: '—',
      list_categories_and_filter: 'category?, limit? (1–500), offset? (0+)',
      get_share_and_qr_links: 'input',
    };
    const mcpStdioConfig = JSON.stringify(
      { mcpServers: { 'joycemeyer-de': { command: 'node', args: ['/path/to/joycemeyer-de.github.io/mcp/src/transports/stdio.mjs'] } } },
      null,
      2
    );
    const mcpVsCodeConfig = JSON.stringify(
      { servers: { 'joycemeyer-de': { command: 'node', args: ['/path/to/joycemeyer-de.github.io/mcp/src/transports/stdio.mjs'] } } },
      null,
      2
    );
    const mcpCodexConfig = `[mcp_servers.joycemeyer-de]\ncommand = "node"\nargs = ["/path/to/joycemeyer-de.github.io/mcp/src/transports/stdio.mjs"]`;
    const mcpOpenCodeConfig = JSON.stringify(
      {
        $schema: 'https://opencode.ai/config.json',
        mcp: {
          'joycemeyer-de': {
            type: 'local',
            command: ['node', '/path/to/joycemeyer-de.github.io/mcp/src/transports/stdio.mjs'],
            enabled: true,
          },
        },
      },
      null,
      2
    );

    const mcpClients = [
      { name: 'Google Antigravity', file: '~/.gemini/config/mcp_config.json', icon: 'antigravity', transport: 'stdio / HTTP' },
      { name: 'Claude Code', file: '.mcp.json / ~/.claude.json', icon: 'claude', transport: 'stdio / HTTP' },
      { name: 'VS Code & Copilot', file: '.vscode/mcp.json', icon: 'vscode', transport: 'stdio / HTTP' },
      { name: 'Cursor', file: '.cursor/mcp.json', icon: 'cursor', transport: 'stdio / HTTP' },
      { name: 'Gemini CLI', file: '.gemini/settings.json', icon: 'gemini', transport: 'stdio / HTTP' },
      { name: 'OpenAI Codex CLI', file: '.codex/config.toml', icon: 'openai', transport: 'stdio / HTTP' },
      { name: 'OpenCode', file: 'opencode.json / ~/.config/opencode/opencode.json', icon: 'opencode', transport: 'stdio / HTTP' },
      { name: 'T3 Code', file: '~/.t3/userdata/settings.json', icon: 't3code', transport: 'stdio / HTTP' },
      { name: 'ChatGPT & Claude Web', file: 'Remote Connectors', icons: ['openai', 'claude'], transport: 'Streamable HTTP' },
    ];
    function renderMcpBlock(title, fileLabel, icons, codeText, lang = 'json') {
      const iconList = Array.isArray(icons) ? icons : [icons];
      const copyText =
        lang === 'bash'
          ? String(codeText)
              .split('\n')
              .filter((line) => !line.trimStart().startsWith('#'))
              .join('\n')
              .replace(/\n{3,}/g, '\n\n')
              .trim()
          : codeText;
      return `
      <div class="api-console" style="margin-bottom:1.25rem;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;">
          <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              ${iconList.map((ic) => `<span class="cat-icon-box">${renderIcon(ic, 18)}</span>`).join('')}
            </div>
            <div>
              <strong style="display:block;font-size:0.98rem;">${escapeHtml(title)}</strong>
              <code style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(fileLabel)}</code>
            </div>
          </div>
        </div>
        <div class="code-block-wrap" dir="ltr">
          <button type="button" class="code-copy-btn" data-copy-shortlink="${escapeHtml(copyText)}" data-copy-message="Konfiguration in die Zwischenablage kopiert." data-copy-error="Konfiguration konnte nicht kopiert werden." aria-label="Kopieren" title="Kopieren">${renderIcon('copy', 15)}</button>
          <pre class="api-output-pre"><code>${highlightCode(codeText, lang)}</code></pre>
        </div>
      </div>
    `;
    };

    writePage(
      '/mcp/',
      renderLayout({
        siteConfig,
        title: 'MCP-Integration (Model Context Protocol)',
        description: 'Setup-Anleitung und statisches Manifest für KI-Agenten über das Model Context Protocol.',
        canonicalPath: '/mcp/',
        bodyHtml: `
          <section class="section">
            <div class="container">
              ${renderDevPortalNav('mcp', 'MCP')}
              <div class="section-header">
                <div>
                  <span class="badge">MCP · Model Context Protocol</span>
                  <h1 class="section-title" style="margin-top:0.5rem;">KI-Agenten per MCP verbinden</h1>
                  <p class="section-subtitle">Fertige Konfigurationen für Antigravity, Claude Code, VS Code / Copilot, Cursor, Gemini CLI und Codex CLI</p>
                </div>
              </div>

              <div class="categories-grid" style="margin-bottom:1.75rem;">
                ${mcpClients.map((c) => `
                  <div class="card">
                    <div class="card-meta" style="justify-content:space-between;">
                      ${c.icons ? `<div style="display:flex;gap:0.4rem;">${c.icons.map((ic) => `<span class="cat-icon-box">${renderIcon(ic, 18)}</span>`).join('')}</div>` : `<span class="cat-icon-box">${renderIcon(c.icon, 19)}</span>`}
                      <span class="badge">${escapeHtml(c.transport)}</span>
                    </div>
                    <h2 class="card-title" style="font-size:1rem;">${escapeHtml(c.name)}</h2>
                    <p class="card-excerpt" style="font-size:0.82rem;"><code>${escapeHtml(c.file)}</code></p>
                  </div>
                `).join('')}
              </div>

              <div class="prose-card" style="margin-bottom:1.75rem;overflow-x:auto;">
                <h2 style="margin:0 0 1rem;font-size:1.15rem;">Verfügbare MCP-Tools</h2>
                <table class="api-endpoint-table">
                  <thead><tr><th>Tool</th><th>Parameter</th><th>Beschreibung</th></tr></thead>
                  <tbody>
                    ${mcpManifest.tools.map((t) => `<tr><td><code>${escapeHtml(t.name)}</code></td><td><code>${escapeHtml(mcpToolParams[t.name] || '—')}</code></td><td>${escapeHtml(t.description)}</td></tr>`).join('')}
                  </tbody>
                </table>
                <div class="cards-grid" style="grid-template-columns:1fr;margin-top:1rem;">
                  <div class="card" style="padding:0.95rem;">
                    <div class="card-meta"><span class="badge">Datum &amp; Compare</span></div>
                    <p class="card-excerpt" style="font-size:0.84rem;margin:0;"><code>search_content</code> nutzt <code>from</code>/<code>to</code> (<code>YYYY-MM-DD</code>), Presets (<code>today</code>, <code>last7</code>, <code>last30</code>, …) &amp; <code>compare</code> (<code>none</code> | <code>prev</code> | <code>yoy</code>). Tagesvers-Default: <code>Europe/Berlin</code>.</p>
                  </div>
                  <div class="card" style="padding:0.95rem;">
                    <div class="card-meta"><span class="badge">Limit (1–500) &amp; Offset</span></div>
                    <p class="card-excerpt" style="font-size:0.84rem;margin:0;"><code>search_content</code>, <code>get_latest_items</code> &amp; <code>list_categories_and_filter</code> unterstützen <code>limit</code> (<code>1–500</code>) &amp; <code>offset</code> (<code>0+</code>), ebenso REST <code>GET /api/v1/search</code> (<a href="${withBase(basePath, '/docs/#date-limit-offset')}">Docs</a>).</p>
                  </div>
                  <div class="card" style="padding:0.95rem;">
                    <div class="card-meta"><span class="badge">Protokoll &amp; Scope</span></div>
                    <p class="card-excerpt" style="font-size:0.84rem;margin:0;">Implementiert ausschließlich <strong>9 Read-Only Tools</strong> mit Zod-Validierung (keine MCP Resources oder Prompts). Nutzt <code>@modelcontextprotocol/sdk</code> über <code>stdio</code> und zustandsloses <code>Streamable HTTP</code>.</p>
                  </div>
                  <div class="card" style="padding:0.95rem;">
                    <div class="card-meta"><span class="badge">Sicherheit &amp; Fehler</span></div>
                    <p class="card-excerpt" style="font-size:0.84rem;margin:0;">Bei HTTP optionales <code>MCP_BEARER_TOKEN</code> (<code>401 Unauthorized</code> bei ungültigem Token). Ungültige Tool-Parameter liefern <code>isError: true</code>; im <code>stdio</code>-Modus niemals auf <code>stdout</code> loggen.</p>
                  </div>
                </div>
              </div>

              ${renderMcpBlock('Antigravity · Claude Code · Cursor · Gemini CLI · T3 Code', 'mcp_config.json / .mcp.json / .cursor/mcp.json / .gemini/settings.json / settings.json', ['antigravity', 'claude', 'cursor', 'gemini', 't3code'], mcpStdioConfig)}
              ${renderMcpBlock('VS Code & GitHub Copilot', '.vscode/mcp.json', 'vscode', mcpVsCodeConfig)}
              ${renderMcpBlock('OpenCode (opencode.ai)', 'opencode.json / ~/.config/opencode/opencode.json', 'opencode', mcpOpenCodeConfig)}
              ${renderMcpBlock('OpenAI Codex CLI', '.codex/config.toml', 'openai', mcpCodexConfig, 'toml')}
              ${renderMcpBlock('MCP Quickstart - Klonen, installieren & lokal testen', 'cd mcp && npm install && npm test', ['antigravity', 'claude', 'cursor', 'gemini'], '# Clone repository, install MCP dependencies, run tests, and start server\ngit clone https://github.com/joycemeyer-de/joycemeyer-de.github.io.git\ncd joycemeyer-de.github.io/mcp\nnpm install\nnpm test\nnpm start', 'bash')}
              ${renderMcpBlock('Streamable HTTP - Remote-Betrieb für ChatGPT / Claude Web', 'mcp/src/transports/http.mjs', 'openai', 'PORT=8787 MCP_BEARER_TOKEN="your-secret-token" npm --prefix mcp run start:http\n\n# Endpoint: http://127.0.0.1:8787/mcp\n# Header:   Authorization: Bearer your-secret-token', 'bash')}

              <div class="notice-box" style="margin-bottom:1.25rem;">
                <strong>Beispiel-Prompt für KI-Agenten:</strong> „Hole mit <code>get_daily_verse_and_inspiration</code> den heutigen deutschen Bibelvers und suche mit <code>search_content</code> drei passende Andachten zum Thema Frieden.“
              </div>

              <div class="prose-card" style="margin-bottom:1.25rem;">
                <h2 style="margin:0 0 0.75rem;font-size:1.1rem;">Hinweise für macOS, Linux &amp; Windows</h2>
                <div class="cards-grid" style="grid-template-columns:1fr;">
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">macOS &amp; Linux</span></div>
                    <h3 class="card-title" style="font-size:0.98rem;margin-bottom:0.45rem;">Terminal (<code>bash / zsh</code>)</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.35rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>Home-Ordner:</strong> <code>~/</code> steht für <code>/Users/&lt;Name&gt;/</code> (macOS) bzw. <code>/home/&lt;Name&gt;/</code> (Linux).</li>
                      <li><strong>Pfad in <code>args</code>:</strong> <code>"/Users/&lt;Name&gt;/.../mcp/src/transports/stdio.mjs"</code></li>
                      <li><strong>HTTP-Start:</strong> Funktioniert direkt mit <code>PORT=8787 MCP_BEARER_TOKEN="..."</code>.</li>
                    </ul>
                  </div>
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">Windows · PowerShell</span></div>
                    <h3 class="card-title" style="font-size:0.98rem;margin-bottom:0.45rem;">Windows (<code>PowerShell</code>)</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.35rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>Home-Ordner:</strong> <code>~/</code> entspricht <code>C:\\Users\\&lt;Name&gt;\\</code> (<code>%USERPROFILE%\\</code>).</li>
                      <li><strong>Pfad in <code>args</code>:</strong> Vorwärtsschrägstriche nutzen: <code>"C:/Users/&lt;Name&gt;/.../stdio.mjs"</code></li>
                      <li><strong>HTTP-Start:</strong> In PowerShell <code>$env:PORT</code> und <code>$env:MCP_BEARER_TOKEN</code> nutzen (siehe Block unten).</li>
                    </ul>
                  </div>
                </div>
              </div>
              ${renderMcpBlock('Windows PowerShell · Streamable HTTP', 'mcp/src/transports/http.mjs', 'windows', '# Start MCP Streamable HTTP server in Windows PowerShell\n$env:PORT="8787"; $env:MCP_BEARER_TOKEN="your-secret-token"; npm --prefix mcp run start:http', 'bash')}

              <div class="notice-box notice-box-warning">
                <strong>Hinweis zu GitHub Pages:</strong>
                <code>*.github.io</code> stellt statisch die JSON-Daten unter <code>/api/v1/*.json</code> und <code>/mcp/manifest.json</code> bereit; der ausführbare MCP-Server (<code>joycemeyer-de-mcp</code>) läuft lokal per <code>stdio</code> oder auf einem Cloud-Host per <code>Streamable HTTP</code> (für ChatGPT / Claude Web).
              </div>
            </div>
          </section>
        `,
      })
    );

    const docExamples = buildMultiLangExamples('https://joycemeyer-de.github.io');
    const docMcpHttpExample = `PORT=8787 MCP_BEARER_TOKEN="your-secret-token" npm --prefix mcp run start:http\n\n# Endpoint: http://127.0.0.1:8787/mcp\n# Header:   Authorization: Bearer your-secret-token`;
    const docMcpToolExample = JSON.stringify(
      {
        tool: 'search_content',
        arguments: {
          query: 'Hoffnung',
          type: 'all',
          from: '2026-01-01',
          to: '2026-12-31',
          compare: 'prev',
          limit: 10,
          offset: 0,
        },
      },
      null,
      2
    );

    writePage(
      '/docs/',
      renderLayout({
        siteConfig,
        title: 'API & MCP Dokumentation - Beispiele & Nutzung',
        description: 'Vollständige Dokumentation und Code-Beispiele für die statische JSON-API v1 und den MCP-Server joycemeyer-de-mcp.',
        canonicalPath: '/docs/',
        bodyHtml: `
          <section class="section">
            <div class="container">
              ${renderDevPortalNav('docs', 'Docs')}
              <div class="section-header">
                <div>
                  <span class="badge">Docs · API v1 &amp; MCP</span>
                  <h1 class="section-title" style="margin-top:0.5rem;">Dokumentation für API &amp; MCP</h1>
                  <p class="section-subtitle">Schritt-für-Schritt-Anleitung, Code-Beispiele in 14 Sprachen (Web, Mobile iOS/Android &amp; Desktop) und KI-Workflows mit joycemeyer-de-mcp</p>
                </div>
              </div>

              <div class="docs-layout" data-docs-portal>
                <aside class="docs-sidebar" aria-label="Dokumentations-Navigation">
                  <div class="docs-search-box">
                    <label class="sr-only" for="docs-search-input">Dokumentation durchsuchen</label>
                    <input id="docs-search-input" type="search" placeholder="Docs durchsuchen..." data-count-label="{n} von {total} Kapiteln">
                    <div id="docs-search-status" class="docs-search-status" aria-live="polite"></div>
                  </div>
                  <nav aria-label="Inhaltsverzeichnis">
                    <ul class="docs-toc-list">
                      <li><a class="docs-toc-link" data-docs-toc-link href="#api-quickstart"><span class="docs-toc-icon">${renderIcon('zap', 15)}</span><span class="docs-toc-text"><span class="docs-toc-title">1. API Schnellstart</span><span class="docs-toc-sub">Schneller Einstieg</span></span></a></li>
                      <li><a class="docs-toc-link" data-docs-toc-link href="#date-limit-offset"><span class="docs-toc-icon">${renderIcon('calendarRange', 15)}</span><span class="docs-toc-text"><span class="docs-toc-title">2. Datum, Limit &amp; Offset</span><span class="docs-toc-sub">Zeitraum und Pagination</span></span></a></li>
                      <li><a class="docs-toc-link" data-docs-toc-link href="#code-examples"><span class="docs-toc-icon">${renderIcon('globe', 15)}</span><span class="docs-toc-text"><span class="docs-toc-title">3. 14 Sprachen</span><span class="docs-toc-sub">Mehrsprachigkeit</span></span></a></li>
                      <li><a class="docs-toc-link" data-docs-toc-link href="#batch-parallel"><span class="docs-toc-icon">${renderIcon('batchCards', 15)}</span><span class="docs-toc-text"><span class="docs-toc-title">4. Batch &amp; Parallel</span><span class="docs-toc-sub">Mehrere Vorgänge</span></span></a></li>
                      <li><a class="docs-toc-link" data-docs-toc-link href="#mcp-usage"><span class="docs-toc-icon">${renderIcon('mcp', 15)}</span><span class="docs-toc-text"><span class="docs-toc-title">5. MCP-Server</span><span class="docs-toc-sub">Verbindungen und Integration</span></span></a></li>
                      <li><a class="docs-toc-link" data-docs-toc-link href="#schemas-caching"><span class="docs-toc-icon">${renderIcon('database', 15)}</span><span class="docs-toc-text"><span class="docs-toc-title">6. Schemas &amp; Caching</span><span class="docs-toc-sub">Datenstruktur und Speicherung</span></span></a></li>
                      <li><a class="docs-toc-link" data-docs-toc-link href="#mcp-tools-tests"><span class="docs-toc-icon">${renderIcon('flaskConical', 15)}</span><span class="docs-toc-text"><span class="docs-toc-title">7. MCP-Tools &amp; Tests</span><span class="docs-toc-sub">Testen und Validieren</span></span></a></li>
                      <li><a class="docs-toc-link" data-docs-toc-link href="#dev-notes"><span class="docs-toc-icon">${renderIcon('shieldCheck', 15)}</span><span class="docs-toc-text"><span class="docs-toc-title">8. Architektur, Sicherheit &amp; FAQ</span><span class="docs-toc-sub">Sicherheit und Zuverlässigkeit</span></span></a></li>
                    </ul>
                  </nav>
                </aside>
                <div class="docs-main">

              <div id="api-quickstart" data-docs-section data-docs-title="1. Schnellstart mit der REST JSON API v1" class="prose-card" style="margin-bottom:1.75rem;">
                <h2 style="margin:0 0 0.75rem;font-size:1.15rem;">1. Schnellstart mit der REST JSON API v1</h2>
                <div class="api-url-bar" style="margin-bottom:0.85rem;justify-content:space-between;">
                  <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">
                    <span class="api-method-pill">GET</span>
                    <code>https://joycemeyer-de.github.io/api/v1/</code>
                  </div>
                  <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                    <span class="badge">Read-Only</span>
                    <span class="badge badge-neutral">Kein API-Key</span>
                    <span class="badge badge-neutral">CORS: *</span>
                  </div>
                </div>
                <div class="cards-grid" style="grid-template-columns:1fr;">
                  <div class="card" style="padding:0.9rem;">
                    <div class="card-meta"><span class="badge">daily.json</span></div>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;">Bibelvers des Tages (Bible.com) &amp; Impuls des Tages.</p>
                  </div>
                  <div class="card" style="padding:0.9rem;">
                    <div class="card-meta"><span class="badge">devotionals · posts · videos</span></div>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;">Alle Andachten, Beiträge &amp; offiziellen YouTube-Videos.</p>
                  </div>
                  <div class="card" style="padding:0.9rem;">
                    <div class="card-meta"><span class="badge">search-index.json</span></div>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;">Einheitlicher Suchindex für schnelle Client-Suche &amp; Filter.</p>
                  </div>
                  <div class="card" style="padding:0.9rem;">
                    <div class="card-meta"><span class="badge">resources · shortlinks · bible</span></div>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;">Bücher, Podcasts, Lesepläne, ShortLinks &amp; 66 Bibelbücher.</p>
                  </div>
                </div>
              </div>

              <div id="date-limit-offset" data-docs-section data-docs-title="2. Datum, Limit & Offset (Filter & Paginierung)" class="prose-card" style="margin-bottom:1.75rem;">
                <h2 style="margin:0 0 0.75rem;font-size:1.15rem;">2. Datum, Limit &amp; Offset (Filter &amp; Paginierung)</h2>
                <div class="cards-grid" style="grid-template-columns:1fr;margin-bottom:1rem;">
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">Datum · from / to / preset</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Datumsfilter &amp; Vergleichsmodus</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.35rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>Format:</strong> ISO-Datum <code>YYYY-MM-DD</code> (z. B. <code>2026-01-01</code> bis <code>2026-12-31</code>).</li>
                      <li><strong>11 Presets (MCP &amp; REST):</strong> <code>today</code>, <code>yesterday</code>, <code>last7</code>, <code>last30</code>, <code>last90</code>, <code>lastMonth</code>, <code>lastYear</code>, <code>weekToDate</code>, <code>monthToDate</code>, <code>yearToDate</code>, <code>allTime</code>.</li>
                      <li><strong>Vergleich (<code>compare</code>):</strong> <code>none</code>, <code>prev</code> (vorheriger Zeitraum) oder <code>yoy</code> (Vorjahreszeitraum) im <code>/search/</code>-UI &amp; MCP <code>search_content</code>.</li>
                      <li><strong>Grenzen (<code>meta.json</code>):</strong> <code>dateRange.earliest</code> und <code>dateRange.latest</code> liefern den verfügbaren Zeitraum.</li>
                    </ul>
                  </div>
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">Paginierung · limit &amp; offset</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Limit (<code>1–500</code>) &amp; Offset (<code>0+</code>)</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.35rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong><code>limit</code> (1–500):</strong> Maximale Anzahl Datensätze pro Antwort.</li>
                      <li><strong><code>offset</code> (0+):</strong> Anzahl übersprungener Einträge ab Listenanfang.</li>
                      <li><strong>Seitenformel:</strong> <code>offset = (Seite - 1) × limit</code> (Seite 1: <code>limit=50, offset=0</code>; Seite 2: <code>limit=50, offset=50</code>).</li>
                      <li><strong>Statisches JSON vs. REST:</strong> GitHub Pages liefert statische JSONs (Filterung im Client / <code>jq</code>); der MCP-HTTP-Server bietet <code>GET /api/v1/search</code> mit echten URL-Parametern.</li>
                    </ul>
                  </div>
                </div>
                <div style="overflow-x:auto;">
                  <table class="api-endpoint-table">
                    <thead>
                      <tr>
                        <th>Bereich / Endpunkt</th>
                        <th>Datum (<code>preset</code>, <code>from</code>, <code>to</code>)</th>
                        <th><code>limit</code> (<code>1–500</code>) &amp; <code>offset</code> (<code>0+</code>)</th>
                        <th>Hinweis</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td><code>search-index.json</code>, <code>devotionals.json</code>, <code>posts.json</code>, <code>videos.json</code></td><td>Ja</td><td>Ja</td><td>Im <code>/api/</code>-Tester &amp; per <code>jq</code> / Client filter- und blätterbar</td></tr>
                      <tr><td><code>shortlinks.json</code>, <code>categories.json</code>, <code>bible/books.json</code></td><td>Nein</td><td>Ja</td><td>Nur Paginierung über <code>limit</code> &amp; <code>offset</code> (ohne Datumsfeld)</td></tr>
                      <tr><td><code>meta.json</code>, <code>daily.json</code>, <code>resources.json</code>, <code>bible/translations.json</code></td><td>Nein</td><td>Nein</td><td>Einzel-/Metadaten-Objekte ohne Listen-Paginierung</td></tr>
                      <tr><td>MCP: <code>search_content</code> &amp; <code>GET /api/v1/search</code></td><td>Ja (+ <code>compare</code>)</td><td>Ja</td><td>Serverseitige Filterung &amp; Paginierung in MCP / HTTP / Vercel / Worker</td></tr>
                      <tr><td>MCP: <code>get_latest_items</code> &amp; <code>list_categories_and_filter</code></td><td>Nein</td><td>Ja</td><td>Direkte Begrenzung per <code>limit</code> &amp; <code>offset</code></td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div id="code-examples" data-docs-section data-docs-title="3. Code-Beispiele in 14 Sprachen">
              ${renderMultiLangExplorer({
                title: '3. Code-Beispiele in 14 Top-Sprachen (Web, Mobile iOS/Android & Desktop)',
                subtitle: 'Wähle eine Sprache aus und kopiere den fertigen Code mit Syntax-Highlighting',
                copyLabel: 'Code kopieren',
                copyMsg: 'Code-Beispiel in die Zwischenablage kopiert.',
                copyErr: 'Code konnte nicht kopiert werden.',
                examples: docExamples,
              })}
              ${renderMcpBlock('cURL - Beispiele für alle API-Endpunkte', 'meta · daily · devotionals · posts · videos · search · resources · shortlinks · bible', 'code', buildMultiEndpointCurlExamples('https://joycemeyer-de.github.io'), 'bash')}
              </div>

              <div id="batch-parallel" data-docs-section data-docs-title="4. Mehrere Items & Endpunkte parallel" class="prose-card" style="margin-bottom:1.5rem;">
                <h2 style="margin:0 0 0.75rem;font-size:1.15rem;">Mehrere Items oder mehrere Endpunkte parallel abrufen</h2>
                <div class="cards-grid" style="grid-template-columns:1fr;margin-bottom:1rem;">
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">Slice &amp; Filter</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Mehrere Items aus einem Endpunkt</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.3rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>jq / Python / Go:</strong> Statt <code>[0]</code> einfach <code>[:5]</code> oder <code>[]</code> nutzen.</li>
                      <li><strong>JS / Mobile / Rust / C#:</strong> <code>slice(0, 5)</code>, <code>take(5)</code> oder <code>first(5)</code>.</li>
                    </ul>
                  </div>
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">Parallel Requests</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Mehrere Endpunkte in allen 14 Sprachen</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.3rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>Web &amp; Skripte:</strong> <code>curl ... | jq -s</code>, <code>Promise.all</code> oder <code>ThreadPoolExecutor</code>.</li>
                      <li><strong>Mobile &amp; Backend:</strong> <code>async let</code>, <code>Future.wait</code>, <code>tokio::join!</code> oder <code>Task.WhenAll</code>.</li>
                    </ul>
                  </div>
                </div>
                <div style="overflow-x:auto;">
                  <table class="api-endpoint-table">
                    <thead>
                      <tr>
                        <th>Sprache</th>
                        <th>Mehrere Items (Slice)</th>
                        <th>Mehrere Endpunkte parallel</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td>cURL + jq</td><td><code>.items[:5]</code> / <code>.items[]</code></td><td><code>curl url1 url2 | jq -s '.'</code></td></tr>
                      <tr><td>JavaScript / TS</td><td><code>items.slice(0, 5)</code></td><td><code>await Promise.all([fetch(u1), fetch(u2)])</code></td></tr>
                      <tr><td>Python 3</td><td><code>data['items'][:5]</code></td><td><code>ThreadPoolExecutor().map(load, urls)</code></td></tr>
                      <tr><td>Swift</td><td><code>items.prefix(5)</code></td><td><code>async let a = ...; async let b = ...</code></td></tr>
                      <tr><td>Kotlin / Java</td><td><code>items.take(5)</code> / <code>subList(0, 5)</code></td><td><code>async { ... }.await()</code> / <code>CompletableFuture.allOf(...)</code></td></tr>
                      <tr><td>Dart</td><td><code>items.take(5).toList()</code></td><td><code>await Future.wait([get(u1), get(u2)])</code></td></tr>
                      <tr><td>Rust</td><td><code>items.iter().take(5)</code></td><td><code>tokio::join!(get(u1), get(u2))</code></td></tr>
                      <tr><td>Go</td><td><code>items[:5]</code></td><td><code>sync.WaitGroup</code> + Goroutines</td></tr>
                      <tr><td>C#</td><td><code>items.EnumerateArray().Take(5)</code></td><td><code>await Task.WhenAll(t1, t2)</code></td></tr>
                      <tr><td>PHP / Ruby / C++</td><td><code>array_slice($a,0,5)</code> / <code>first(5)</code> / <code>std::min</code></td><td><code>curl_multi_exec</code> / <code>Threads</code> / <code>std::async</code></td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              ${renderMcpBlock('Batch & Parallel - Mehrere Endpunkte & Slices in cURL', 'meta + daily + shortlinks[:5]', 'code', '# Fetch multiple endpoints and slice items in parallel\ncurl -s \\\n  "https://joycemeyer-de.github.io/api/v1/meta.json" \\\n  "https://joycemeyer-de.github.io/api/v1/daily.json" \\\n  "https://joycemeyer-de.github.io/api/v1/shortlinks.json" \\\n| jq -s \'{counts: .[0].counts, today: .[1].verses._fallback.displayLocal, links: .[2].items[:5]}\'', 'bash')}

              <div class="prose-card" style="margin-bottom:1.5rem;">
                <h2 style="margin:0 0 0.75rem;font-size:1.15rem;">Best Practices im Client (Suche, Tagesvers &amp; Caching)</h2>
                <div class="cards-grid" style="grid-template-columns:1fr;">
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">search-index.json</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Client-Suche &amp; Filterung</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.3rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>Einmal laden:</strong> <code>search-index.json</code> lokal im Client cachen.</li>
                      <li><strong>Endpunkt-Filter:</strong> Zeitraum (<code>from</code>–<code>to</code>) + <code>limit</code>/<code>offset</code> gelten für <code>search-index.json</code>, <code>devotionals.json</code>, <code>posts.json</code>, <code>videos.json</code>; nur <code>limit</code>/<code>offset</code> für <code>shortlinks.json</code>, <code>categories.json</code>, <code>bible/books.json</code>.</li>
                    </ul>
                  </div>
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">daily.json · ETag</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Tagesdatum (_fallback) &amp; Caching</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.3rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>Kein <code>null</code>:</strong> Immer <code>verses[today] ?? verses._fallback</code> lesen.</li>
                      <li><strong>Client-Cache:</strong> Große JSONs in <code>localStorage</code> oder per <code>ETag</code> puffern.</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div id="mcp-usage" data-docs-section data-docs-title="5. Nutzung des MCP-Servers (joycemeyer-de-mcp)" class="prose-card" style="margin-bottom:1.5rem;">
                <h2 style="margin:0 0 0.75rem;font-size:1.15rem;">5. Nutzung des MCP-Servers (<code>joycemeyer-de-mcp</code>)</h2>
                <div class="cards-grid" style="grid-template-columns:1fr;margin-bottom:1rem;">
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">Lokal · stdio</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Lokaler Betrieb in IDE &amp; CLI</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.3rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>Clients:</strong> Antigravity, Claude Code, Cursor &amp; VS Code.</li>
                      <li><strong>Einstieg:</strong> <code>node mcp/src/transports/stdio.mjs</code></li>
                    </ul>
                  </div>
                  <div class="card" style="padding:1rem;">
                    <div class="card-meta"><span class="badge">Remote · Streamable HTTP</span></div>
                    <h3 class="card-title" style="font-size:1rem;margin-bottom:0.45rem;">Remote-Server mit Bearer-Token</h3>
                    <ul style="margin:0;padding-inline-start:1.15rem;display:grid;gap:0.3rem;font-size:0.85rem;color:var(--text-secondary);">
                      <li><strong>Sicherheit:</strong> <code>MCP_BEARER_TOKEN</code> hinter HTTPS setzen.</li>
                      <li><strong>Endpunkt:</strong> <code>/mcp</code> &amp; <code>/health</code> (9 Tools, 0 Resources/Prompts).</li>
                    </ul>
                  </div>
                </div>
                <div class="notice-box" style="margin:0 0 1rem;"><strong>Beispiel-Prompt für KI-Agenten:</strong> „Hole mit <code>get_daily_verse_and_inspiration</code> den heutigen deutschen Bibelvers und suche mit <code>search_content</code> drei passende Andachten zum Thema Frieden.“</div>
              ${renderMcpBlock('MCP Quickstart - Klonen, installieren & lokal testen', 'cd mcp && npm install && npm test', ['antigravity', 'claude', 'cursor', 'gemini'], '# Clone repository, install MCP dependencies, run tests, and start server\ngit clone https://github.com/joycemeyer-de/joycemeyer-de.github.io.git\ncd joycemeyer-de.github.io/mcp\nnpm install\nnpm test\nnpm start', 'bash')}
              ${renderMcpBlock('Client-Setup · Antigravity · Claude Code · Cursor · Gemini CLI · T3 Code', 'mcp_config.json / .mcp.json / .cursor/mcp.json / settings.json', ['antigravity', 'claude', 'cursor', 'gemini', 't3code'], mcpStdioConfig)}
              ${renderMcpBlock('Client-Setup · OpenCode (opencode.ai)', 'opencode.json', 'opencode', mcpOpenCodeConfig)}
              ${renderMcpBlock('Client-Setup · VS Code & GitHub Copilot', '.vscode/mcp.json', 'vscode', mcpVsCodeConfig)}
              ${renderMcpBlock('MCP Tool-Aufruf - Beispiel-Payload', 'search_content', ['antigravity', 'claude', 'cursor', 'gemini'], docMcpToolExample, 'json')}
              ${renderMcpBlock('Streamable HTTP - Remote-Betrieb mit Bearer-Token', 'mcp/src/transports/http.mjs', 'openai', docMcpHttpExample, 'bash')}
              ${renderMcpBlock('REST Query-Endpunkt (MCP HTTP / Vercel / Cloudflare Workers)', 'GET /api/v1/search?from=YYYY-MM-DD&to=YYYY-MM-DD&limit=50&offset=0', 'code', 'curl -s "http://127.0.0.1:8787/api/v1/search?q=Hoffnung&from=2026-01-01&to=2026-12-31&limit=50&offset=0" | jq \'.\'\n# Paginierung (Seite 2: offset=50, limit=50):\ncurl -s "http://127.0.0.1:8787/api/v1/search?from=2026-01-01&to=2026-12-31&limit=50&offset=50" | jq \'.\'\n# Statisches JSON (GitHub Pages) mit jq filtern & blättern:\ncurl -s "https://joycemeyer-de.github.io/api/v1/search-index.json" | jq \'[.[] | select(.date >= "2026-01-01" and .date <= "2026-12-31")][0:50]\'', 'bash')}
              </div>

              <div id="schemas-caching" data-docs-section data-docs-title="6. Schemas, Caching & Fehlerbehandlung" class="prose-card" style="margin-bottom:1.5rem;overflow-x:auto;">
                <h2 style="margin:0 0 0.75rem;font-size:1.15rem;">6. Datenmodelle (Schemas), Caching &amp; Fehlerbehandlung</h2>
                <table class="api-endpoint-table" style="margin-bottom:1rem;">
                  <thead>
                    <tr>
                      <th>Endpunkt</th>
                      <th>Wurzel / Schlüssel</th>
                      <th>Wichtige Felder</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td><code>/api/v1/meta.json</code></td><td>Metadaten-Objekt</td><td><code>version</code>, <code>language</code>, <code>generatedAt</code>, <code>counts</code>, <code>dateRange</code></td></tr>
                    <tr><td><code>/api/v1/daily.json</code></td><td><code>verses[YYYY-MM-DD]</code>, <code>_fallback</code></td><td><code>refKey</code>, <code>displayLocal</code>, <code>bibleComPath</code>, <code>bibleComUrl</code></td></tr>
                    <tr><td><code>/api/v1/devotionals.json</code></td><td>Array von Objekten</td><td><code>id</code>, <code>title</code>, <code>date</code>, <code>url</code>, <code>shortUrl</code></td></tr>
                    <tr><td><code>/api/v1/posts.json</code> &amp; <code>videos.json</code></td><td>Array von Objekten</td><td><code>id</code>, <code>title</code>, <code>date</code>, <code>youtubeVideoId</code>, <code>shortUrl</code></td></tr>
                    <tr><td><code>/api/v1/search-index.json</code></td><td>Array (DE/EN) · <code>items[]</code> (FA)</td><td><code>id</code>, <code>type</code>, <code>title</code>, <code>date</code>, <code>categories</code>, <code>url</code></td></tr>
                    <tr><td><code>/api/v1/categories.json</code> &amp; <code>resources.json</code></td><td>Array / Objekt</td><td><code>slug</code>, <code>name_local</code>, <code>item_count</code>, <code>shortUrl</code></td></tr>
                    <tr><td><code>/api/v1/shortlinks.json</code></td><td><code>items[]</code></td><td><code>code</code>, <code>shortUrl</code>, <code>targetUrl</code></td></tr>
                    <tr><td><code>/api/v1/bible/books.json</code> &amp; <code>translations.json</code></td><td>Array von Objekten</td><td><code>usfm</code>, <code>nameLocal</code>, <code>chapters</code>, <code>status</code>, <code>bible_com_url</code></td></tr>
                    <tr><td>QR PNG Helper (<code>api.qrserver.com</code>)</td><td>Binäres PNG (<code>512×512</code>)</td><td><code>qzone=2</code>, <code>color=0b1324</code>, <code>bgcolor=ffffff</code> (nicht als JSON parsen)</td></tr>
                  </tbody>
                </table>
                <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
                  <span class="badge">200 OK · Gültige Antwort</span>
                  <span class="badge badge-neutral">304 / ETag · CDN-Cache 5–15 Min</span>
                  <span class="badge badge-neutral">Keine API-Keys · Kostenloses CDN</span>
                  <span class="badge badge-neutral">404 Not Found · Unbekannter Pfad</span>
                  <span class="badge badge-accent">401 Unauthorized · Ungültiger MCP_BEARER_TOKEN</span>
                </div>
              </div>

              ${renderMcpBlock('Response-Schema - Beispiel für daily.json', '/api/v1/daily.json', 'code', '{\n  "verses": {\n    "_fallback": {\n      "refKey": "JHN.3.16",\n      "displayLocal": "Johannes 3,16",\n      "bibleComUrl": "https://www.bible.com/de/bible/..."\n    }\n  }\n}', 'json')}

              <div id="mcp-tools-tests" data-docs-section data-docs-title="7. MCP-Tools & Automatisierte Tests" class="prose-card" style="margin-bottom:1.5rem;overflow-x:auto;">
                <h2 style="margin:0 0 0.75rem;font-size:1.15rem;">7. MCP-Tools &amp; Automatisierte Tests</h2>
                <table class="api-endpoint-table">
                  <thead>
                    <tr>
                      <th>Tool-Name</th>
                      <th>Parameter</th>
                      <th>Beschreibung</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${mcpManifest.tools.map((t) => `<tr><td><code>${escapeHtml(t.name)}</code></td><td><code>${escapeHtml(mcpToolParams[t.name] || '—')}</code></td><td>${escapeHtml(t.description)}</td></tr>`).join('')}
                  </tbody>
                </table>
              ${renderMcpBlock('Tests & Build - 14-Sprachen-Beispiele & MCP-Server prüfen', 'npm test && npm run test:docs-real', 'code', '# Run full test suite including 126 code examples (14 languages x 9 scenarios)\nnpm test\n\n# Execute docs examples in real locally installed runtimes\nnpm run test:docs-real\n\n# Test MCP server and rebuild static site\ncd mcp && npm test && cd .. && npm run build', 'bash')}
              </div>

              <div id="dev-notes" data-docs-section data-docs-title="8. Architektur, Sicherheit & FAQ" class="prose-card" style="margin-bottom:1.25rem;">
                <h2 style="margin:0 0 0.75rem;font-size:1.15rem;">8. Architektur, Sicherheit, Fehlerbehebung &amp; Mitwirken</h2>
                <div class="cards-grid" style="grid-template-columns:1fr;margin-bottom:1rem;">
                  <div class="card" style="padding:1rem;">
                    <h3 class="card-title" style="font-size:0.98rem;margin-bottom:0.3rem;">Node.js &gt;= 22 &amp; Architektur</h3>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;">Zero-Dependency Static Site Generator mit Build-Time SQLite (<code>node:sqlite</code> + FTS5) für DE, EN &amp; FA. Im Ordner <code>mcp/</code> einmal <code>npm install &amp;&amp; npm test</code> ausführen.</p>
                  </div>
                  <div class="card" style="padding:1rem;">
                    <h3 class="card-title" style="font-size:0.98rem;margin-bottom:0.3rem;">Local-first &amp; Deployment</h3>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;">Liest zuerst <code>dist/api/v1/*.json</code> lokal und fällt sonst auf GitHub Pages CDN (5-Minuten-Cache) zurück. MCP lässt sich auf Vercel, Cloudflare Workers oder PaaS deployen.</p>
                  </div>
                  <div class="card" style="padding:1rem;">
                    <h3 class="card-title" style="font-size:0.98rem;margin-bottom:0.3rem;"><code>stdio</code> &amp; HTTP-Sicherheit</h3>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;">Im <code>stdio</code>-Modus niemals nach <code>stdout</code> loggen (<code>console.error</code>). Bei HTTP immer <code>MCP_BEARER_TOKEN</code> setzen (<code>401</code> bei Fehlschlag).</p>
                  </div>
                  <div class="card" style="padding:1rem;">
                    <h3 class="card-title" style="font-size:0.98rem;margin-bottom:0.3rem;">FAQ, Changelog &amp; Mitwirken</h3>
                    <p class="card-excerpt" style="font-size:0.85rem;margin:0;">Keine unlizenzierten Bibel-Volltexte (Links zu Bible.com); Inhaltsrechte liegen bei Joyce Meyer Ministries. Änderungen über Feature-Branch, <code>npm test</code> &amp; Pull Request auf GitHub einreichen.</p>
                  </div>
                </div>
              </div>

              <div id="docs-search-empty" class="notice-box" hidden>
                Keine passenden Kapitel für diesen Suchbegriff gefunden. Mit <code>Escape</code> zurücksetzen.
              </div>

              <nav class="docs-prev-next" aria-label="Kapitelnavigation">
                <a id="docs-prev-link" href="#api-quickstart" hidden>
                  <span class="docs-prev-next-label">← Vorheriges Kapitel</span>
                  <span class="docs-prev-next-title"></span>
                </a>
                <a id="docs-next-link" href="#date-limit-offset" hidden>
                  <span class="docs-prev-next-label">Nächstes Kapitel →</span>
                  <span class="docs-prev-next-title"></span>
                </a>
              </nav>

                </div>
              </div>
            </div>
          </section>
        `,
      })
    );

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Array.from(
      new Set(sitemapRoutes)
    )
      .map((r) => `  <url><loc>${escapeHtml(baseRoot + r)}</loc></url>`)
      .join('\n')}\n</urlset>\n`;
    fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf8');
    fs.writeFileSync(
      path.join(outDir, 'robots.txt'),
      `User-agent: *\nAllow: /\nSitemap: ${baseRoot}/sitemap.xml\n`,
      'utf8'
    );
    fs.writeFileSync(path.join(outDir, '.nojekyll'), '', 'utf8');

    return { totalPages };
  } finally {
    db.close();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = buildStaticSite();
  console.log(`Static German site built successfully: ${result.totalPages} HTML pages generated in dist/.`);
}
