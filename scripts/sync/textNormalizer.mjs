/**
 * German text normalization, search token expansion, and German date formatting.
 */

const GERMAN_WEEKDAYS = [
  'Sonntag',
  'Montag',
  'Dienstag',
  'Mittwoch',
  'Donnerstag',
  'Freitag',
  'Samstag',
];

const GERMAN_MONTHS = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
];

/**
 * Normalizes German text for tolerant matching (lowercased, punctuation collapsed).
 * @param {string} input
 * @returns {string}
 */
export function normalizeGerman(input) {
  if (!input) return '';
  return String(input)
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Builds an ASCII-folded + original searchable string so queries like
 * "fur" or "fuer" match "für", and "grosse" matches "größe".
 * @param {string} input
 * @returns {string}
 */
export function buildSearchableGerman(input) {
  const norm = normalizeGerman(input);
  if (!norm) return '';
  const folded = norm
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss');
  const simple = norm
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss');
  const parts = new Set([norm, folded, simple]);
  return Array.from(parts).join(' ');
}

/**
 * Formats an ISO date (YYYY-MM-DD) into a readable German date string.
 * @param {string} isoDate
 * @returns {{ formatted: string, shortDate: string, iso: string }}
 */
export function formatGermanDate(isoDate) {
  const raw = String(isoDate || '').slice(0, 10);
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return { formatted: raw || 'Unbekanntes Datum', shortDate: raw, iso: raw };
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const weekday = GERMAN_WEEKDAYS[dt.getUTCDay()];
  const monthName = GERMAN_MONTHS[month - 1] || String(month);
  const shortDate = `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`;
  return {
    formatted: `${weekday}, ${day}. ${monthName} ${year}`,
    shortDate,
    iso: raw,
  };
}

const GERMAN_SAFE_FIXES = [
  [/\bdaß\b/g, 'dass'],
  [/\bDaß\b/g, 'Dass'],
  [/\bmuß\b/g, 'muss'],
  [/\bMuß\b/g, 'Muss'],
  [/\bläßt\b/g, 'lässt'],
  [/\bLäßt\b/g, 'Lässt'],
  [/\bwußte\b/g, 'wusste'],
  [/\bWußte\b/g, 'Wusste'],
  [/\bbewußt\b/g, 'bewusst'],
  [/\bBewußt\b/g, 'Bewusst'],
  [/\bSchluß\b/g, 'Schluss'],
  [/\bschluß\b/g, 'schluss'],
];

/**
 * Automatically normalizes German display text (Unicode NFC, invisible characters,
 * stray spaces before punctuation, and unambiguous legacy "ß" spellings).
 * Preserves proper names, technical identifiers, and line breaks.
 * @param {string} input
 * @returns {string}
 */
export function autoCorrectGermanText(input) {
  if (!input) return '';
  let out = String(input)
    .normalize('NFC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([,.;:!?])/g, '$1');
  for (const [pattern, replacement] of GERMAN_SAFE_FIXES) {
    out = out.replace(pattern, replacement);
  }
  return out.trim();
}
