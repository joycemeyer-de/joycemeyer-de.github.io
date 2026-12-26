import { escapeHtml } from '../sync/sourceAdapter.mjs';
import { formatGermanDate } from '../sync/textNormalizer.mjs';
import { renderIcon } from './icons.mjs';

const NAV_ITEMS = [
  { href: '/', label: 'Startseite', key: 'home', icon: 'home' },
  { href: '/devotionals/', label: 'Tägliche Andachten', key: 'devotionals', icon: 'devotional' },
  { href: '/videos/', label: 'Videos', key: 'videos', icon: 'video' },
  { href: '/posts/', label: 'Beiträge', key: 'posts', icon: 'post' },
  { href: '/bible/', label: 'Bibel', key: 'bible', icon: 'bible' },
  { href: '/resources/', label: 'Ressourcen', key: 'resources', icon: 'folder' },
  { href: '/categories/', label: 'Themen', key: 'categories', icon: 'categories' },
  { href: '/about-joyce-meyer/', label: 'Über Joyce Meyer', key: 'about-jm', icon: 'user' },
];

export function renderDateBadge(isoDate) {
  const { formatted, shortDate } = formatGermanDate(isoDate);
  return `<span class="dual-date" title="${escapeHtml(formatted)}">${renderIcon('calendar', 14)} <span>${escapeHtml(shortDate)}</span></span>`;
}

export const CONTENT_TYPE_LABELS = {
  devotional: 'Tägliche Andacht',
  post: 'Beitrag',
  article: 'Artikel',
  video: 'Video',
  short: 'Short',
  impulse: 'Impuls',
};

export function withBase(basePath, route) {
  const cleanBase = basePath ? `/${basePath.replace(/^\/+|\/+$/g, '')}` : '';
  const cleanRoute = route.startsWith('/') ? route : `/${route}`;
  return `${cleanBase}${cleanRoute}`;
}

export function contentUrl(basePath, item) {
  if (item.content_type === 'devotional') return withBase(basePath, `/devotionals/${item.slug}/`);
  if (item.content_type === 'video' || item.content_type === 'short') {
    return withBase(basePath, `/videos/${item.slug}/`);
  }
  return withBase(basePath, `/posts/${item.slug}/`);
}

