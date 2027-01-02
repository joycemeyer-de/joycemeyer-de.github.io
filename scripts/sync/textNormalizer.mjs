/**
 * German text normalization, search token expansion, and German date formatting.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTOCORRECT_WORDS_PATH = path.resolve(__dirname, '../../config/autocorrect-words.json');

function readJsonDict(filePath) {
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function loadAutocorrectWords(filePath = AUTOCORRECT_WORDS_PATH) {
  const remoteCandidates = [
    process.env.ENRICHMENT_SOURCE_DIR
      ? path.join(process.env.ENRICHMENT_SOURCE_DIR, 'data', 'de_autocorrect_words.json')
      : null,
    new URL('../../.enrichment-source/data/de_autocorrect_words.json', import.meta.url),
    new URL('../../../JoyceMeyerAPI/data/de_autocorrect_words.json', import.meta.url),
  ].filter(Boolean);
  let remote = {};
  for (const candidate of remoteCandidates) {
    const loaded = readJsonDict(candidate);
    if (Object.keys(loaded).length > 0) {
      remote = loaded;
      break;
    }
  }
  const local = fs.existsSync(filePath) ? readJsonDict(filePath) : {};
  return { ...remote, ...local };
}

const GERMAN_WORD_DICT = loadAutocorrectWords();

/**
 * Applies whole-word dictionary replacements from config/autocorrect-words.json.
 * @param {string} text
 * @param {Record<string, string>} [dict]
 * @returns {string}
 */
export function applyGermanWordDictionary(text, dict = GERMAN_WORD_DICT) {
  let out = String(text || '');
  const entries = Object.entries(dict || {}).filter(([k, v]) => k && typeof v === 'string');
  if (entries.length === 0) return out;
  entries.sort(([a], [b]) => b.length - a.length);
  const pattern = entries.map(([k]) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${pattern})(?![\\p{L}\\p{N}])`, 'gu');
  return out.replace(re, (m) => (Object.hasOwn(dict, m) ? dict[m] : m));
}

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
  const shortDate = `${weekday}, ${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`;
  return {
    formatted: `${weekday}, ${day}. ${monthName} ${year}`,
    shortDate,
    iso: raw,
  };
}

const GERMAN_SAFE_FIXES = [
  [/(?<![\p{L}\p{N}])daß(?![\p{L}\p{N}])/gu, 'dass'],
  [/(?<![\p{L}\p{N}])Daß(?![\p{L}\p{N}])/gu, 'Dass'],
  [/(?<![\p{L}\p{N}])muß(?![\p{L}\p{N}])/gu, 'muss'],
  [/(?<![\p{L}\p{N}])Muß(?![\p{L}\p{N}])/gu, 'Muss'],
  [/(?<![\p{L}\p{N}])läßt(?![\p{L}\p{N}])/gu, 'lässt'],
  [/(?<![\p{L}\p{N}])Läßt(?![\p{L}\p{N}])/gu, 'Lässt'],
  [/(?<![\p{L}\p{N}])wußte(?![\p{L}\p{N}])/gu, 'wusste'],
  [/(?<![\p{L}\p{N}])Wußte(?![\p{L}\p{N}])/gu, 'Wusste'],
  [/(?<![\p{L}\p{N}])bewußt(?![\p{L}\p{N}])/gu, 'bewusst'],
  [/(?<![\p{L}\p{N}])Bewußt(?![\p{L}\p{N}])/gu, 'Bewusst'],
  [/(?<![\p{L}\p{N}])Schluß(?![\p{L}\p{N}])/gu, 'Schluss'],
  [/(?<![\p{L}\p{N}])schluß(?![\p{L}\p{N}])/gu, 'schluss'],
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
    .replace(/\u00A0|&nbsp;/gi, ' ')
    .replace(/&hellip;/gi, '…')
    .replace(/&mdash;/gi, ' - ')
    .replace(/&ndash;/gi, ' – ')
    .replace(/„{2,}/g, '„')
    .replace(/“{2,}/g, '“')
    .replace(/[ \t]*—[ \t]*/g, ' - ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([,.;:!?])/g, '$1')
    .replace(/\([ \t]+/g, '(')
    .replace(/[ \t]+\)/g, ')')
    .replace(/«[ \t]+/g, '«')
    .replace(/[ \t]+»/g, '»')
    .replace(/\b([1-3])\.v(Mose|Könige|Chronik|Korinther|Thessalonicher|Timotheus|Petrus|Johannes)\b/g, '$1. $2')
    .replace(/!([^\s\d\n"»\).,!?:;—–-])/gu, '! $1')
    .replace(/([a-zäöüß]{2,})\.([A-ZÄÖÜ][a-zäöüß]{2,})/gu, '$1. $2');
  for (const [pattern, replacement] of GERMAN_SAFE_FIXES) {
    out = out.replace(pattern, replacement);
  }
  out = applyGermanWordDictionary(out);
  return out.trim();
}
