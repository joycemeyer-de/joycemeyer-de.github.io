import { z } from 'zod';
import { fetchSiteJson, SITE_URL } from './dataClient.mjs';

function okJson(data) {
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

function errText(message) {
  return {
    isError: true,
    content: [{ type: 'text', text: message }],
  };
}

export function registerJoyceMeyerTools(server) {
  server.tool(
    'search_content',
    'Durchsucht deutschsprachige Andachten, Beiträge und Videos von Joyce Meyer (joycemeyer-de.github.io).',
    {
      query: z.string().min(1).max(200).describe('Suchbegriffe'),
      type: z.enum(['all', 'devotional', 'post', 'video', 'short']).optional().default('all'),
      limit: z.number().int().min(1).max(30).optional().default(10),
    },
    async ({ query, type, limit }) => {
      try {
        const index = await fetchSiteJson('search-index.json');
        const items = Array.isArray(index?.items) ? index.items : Array.isArray(index) ? index : [];
        const q = query.trim().toLowerCase();
        const matches = items
          .filter((item) => {
            if (type !== 'all' && item.type !== type && item.contentType !== type) return false;
            const haystack = [item.title, item.description, item.searchText, item.playlistTitle]
              .filter(Boolean)
              .join(' ')
              .toLowerCase();
            return haystack.includes(q);
          })
          .slice(0, limit)
          .map((item) => ({
            title: item.title,
            type: item.type || item.contentType,
            date: item.publishedAt || item.date,
            url: `${SITE_URL}${item.url || item.path || ''}`,
            description: item.description,
          }));
        return okJson({ lang: 'de', query, count: matches.length, results: matches });
      } catch (err) {
        return errText(`search_content failed: ${err.message}`);
      }
    }
  );

  server.tool(
    'get_daily_verse_and_inspiration',
    'Liefert den deutschen Bibelvers des Tages (Bible.com) & Impuls des Tages.',
    {
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe('Optionales Datum YYYY-MM-DD'),
    },
    async ({ date }) => {
      try {
        const daily = await fetchSiteJson('daily.json');
        const targetDate = date || new Date().toISOString().slice(0, 10);
        if (Array.isArray(daily?.dailyBibleVerses)) {
          const verse = daily.dailyBibleVerses.find((v) => v.date === targetDate) || daily.dailyBibleVerses[0];
          const highlight = (daily.dailyHighlights || []).find((h) => h.date === targetDate) || daily.dailyHighlights?.[0];
          return okJson({ lang: 'de', date: targetDate, verse, highlight });
        }
        const verse = daily?.verses?.[targetDate] || daily?.verses?._fallback || null;
        const highlight = daily?.highlights?.[targetDate] || daily?.highlights?._fallback || null;
        return okJson({ lang: 'de', date: targetDate, verse, highlight });
      } catch (err) {
        return errText(`get_daily_verse_and_inspiration failed: ${err.message}`);
      }
    }
  );

  server.tool(
    'get_latest_items',
    'Listet aktuelle deutsche Andachten, Beiträge oder Videos auf.',
    {
      kind: z.enum(['devotionals', 'posts', 'videos']),
      limit: z.number().int().min(1).max(30).optional().default(10),
    },
    async ({ kind, limit }) => {
      try {
        const data = await fetchSiteJson(`${kind}.json`);
        const raw = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
        const items = raw.slice(0, limit).map((item) => ({
          title: item.title,
          date: item.publishedAt || item.date,
          url: item.url?.startsWith('http') ? item.url : `${SITE_URL}${item.path || item.url || ''}`,
          description: item.description,
        }));
        return okJson({ lang: 'de', kind, count: items.length, items });
      } catch (err) {
        return errText(`get_latest_items failed: ${err.message}`);
      }
    }
  );

  server.tool(
    'get_resources',
    'Listet deutsche Ressourcen (Bücher, Podcasts, Lesepläne, Ratgeber & Sendezeiten) auf.',
    {
      category: z.string().optional().describe('Optionale Kategorie, z. B. ebooks, podcasts, readingPlans'),
    },
    async ({ category }) => {
      try {
        const data = await fetchSiteJson('resources.json');
        if (category) {
          const val = data?.[category];
          if (!val) return errText(`Resource category "${category}" not found for de.`);
          return okJson({ lang: 'de', category, count: Array.isArray(val) ? val.length : undefined, items: val });
        }
        const summary = Object.fromEntries(
          Object.entries(data || {}).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v === 'object' ? 'object' : v])
        );
        return okJson({ lang: 'de', summary });
      } catch (err) {
        return errText(`get_resources failed: ${err.message}`);
      }
    }
  );

  server.tool(
    'lookup_shortlink',
    'Löst einen /s/<code>/ ShortLink auf joycemeyer-de.github.io auf.',
    {
      code: z.string().min(3).max(16).describe('Base62-ShortLink-Code'),
    },
    async ({ code }) => {
      try {
        const data = await fetchSiteJson('shortlinks.json');
        const list = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
        const cleanCode = code.replace(/^\/?s\//i, '').replace(/\/+$/, '');
        const found = list.find((s) => s.code === cleanCode);
        if (!found) return errText(`ShortLink code "${cleanCode}" not found for de.`);
        return okJson({ lang: 'de', ...found, shortUrl: `${SITE_URL}/s/${found.code}/` });
      } catch (err) {
        return errText(`lookup_shortlink failed: ${err.message}`);
      }
    }
  );

  server.tool(
    'list_bible_books',
    'Listet alle 66 Bibelbücher mit Bible.com-Links für joycemeyer-de.github.io auf.',
    {},
    async () => {
      try {
        const data = await fetchSiteJson('bible/books.json');
        const books = Array.isArray(data?.books) ? data.books : Array.isArray(data) ? data : [];
        return okJson({ lang: 'de', count: books.length, books });
      } catch (err) {
        return errText(`list_bible_books failed: ${err.message}`);
      }
    }
  );
}
