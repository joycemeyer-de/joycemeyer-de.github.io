import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BOOKS_PATH = path.resolve(__dirname, '../../config/bible-books.json');
const BIBLE_BOOKS = JSON.parse(fs.readFileSync(BOOKS_PATH, 'utf8'));

const ALIAS_ENTRIES = BIBLE_BOOKS.flatMap((book) =>
  book.aliases.map((alias) => ({
    alias,
    book,
  }))
).sort((a, b) => b.alias.length - a.alias.length);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const BOOK_PATTERN = ALIAS_ENTRIES.map((e) => escapeRegex(e.alias)).join('|');
// Matches German ("Johannes 3,16", "Psalm 68,6-7", "Johannes 17,11.14-16"), colon ("Philipper 4:6-7"), and chapter-only ("1. Korinther 12") citations
const REFERENCE_REGEX = new RegExp(
  `\\b(${BOOK_PATTERN})\\.?\\s+(\\d{1,3})(?:\\s*[,:]\\s*(\\d{1,3}(?:\\s*[-–—]\\s*\\d{1,3})?(?:\\s*\\.\\s*\\d{1,3}(?:\\s*[-–—]\\s*\\d{1,3})?)*))?(?![\\d:/])(?!,\\d)`,
  'gi'
);

const ALIAS_MAP = new Map(ALIAS_ENTRIES.map((e) => [e.alias.toLowerCase(), e.book]));

const COMMON_NON_BOOK_WORDS = new Set([
  'first', 'second', 'third', 'song', 'kings', 'acts', 'book', 'gospel',
]);

/**
 * Returns lowercase Bible book tokens (>= 4 chars) from `bible-books.json`
 * for automatic protection in LanguageTool spellchecking.
 * @returns {Set<string>}
 */
export function getBibleIgnoreWords() {
  const words = new Set();
  for (const book of BIBLE_BOOKS) {
    const candidates = [book.name_local, book.name_en, ...(Array.isArray(book.aliases) ? book.aliases : [])];
    for (const raw of candidates) {
      for (const part of String(raw || '').split(/[\s\u200C]+/)) {
        const token = part.replace(/^\d+\.?/, '').trim().toLowerCase();
        if (token.length >= 4 && !COMMON_NON_BOOK_WORDS.has(token)) {
          words.add(token);
        }
      }
    }
  }
  return words;
}

/**
 * Builds a German Bible.com deep link for a given USFM reference and YouVersion version ID.
 * @param {string} versionId
 * @param {string} usfm
 * @param {number} chapter
 * @param {number | null} verseStart
 * @param {number | null} verseEnd
 * @returns {string}
 */
export function buildBibleComUrl(versionId, usfm, chapter, verseStart = null, verseEnd = null) {
  let passage = `${usfm}.${chapter}`;
  if (verseStart) {
    passage += `.${verseStart}`;
    if (verseEnd && verseEnd > verseStart) {
      passage += `-${verseEnd}`;
    }
  }
  return `https://www.bible.com/de/bible/${versionId}/${passage}`;
}

/**
 * Extracts deduplicated German Bible references from free text.
 * @param {string} text
 * @returns {Array<{
 *   refKey: string,
 *   bookCode: string,
 *   bookNameLocal: string,
 *   chapter: number,
 *   verseStart: number,
 *   verseEnd: number | null,
 *   displayLocal: string,
 *   bibleComPath: string
 * }>}
 */
export function extractBibleReferences(text) {
  if (!text) return [];
  const input = String(text).replace(/[\u00a0\u2000-\u200b\u202f\u205f]/g, ' ');
  const results = new Map();
  let match;
  REFERENCE_REGEX.lastIndex = 0;

  while ((match = REFERENCE_REGEX.exec(input)) !== null) {
    const [, matchedAlias, rawChapter, rawVerseList] = match;
    const book = ALIAS_MAP.get(matchedAlias.toLowerCase());
    if (!book) continue;

    const chapter = Number(rawChapter);
    if (chapter < 1 || chapter > book.chapters) {
      continue;
    }

    const segments = rawVerseList
      ? rawVerseList.split(/\s*\.\s*/).filter(Boolean)
      : [null];

    for (const seg of segments) {
      let verseStart = null;
      let verseEnd = null;
      if (seg !== null) {
        const rangeMatch = seg.match(/^(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?$/);
        if (!rangeMatch) continue;
        verseStart = Number(rangeMatch[1]);
        verseEnd = rangeMatch[2] ? Number(rangeMatch[2]) : null;
        if (verseStart < 1 || verseStart > 176) continue;
        if (verseEnd !== null && (verseEnd <= verseStart || verseEnd > 176)) {
          verseEnd = null;
        }
      }

      const passagePath =
        verseStart === null
          ? `${book.usfm}.${chapter}`
          : verseEnd
            ? `${book.usfm}.${chapter}.${verseStart}-${verseEnd}`
            : `${book.usfm}.${chapter}.${verseStart}`;
      const refKey = passagePath;

      if (!results.has(refKey)) {
        const citationName = book.usfm === 'PSA' ? 'Psalm' : book.nameLocal;
        const displayLocal =
          verseStart === null
            ? `${citationName} ${chapter}`
            : `${citationName} ${chapter},${verseEnd ? `${verseStart}-${verseEnd}` : verseStart}`;
        results.set(refKey, {
          refKey,
          bookCode: book.usfm,
          bookNameLocal: book.nameLocal,
          chapter,
          verseStart,
          verseEnd,
          displayLocal,
          bibleComPath: passagePath,
        });
      }
    }
  }

  return Array.from(results.values());
}
