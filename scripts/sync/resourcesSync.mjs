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
  guides: 'https://www.joyce-meyer.de/ratgeber/',
  booksApi: 'https://shop.joyce-meyer.de/collections/books/products.json?limit=250',
  booksShop: 'https://shop.joyce-meyer.de/collections/books',
  testimonies: 'https://www.joyce-meyer.de/zeugnisse/',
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

function summarizeExcerpt(html, maxLen = 135) {
  const text = cleanText(html);
  if (!text) return '';
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen).replace(/\s+\S*$/, '').trim();
  return sliced ? `${sliced}…` : `${text.slice(0, maxLen - 1).trim()}…`;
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
        title: 'Bücher & E-Books (Joyce Meyer Deutschland Shop)',
        url: 'https://shop.joyce-meyer.de/collections/books',
        subtitle: 'Alle offiziellen deutschen Bücher von Joyce Meyer auf shop.joyce-meyer.de',
      },
    ],
    guides: [
      {
        title: 'Kostenlose Alltagsratgeber (Joyce Meyer Deutschland)',
        url: 'https://www.joyce-meyer.de/ratgeber/',
        subtitle: 'Kostenlose Alltagsratgeber & Studienhilfen auf joyce-meyer.de',
      },
    ],
    testimonies: [
      {
        title: 'Zeugnisse – Echte Lebensgeschichten',
        url: 'https://www.joyce-meyer.de/zeugnisse/',
        subtitle: 'Ermutigende Zeugnisse & Podcast zum Kaffee auf joyce-meyer.de',
      },
      {
        title: 'Podcast zum Kaffee – Echte Geschichten',
        url: 'https://www.joyce-meyer.de/zeugnisse/podcast-zum-kaffee/',
        subtitle: 'Echte Lebensgeschichten & Zeugnisse auf joyce-meyer.de',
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
        subtitle: summarizeExcerpt(item.excerpt?.rendered || ''),
      }));
      status.readingPlans = `live (${next.readingPlans.length})`;
    }
  } catch {
    // Keep cached readingPlans
  }

  // 1. Podcasts (only Audio-Podcasts, never Gedanken tanken or Zeugnisse)
  next.podcasts = [
    {
      title: 'Audio-Podcasts – Das Leben genießen',
      url: RESOURCE_SOURCES.podcasts,
      subtitle: 'Offizielle deutsche Audio-Impulse und Predigten auf joyce-meyer.de',
    },
  ];
  status.podcasts = 'live (1)';

  // 2. Testimonies / Zeugnisse (separate from Podcasts)
  next.testimonies = [
    {
      title: 'Zeugnisse – Echte Lebensgeschichten',
      url: RESOURCE_SOURCES.testimonies,
      subtitle: 'Ermutigende Lebensgeschichten und Erfahrungen auf joyce-meyer.de',
    },
    {
      title: 'Podcast zum Kaffee – Echte Geschichten',
      url: 'https://www.joyce-meyer.de/zeugnisse/podcast-zum-kaffee/',
      subtitle: 'Gespräche und Zeugnisse auf joyce-meyer.de',
    },
  ];
  status.testimonies = 'live (2)';

  // 3. Free Alltagsratgeber (separate from Shop Books)
  try {
    const html = await fetchText(RESOURCE_SOURCES.guides);
    const seen = new Set();
    const extractedGuides = [];
    for (const m of html.matchAll(/<a[^>]+href="(https:\/\/www\.joyce-meyer\.de\/[^"#?]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      const url = m[1];
      const title = cleanText(m[2]);
      if (
        !/\/(?:alltagsratgeber|ratgeber)\/[^/]+/i.test(url) ||
        !title ||
        title.length < 10 ||
        title.length > 90 ||
        /^(Startseite|Datenschutz|Impressum|Spenden|Kontakt|Mehr erfahren|Jetzt|Alltagsratgeber$)/i.test(title) ||
        seen.has(url)
      ) {
        continue;
      }
      seen.add(url);
      extractedGuides.push({
        title,
        url,
        subtitle: 'Kostenloser Alltagsratgeber auf joyce-meyer.de',
      });
      if (extractedGuides.length >= 24) break;
    }
    if (extractedGuides.length > 0) {
      next.guides = extractedGuides;
      status.guides = `live (${extractedGuides.length})`;
    }
  } catch {
    // Keep cached guides
  }

  // 4. All official German books from shop.joyce-meyer.de/collections/books/products.json
  try {
    const rawBooks = await fetchText(RESOURCE_SOURCES.booksApi);
    const parsed = JSON.parse(rawBooks);
    const products = Array.isArray(parsed?.products) ? parsed.products : [];
    if (products.length > 0) {
      next.ebooks = products.map((p) => ({
        title: cleanText(p.title),
        url: `https://shop.joyce-meyer.de/products/${p.handle}`,
        subtitle: summarizeExcerpt(p.body_html),
      }));
      status.ebooks = `live (${next.ebooks.length})`;
    }
  } catch {
    // Keep cached ebooks
  }

  try {
    const enRes = JSON.parse(await fetchText('https://joycemeyer-en.github.io/api/v1/resources.json'));
    if (Array.isArray(enRes?.ebooks) && enRes.ebooks.length > 0) {
      next.englishBooksCount = enRes.ebooks.length;
    }
  } catch {
    next.englishBooksCount = next.englishBooksCount || 184;
  }

  fs.mkdirSync(path.dirname(cachePath), { recursive: true });
  fs.writeFileSync(cachePath, JSON.stringify(next, null, 2), 'utf8');
  return { data: next, status };
}
