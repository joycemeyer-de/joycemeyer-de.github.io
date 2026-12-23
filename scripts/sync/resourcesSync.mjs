import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const CACHE_PATH = path.join(ROOT_DIR, 'data', 'de_resources.json');

export const RESOURCE_SOURCES = {
  readingPlans: 'https://www.joyce-meyer.de/wp-json/wp/v2/joyce_leseplan?per_page=20',
  officialSite: 'https://www.joyce-meyer.de/',
  devotionals: 'https://www.joyce-meyer.de/fuer-dich/taegliche-andacht-von-joyce-meyer/',
  podcasts: 'https://www.joyce-meyer.de/fuer-dich/audio-podcasts/',
  ebooks: 'https://www.joyce-meyer.de/ratgeber/',
  youtube: 'https://www.youtube.com/@JoyceMeyerDeutsch',
};

function cleanText(raw) {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#0?38;|&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchText(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'joycemeyer-de.github.io-sync/1.0',
        Accept: 'application/json,text/html',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

export function loadCachedResources(cachePath = CACHE_PATH) {
  if (fs.existsSync(cachePath)) {
    try {
      return JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    } catch {
      // Fall through to baseline
    }
  }
  return {
    syncedAt: null,
    readingPlans: [],
    podcasts: [
      {
        title: 'Joyce Meyer Podcast – Das Leben genießen',
        url: 'https://www.joyce-meyer.de/fuer-dich/audio-podcasts/',
        subtitle: 'Offizielle deutsche Audio-Impulse und Predigten auf joyce-meyer.de',
      },
    ],
    ebooks: [
      {
        title: 'Kostenlose Ratgeber & E-Books (Joyce Meyer Deutschland)',
        url: 'https://www.joyce-meyer.de/ratgeber/',
        subtitle: 'Offizielle geistliche Ratgeber und Studienhilfen auf joyce-meyer.de',
      },
    ],
    tvSchedule: {
      url: 'https://www.joyce-meyer.de/sendungen/',
      intro: 'Deutschsprachige TV-Sendungen von Joyce Meyer („Das Leben genießen“):',
      channels: [
        {
          name: 'Bibel TV',
          schedule: 'Täglich & wöchentlich im deutschsprachigen TV',
          details: 'Empfang über Kabel, Satellit (Astra) und Livestream auf bibeltv.de',
        },
        {
          name: 'YouTube – Joyce Meyer Deutschland',
          schedule: 'Regelmäßige neue Predigten & Tägliche Andachten',
          details: 'Kostenlos abrufbar auf @JoyceMeyerDeutsch',
        },
      ],
    },
  };
}

export async function syncDeResources(cachePath = CACHE_PATH) {
  const previous = loadCachedResources(cachePath);
  const next = {
    ...previous,
    syncedAt: new Date().toISOString(),
  };
  const status = { readingPlans: 'cached' };

  try {
    const raw = await fetchText(RESOURCE_SOURCES.readingPlans);
    const start = raw.indexOf('[');
    const items = start !== -1 ? JSON.parse(raw.slice(start)) : [];
    if (Array.isArray(items) && items.length > 0) {
      next.readingPlans = items.map((item) => ({
        title: cleanText(item.title?.rendered || ''),
        url: item.link || RESOURCE_SOURCES.officialSite,
        subtitle: cleanText(item.excerpt?.rendered || '') || 'Offizieller Leseplan auf joyce-meyer.de',
      }));
      status.readingPlans = `live (${next.readingPlans.length})`;
    }
  } catch {
    // Keep cached readingPlans
  }

  for (const [key, pageUrl, urlFilter, fallbackSub] of [
    [
      'podcasts',
      RESOURCE_SOURCES.podcasts,
      /\/(?:audio-podcasts?|podcast-zum-kaffee)\b/i,
      'Offizieller deutscher Podcast auf joyce-meyer.de',
    ],
    [
      'ebooks',
      RESOURCE_SOURCES.ebooks,
      /\/(?:alltagsratgeber|ratgeber)\/[^/]+/i,
      'Kostenloser Alltagsratgeber & Studienhilfe auf joyce-meyer.de',
    ],
  ]) {
    try {
      const html = await fetchText(pageUrl);
      const seen = new Set();
      const extracted = [];
      for (const m of html.matchAll(/<a[^>]+href="(https:\/\/www\.joyce-meyer\.de\/[^"#?]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
        const url = m[1];
        const title = cleanText(m[2]);
        if (
          !urlFilter.test(url) ||
          !title ||
          title.length < 10 ||
          title.length > 90 ||
          /^(Startseite|Datenschutz|Impressum|Spenden|Kontakt|Mehr erfahren|Jetzt|Alltagsratgeber$)/i.test(title) ||
          seen.has(url)
        ) {
          continue;
        }
        seen.add(url);
        extracted.push({ title, url, subtitle: fallbackSub });
        if (extracted.length >= 16) break;
      }
      if (key === 'podcasts') {
        if (!seen.has('https://www.joyce-meyer.de/fuer-dich/audio-podcasts/')) {
          extracted.unshift({
            title: 'Audio-Podcasts – Das Leben genießen',
            url: 'https://www.joyce-meyer.de/fuer-dich/audio-podcasts/',
            subtitle: fallbackSub,
          });
        }
        if (!seen.has('https://www.joyce-meyer.de/zeugnisse/podcast-zum-kaffee/')) {
          extracted.push({
            title: 'Podcast zum Kaffee – Echte Geschichten',
            url: 'https://www.joyce-meyer.de/zeugnisse/podcast-zum-kaffee/',
            subtitle: fallbackSub,
          });
        }
      }
      if (extracted.length > 0) {
        next[key] = extracted;
        status[key] = `live (${extracted.length})`;
      }
    } catch {
      // Keep cached
    }
  }

  // Also fetch official German books from joyce-meyer.de -> shop.joyce-meyer.de/products/...
  try {
    const homeHtml = await fetchText(RESOURCE_SOURCES.officialSite);
    const seenBooks = new Set((next.ebooks || []).map((e) => e.url));
    const shopBooks = [];
    for (const m of homeHtml.matchAll(/href="(https:\/\/shop\.joyce-meyer\.de\/products\/[^"?#]+)[^"]*"/gi)) {
      const cleanUrl = m[1];
      if (seenBooks.has(cleanUrl)) continue;
      seenBooks.add(cleanUrl);
      const slug = cleanUrl.split('/').filter(Boolean).pop() || '';
      const title = slug
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .replace(/Ue/g, 'Ü')
        .replace(/Ae/g, 'Ä')
        .replace(/Oe/g, 'Ö')
        .replace(/ue/g, 'ü')
        .replace(/ae/g, 'ä')
        .replace(/oe/g, 'ö')
        .replace(/geniessen/gi, 'genießen')
        .replace(/groesser/gi, 'größer')
        .replace(/Größer/g, 'Größer')
        .trim();
      if (title) {
        shopBooks.push({
          title,
          url: cleanUrl,
          subtitle: 'Offizielles Buch / E-Book im Joyce Meyer Shop (shop.joyce-meyer.de)',
        });
      }
      if (shopBooks.length >= 10) break;
    }
    if (shopBooks.length > 0) {
      next.ebooks = [...shopBooks, ...(next.ebooks || [])].slice(0, 18);
      status.ebooks = `live (${next.ebooks.length})`;
    }
  } catch {
    // Keep existing ebooks
  }

  fs.mkdirSync(path.dirname(cachePath), { recursive: true });
  fs.writeFileSync(cachePath, JSON.stringify(next, null, 2), 'utf8');
  return { data: next, status };
}