export function renderLayout({
  siteConfig,
  title,
  description,
  canonicalPath,
  activeNav = '',
  jsonLd = null,
  extraScripts = [],
  ogImage = '',
  ogType = 'website',
  robots = '',
  bodyHtml,
}) {
  const basePath = siteConfig.basePath || '';
  const fullTitle = title ? `${title} | ${siteConfig.siteName}` : siteConfig.siteName;
  const metaDesc = description || siteConfig.siteDescription;
  const siteRoot = siteConfig.siteUrl.replace(/\/+$/, '');
  const canonicalUrl = `${siteRoot}${canonicalPath}`;
  const previewImage = ogImage || `${siteRoot}${withBase(basePath, '/assets/images/joyce-meyer-editorial.jpg')}`;

  const navLinksHtml = NAV_ITEMS.map(
    (item) =>
      `<a href="${withBase(basePath, item.href)}" ${
        activeNav === item.key ? 'aria-current="page"' : ''
      }>${renderIcon(item.icon, 16)} <span>${escapeHtml(item.label)}</span></a>`
  ).join('\n');

  const jsonLdScript = jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`
    : '';

  const scriptsHtml = [
    `<script src="${withBase(basePath, '/assets/js/app.js?v=20261225-mob1')}" defer></script>`,
    ...extraScripts.map((src) => `<script src="${withBase(basePath, src.includes('?') ? src : `${src}?v=20261225-api2`)}" defer></script>`),
  ].join('\n  ');

  return `<!DOCTYPE html>
<html lang="de" dir="ltr" data-theme="light" data-base-path="${escapeHtml(basePath)}" data-timezone="${escapeHtml(siteConfig.timezone)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">${robots ? `\n  <meta name="robots" content="${escapeHtml(robots)}">` : ''}
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:locale" content="de_DE">
  <meta property="og:type" content="${escapeHtml(ogType)}">
  <meta property="og:title" content="${escapeHtml(fullTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:site_name" content="${escapeHtml(siteConfig.siteName)}">
  <meta property="og:image" content="${escapeHtml(previewImage)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(fullTitle)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
  <meta name="twitter:image" content="${escapeHtml(previewImage)}">
  <link rel="icon" href="${withBase(basePath, '/favicon.ico')}" sizes="48x48">
  <link rel="icon" type="image/png" sizes="48x48" href="${withBase(basePath, '/assets/images/favicon-48x48.png')}">
  <link rel="icon" type="image/png" sizes="32x32" href="${withBase(basePath, '/assets/images/favicon-32x32.png')}">
  <link rel="icon" type="image/png" sizes="64x64" href="${withBase(basePath, '/assets/images/favicon-64x64.png')}">
  <link rel="apple-touch-icon" sizes="180x180" href="${withBase(basePath, '/assets/images/apple-touch-icon.png')}">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; frame-src https://www.youtube-nocookie.com; connect-src 'self'; base-uri 'self'; form-action 'self';">
  <link rel="preload" href="${withBase(basePath, '/assets/fonts/Inter-Variable.woff2')}" as="font" type="font/woff2" crossorigin>
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('jmde_theme_v1');
        var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.dataset.theme = saved || (prefersDark ? 'dark' : 'light');
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="${withBase(basePath, '/assets/css/styles.css?v=20261226-res1')}">
  ${jsonLdScript}
</head>
<body>
  <div id="reading-progress" class="reading-progress" aria-hidden="true"></div>
  <a class="skip-link" href="#main-content">Zum Hauptinhalt springen</a>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand-link" href="${withBase(basePath, '/')}">
        <img class="brand-avatar" src="${withBase(basePath, '/assets/images/favicon-64x64.png')}" alt="${escapeHtml(siteConfig.siteName)}" width="36" height="36">
        <span>${escapeHtml(siteConfig.siteName)}</span>
      </a>

      <nav class="primary-nav" aria-label="Hauptnavigation">
        ${navLinksHtml}
      </nav>

      <div class="header-actions">
        <form class="header-search-form" action="${withBase(basePath, '/search/')}" method="get" role="search">
          <label class="sr-only" for="header-search-input">Website durchsuchen</label>
          <input id="header-search-input" type="search" name="q" placeholder="Suchen..." autocomplete="off" data-live-search-input>
          <button type="submit" aria-label="Suchen">${renderIcon('search', 16)}</button>
          <div class="live-search-dropdown" data-live-search-dropdown role="listbox" hidden></div>
        </form>

        <a class="icon-btn" href="${withBase(basePath, '/search/')}" aria-label="Suchseite">${renderIcon('search', 18)}</a>
        <button id="theme-toggle-btn" type="button" class="icon-btn" aria-label="Erscheinungsbild umschalten">${renderIcon('moon', 18)}</button>
        <button id="mobile-menu-open" type="button" class="icon-btn mobile-menu-btn" aria-label="Menü öffnen" aria-expanded="false" aria-controls="mobile-drawer">${renderIcon('menu', 18)}</button>
      </div>
    </div>
  </header>

  <div id="mobile-drawer-backdrop" class="mobile-drawer-backdrop" aria-hidden="true"></div>
  <aside id="mobile-drawer" class="mobile-drawer" aria-label="Mobiles Menü" aria-hidden="true">
    <div style="display:flex;align-items:center;justify-content:space-between;">
      <strong>${escapeHtml(siteConfig.siteName)}</strong>
      <button id="mobile-menu-close" type="button" class="icon-btn" aria-label="Menü schließen">${renderIcon('close', 18)}</button>
    </div>
    <form class="mobile-search-form" action="${withBase(basePath, '/search/')}" method="get" role="search">
      <label class="sr-only" for="mobile-search-input">Andachten und Videos suchen</label>
      <input id="mobile-search-input" type="search" name="q" placeholder="Andachten und Videos suchen..." autocomplete="off" data-live-search-input>
      <button type="submit" aria-label="Suchen">${renderIcon('search', 16)}</button>
      <div class="live-search-dropdown" data-live-search-dropdown role="listbox" hidden></div>
    </form>
    <nav class="mobile-drawer-nav" aria-label="Mobile Navigation">
      ${navLinksHtml}
    </nav>
  </aside>

  <main id="main-content">
    ${bodyHtml}
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <h3 class="footer-heading">${escapeHtml(siteConfig.siteName)}</h3>
          <p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">
            ${escapeHtml(siteConfig.siteTagline)}
          </p>
          <div class="footer-lang-box" role="navigation" aria-label="Sprache der Website wechseln">
            <p class="footer-lang-label">${renderIcon('globe', 15)} <span>Sprache wechseln</span></p>
            <div class="footer-lang-switcher" dir="ltr">
              <span class="footer-lang-pill is-active" aria-current="true" title="Deutsch" aria-label="Deutsch">DE</span>
              <a class="footer-lang-pill" href="https://joycemeyer-en.github.io/" hreflang="en" title="English" aria-label="English">EN</a>
              <a class="footer-lang-pill" href="https://joycemeyer-fa.github.io/" hreflang="fa" title="فارسی" aria-label="فارسی">FA</a>
            </div>
          </div>
        </div>
        <div>
          <h3 class="footer-heading">Bereiche</h3>
          <ul class="footer-links">
            <li><a href="${withBase(basePath, '/devotionals/')}">${renderIcon('devotional', 15)} <span>Tägliche Andachten</span></a></li>
            <li><a href="${withBase(basePath, '/posts/')}">${renderIcon('post', 15)} <span>Beiträge &amp; Lesepläne</span></a></li>
            <li><a href="${withBase(basePath, '/videos/')}">${renderIcon('video', 15)} <span>YouTube-Videos</span></a></li>
            <li><a href="${withBase(basePath, '/bible/')}">${renderIcon('bible', 15)} <span>Bibelstellen-Index</span></a></li>
            <li><a href="${withBase(basePath, '/resources/')}">${renderIcon('folder', 15)} <span>Ressourcen-Übersicht</span></a></li>
            <li><a href="${withBase(basePath, '/podcasts/')}">${renderIcon('headphones', 15)} <span>Podcasts &amp; Audio</span></a></li>
            <li><a href="${withBase(basePath, '/ebooks/')}">${renderIcon('book-open', 15)} <span>Bücher</span></a></li>
            <li><a href="${withBase(basePath, '/ratgeber/')}">${renderIcon('file-text', 15)} <span>Alltagsratgeber</span></a></li>
            <li><a href="${withBase(basePath, '/zeugnisse/')}">${renderIcon('heart', 15)} <span>Zeugnisse</span></a></li>
            <li><a href="${withBase(basePath, '/reading-plans/')}">${renderIcon('calendar', 15)} <span>Lesepläne</span></a></li>
            <li><a href="${withBase(basePath, '/tv-schedule/')}">${renderIcon('tv', 15)} <span>TV-Sendezeiten</span></a></li>
            <li><a href="${withBase(basePath, '/categories/')}">${renderIcon('categories', 15)} <span>Themen</span></a></li>
          </ul>
        </div>
        <div>
          <h3 class="footer-heading">Rechtliches &amp; Infos</h3>
          <ul class="footer-links">
            <li><a href="${withBase(basePath, '/about-joyce-meyer/')}">${renderIcon('user', 15)} <span>Über Joyce Meyer</span></a></li>
            <li><a href="${withBase(basePath, '/about/')}">${renderIcon('info', 15)} <span>Über diese Website</span></a></li>
            <li><a href="${withBase(basePath, '/copyright/')}">${renderIcon('copyright', 15)} <span>Urheberrecht &amp; Lizenzen</span></a></li>
            <li><a href="${withBase(basePath, '/privacy/')}">${renderIcon('shield', 15)} <span>Datenschutz</span></a></li>
            <li><a href="${withBase(basePath, '/cookies/')}">${renderIcon('cookie', 15)} <span>Cookie-Einstellungen</span></a></li>
            <li><a href="${withBase(basePath, '/api/')}">${renderIcon('code', 15)} <span>Entwickler &amp; API</span></a></li>
            <li><a href="${withBase(basePath, '/mcp/')}">${renderIcon('mcp', 15)} <span>MCP-Integration</span></a></li>
            <li><a href="${withBase(basePath, '/docs/')}">${renderIcon('book-open', 15)} <span>API &amp; MCP Doku</span></a></li>
            <li><a href="${withBase(basePath, '/imprint/')}">${renderIcon('fileText', 15)} <span>Impressum</span></a></li>
            <li><a href="${withBase(basePath, '/contact/')}">${renderIcon('mail', 15)} <span>Kontakt</span></a></li>
          </ul>
        </div>
      </div>

      <div class="footer-copyright-grid" aria-label="Urheberrechtshinweise">
        <div>
          <strong>1. Website-Plattform:</strong> Code und Design dieses Projekts gehören zum unabhängigen Projekt joycemeyer-de.github.io.
        </div>
        <div>
          <strong>2. Inhalte von Joyce Meyer:</strong> Alle Rechte an den Originalandachten und Lehren liegen bei Joyce Meyer Ministries Deutschland (joyce-meyer.de).
        </div>
        <div>
          <strong>3. Bibelübersetzungen:</strong> Rechte liegen bei den jeweiligen Verlagen (Deutsche Bibelgesellschaft / LUT2017, SCM R.Brockhaus / NLB, Genfer Bibelgesellschaft / NGU2011, Biblica / HFA).
        </div>
        <div>
          <strong>4. YouTube-Videos:</strong> Alle Rechte liegen beim offiziellen Kanal @JoyceMeyerDeutsch; Einbettung ausschließlich über den offiziellen Player.
        </div>
      </div>

      <div class="footer-bottom">
        <span>Unabhängiges deutsches Archivprojekt - joycemeyer-de.github.io</span>
        <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
          <button type="button" class="badge" data-open-dev-modal style="cursor:pointer;border:1px solid var(--border-subtle);">${renderIcon('layers', 14)} API &amp; MCP &amp; DOC</button>
          <button type="button" class="btn btn-ghost btn-sm" data-cookie-action="open-settings">${renderIcon('sliders', 15)} Cookie-Einstellungen</button>
        </div>
      </div>
    </div>
  </footer>

  <div id="site-modal-backdrop" class="modal-backdrop" hidden>
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="site-modal-title">
      <div class="modal-header">
        <h2 id="site-modal-title" class="modal-title"></h2>
        <button id="site-modal-close" type="button" class="icon-btn" aria-label="Dialog schließen">${renderIcon('close', 18)}</button>
      </div>
      <div id="site-modal-body" class="modal-body"></div>
      <div id="site-modal-footer" class="modal-footer"></div>
    </div>
  </div>

  <button id="back-to-top-btn" type="button" class="back-to-top" aria-label="Nach oben scrollen">${renderIcon('arrowUp', 20)}</button>

  <section id="cookie-banner" class="cookie-banner" role="region" aria-label="Cookie- und Datenschutzeinstellungen" hidden>
    <div class="cookie-banner-inner">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:0.4rem;">
      <h2 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:0.45rem;">${renderIcon('cookie', 19)} <span>Datenschutz &amp; Cookie-Verwaltung</span></h2>
    </div>
    <p style="margin:0;color:var(--text-secondary);font-size:0.88rem;">
      Diese Website nutzt den lokalen Browserspeicher für deine Design-Einstellungen und die datenschutzfreundliche YouTube-Zwei-Klick-Lösung. Du kannst deine Auswahl jederzeit anpassen.
    </p>
    <div id="cookie-options-panel" class="cookie-options-panel">
      <label class="cookie-option-row is-disabled">
        <span><strong>Notwendig (immer aktiv)</strong><br><small style="color:var(--text-muted);">Speichert deinen Cookie-Einwilligungsstatus.</small></span>
        <input type="checkbox" class="toggle-switch" role="switch" checked disabled>
      </label>
      <label class="cookie-option-row">
        <span><strong>Funktional</strong><br><small style="color:var(--text-muted);">Speichert Hell-/Dunkelmodus und deine bevorzugte Bibelübersetzung.</small></span>
        <input type="checkbox" class="toggle-switch" role="switch" data-consent-toggle="functional">
      </label>
      <label class="cookie-option-row is-disabled">
        <span><strong>Statistik (deaktiviert)</strong><br><small style="color:var(--text-muted);">Derzeit ist kein Tracking-Dienst aktiv.</small></span>
        <input type="checkbox" class="toggle-switch" role="switch" data-consent-toggle="analytics" disabled>
      </label>
      <label class="cookie-option-row">
        <span><strong>Externe Medien (YouTube)</strong><br><small style="color:var(--text-muted);">Lädt den offiziellen YouTube-Player ohne erneute Bestätigung.</small></span>
        <input type="checkbox" class="toggle-switch" role="switch" data-consent-toggle="external_media">
      </label>
    </div>
    <div class="cookie-actions">
      <button type="button" class="btn btn-primary btn-sm" data-cookie-action="accept-all">${renderIcon('check', 15)} Alle akzeptieren</button>
      <button type="button" class="btn btn-secondary btn-sm" data-cookie-action="save-custom">${renderIcon('save', 15)} Auswahl speichern</button>
      <button type="button" class="btn btn-secondary btn-sm" data-cookie-action="reject-optional">${renderIcon('close', 15)} Optionale ablehnen</button>
    </div>
    </div>
  </section>

  ${scriptsHtml}
</body>
</html>`;
}

export function renderContentCard(basePath, item) {
  const url = contentUrl(basePath, item);
  const typeLabel = CONTENT_TYPE_LABELS[item.content_type] || item.content_type;
  const isVideo = item.content_type === 'video' || item.content_type === 'short';
  const primaryCat = item.categories?.[0];

  const videoHeader = isVideo
    ? `
      <a class="video-thumb-placeholder" href="${escapeHtml(url)}" aria-label="Videoseite öffnen: ${escapeHtml(item.title)}">
        <span class="play-circle" aria-hidden="true">${renderIcon('play', 22)}</span>
        <span style="font-size:0.82rem;font-weight:700;opacity:0.95;">Videoseite</span>
        ${item.duration_text ? `<span class="video-duration-pill">${escapeHtml(item.duration_text)}</span>` : ''}
      </a>
    `
    : '';

  const dateStr = formatGermanDate(item.published_at).formatted;

  const modalButton = isVideo
    ? `<button type="button" class="btn btn-secondary btn-sm"
        data-open-video-modal
        data-video-id="${escapeHtml(item.youtube_video_id || '')}"
        data-title="${escapeHtml(item.title)}"
        data-description="${escapeHtml(item.description)}"
        data-date="${escapeHtml(dateStr)}"
        data-category="${escapeHtml(primaryCat?.name_local || '')}"
        data-source-url="${escapeHtml(item.external_url || '')}"
        data-detail-url="${escapeHtml(url)}">${renderIcon('play', 14)} Schnellansicht</button>`
    : `<button type="button" class="btn btn-secondary btn-sm"
        data-open-content-modal
        data-title="${escapeHtml(item.title)}"
        data-body="${escapeHtml(item.body_markdown || item.description)}"
        data-date="${escapeHtml(dateStr)}"
        data-category="${escapeHtml(primaryCat?.name_local || '')}"
        data-source-url="${escapeHtml(item.devotional_url || item.external_url || '')}"
        data-detail-url="${escapeHtml(url)}">${renderIcon('eye', 14)} Schnellansicht</button>`;

  return `
    <article class="card">
      ${videoHeader}
      <div class="card-meta">
        <span class="badge">${escapeHtml(typeLabel)}</span>
        ${renderDateBadge(item.published_at)}
        ${primaryCat ? `<a class="badge badge-neutral" href="${withBase(basePath, `/categories/${primaryCat.slug}/`)}">${escapeHtml(primaryCat.name_local)}</a>` : ''}
      </div>
      <h3 class="card-title"><a href="${escapeHtml(url)}">${escapeHtml(item.title)}</a></h3>
      <p class="card-excerpt">${escapeHtml(item.description)}</p>
      <div class="card-actions">
        <a class="btn btn-primary btn-sm" href="${escapeHtml(url)}">${isVideo ? renderIcon('video', 14) : renderIcon('book-open', 14)} ${isVideo ? 'Video ansehen' : 'Vollständig lesen'}</a>
        ${modalButton}
      </div>
    </article>
  `;
}

export function renderTranslationSelector(translations) {
  return `
    <div class="translation-grid" role="group" aria-label="Deutsche Bibelübersetzung wählen">
      ${translations
        .map(
          (t) => `
          <button type="button" class="translation-card ${t.is_default ? 'is-selected' : ''}" data-translation-code="${escapeHtml(t.code)}" aria-pressed="${t.is_default ? 'true' : 'false'}">
            <div class="translation-header">
              <strong>${escapeHtml(t.name_local)}</strong>
              <span class="translation-code">${escapeHtml(t.code)}</span>
            </div>
            <span style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(t.publisher)}</span>
            <span class="badge badge-neutral" style="align-self:flex-start;margin-top:0.25rem;">
              ${t.status === 'approved' && t.allow_full_text_display ? 'Volltext freigegeben' : 'Bibelstellen &amp; Bible.com'}
            </span>
          </button>
        `
        )
        .join('')}
    </div>
  `;
}

export function renderPagination(basePath, sectionRoot, currentPage, totalPages) {
  if (totalPages <= 1) return '';
  const links = [];
  const pageHref = (p) => (p === 1 ? withBase(basePath, sectionRoot) : withBase(basePath, `${sectionRoot}page/${p}/`));

  if (currentPage > 1) {
    links.push(`<a class="page-link" href="${pageHref(currentPage - 1)}">${renderIcon('chevronLeft', 15)} Zurück</a>`);
  }

  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  for (let p = start; p <= end; p += 1) {
    links.push(
      `<a class="page-link" href="${pageHref(p)}" ${p === currentPage ? 'aria-current="page"' : ''}>${p}</a>`
    );
  }

  if (currentPage < totalPages) {
    links.push(`<a class="page-link" href="${pageHref(currentPage + 1)}">Weiter ${renderIcon('chevronRight', 15)}</a>`);
  }

  return `<nav class="pagination" aria-label="Seitennavigation">${links.join('')}</nav>`;
}

export function renderShareBar({ title, shortUrl }) {
  if (!shortUrl) return '';
  const encUrl = encodeURIComponent(shortUrl);
  const encTitle = encodeURIComponent(title || '');
  const encWa = encodeURIComponent(`${title || ''} ${shortUrl}`.trim());
  const encMailBody = encodeURIComponent(`${title || ''}\n\n${shortUrl}`.trim());

  return `
    <div class="share-cards-grid">
      <section class="share-bar" aria-label="ShortLink">
        <div class="share-bar-header">
          <span class="share-bar-label">${renderIcon('copy', 16)} <span>ShortLink</span></span>
        </div>
        <div class="share-shortlink-box">
          <code class="share-short-url" dir="ltr">${escapeHtml(shortUrl)}</code>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-shortlink="${escapeHtml(shortUrl)}">${renderIcon('copy', 14)} Link kopieren</button>
        </div>
      </section>
      <section class="share-bar" aria-label="In sozialen Medien teilen">
        <div class="share-bar-header">
          <span class="share-bar-label">${renderIcon('share', 16)} <span>Teilen</span></span>
          <button type="button" class="btn btn-primary btn-sm" data-native-share data-share-title="${escapeHtml(title || '')}" data-share-url="${escapeHtml(shortUrl)}" hidden>${renderIcon('share', 14)} Teilen</button>
        </div>
        <div class="share-buttons">
          <a class="share-btn share-facebook" href="https://www.facebook.com/sharer/sharer.php?u=${encUrl}" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook">${renderIcon('facebook', 18)}</a>
          <a class="share-btn share-linkedin" href="https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">${renderIcon('linkedin', 18)}</a>
          <a class="share-btn share-x" href="https://twitter.com/intent/tweet?url=${encUrl}&amp;text=${encTitle}" target="_blank" rel="noopener noreferrer" aria-label="X" title="X">${renderIcon('x', 18)}</a>
          <a class="share-btn share-whatsapp" href="https://wa.me/?text=${encWa}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="WhatsApp">${renderIcon('whatsapp', 18)}</a>
          <a class="share-btn share-telegram" href="https://t.me/share/url?url=${encUrl}&amp;text=${encTitle}" target="_blank" rel="noopener noreferrer" aria-label="Telegram" title="Telegram">${renderIcon('telegram', 18)}</a>
          <a class="share-btn share-email" href="mailto:?subject=${encTitle}&amp;body=${encMailBody}" aria-label="E-Mail" title="E-Mail">${renderIcon('mail', 18)}</a>
          <button type="button" class="share-btn share-qr" style="cursor:pointer;" data-qr-shortlink="${escapeHtml(shortUrl)}" data-qr-title="${escapeHtml(title || '')}" aria-label="QR-Code" title="QR-Code">${renderIcon('qrcode', 18)}</button>
        </div>
      </section>
    </div>
  `;
}
