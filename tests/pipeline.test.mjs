import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openDatabase, runMigrations } from '../db/database.mjs';
import {
  autoCorrectGermanText,
  normalizeGerman,
  buildSearchableGerman,
  formatGermanDate,
} from '../scripts/sync/textNormalizer.mjs';
import { extractBibleReferences, buildBibleComUrl } from '../scripts/sync/bibleParser.mjs';
import { categorizeContent } from '../scripts/sync/categorizer.mjs';
import {
  syncFromDeArchive,
  sanitizeTextToHtml,
} from '../scripts/sync/sourceAdapter.mjs';
import {
  updateDailyHighlights,
  updateDailyBibleVerses,
  isAcceptableVotdDate,
  extractPrimaryVotdUsfmFromHtml,
} from '../scripts/sync/dailySelector.mjs';
import { buildStaticSite } from '../scripts/build/buildSite.mjs';
import { isSafeInternalPath, generateShortCode } from '../scripts/build/shortLinks.mjs';

test('textNormalizer normalizes German umlauts, eszett, and formats German dates', () => {
  assert.equal(normalizeGerman('  Für Groß & Klein  '), 'für groß & klein');
  const searchable = buildSearchableGerman('Für Größe');
  assert.ok(searchable.includes('fuer groesse'));
  assert.ok(searchable.includes('fur grosse'));
  const dt = formatGermanDate('2026-12-20');
  assert.equal(dt.shortDate, 'Sonntag, 20.12.2026');
  assert.ok(dt.formatted.includes('Dezember 2026'));
});

test('bibleParser extracts German Bible references safely', () => {
  const text =
    'Lies Johannes 3,16 und Psalm 68,6-7 sowie Philipper 4,6 und 1. Korinther 12,1-11.';
  const refs = extractBibleReferences(text);
  const keys = refs.map((r) => r.refKey);

  assert.ok(keys.includes('JHN.3.16'));
  assert.ok(keys.includes('PSA.68.6-7'));
  assert.ok(keys.includes('PHP.4.6'));
  assert.ok(keys.includes('1CO.12.1-11'));
  assert.equal(
    buildBibleComUrl('157', 'JHN', 3, 16),
    'https://www.bible.com/de/bible/157/JHN.3.16'
  );
});

test('categorizer prefers metadata and falls back to weighted German rules', () => {
  const metaResult = categorizeContent({
    title: 'Testtitel',
    explicitCategories: ['faith-trust'],
  });
  assert.equal(metaResult.categories[0].slug, 'faith-trust');
  assert.equal(metaResult.categories[0].source, 'metadata');

  const ruleResult = categorizeContent({
    title: 'Die Kraft der Vergebung und Heilung',
    description: 'Freiheit von Bitterkeit und Verletzungen',
  });
  assert.equal(ruleResult.categories[0].slug, 'forgiveness-healing');
  assert.equal(ruleResult.usedFallback, false);
});

test('sanitizeTextToHtml prevents XSS injection and formats official links', () => {
  const malicious =
    'Hallo <script>alert("xss")</script>\n\nhttps://www.joyce-meyer.de/andacht/test/';
  const html = sanitizeTextToHtml(malicious);
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('Original-Andacht auf joyce-meyer.de lesen'));
});

test('SQLite sync, FTS5, license gate, daily engine, and static build work end-to-end', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jmde-test-'));
  const fixtureDir = path.join(tmpDir, 'archive');
  const distDir = path.join(tmpDir, 'dist');
  const dbPath = path.join(tmpDir, 'test.sqlite');

  try {
    fs.mkdirSync(fixtureDir, { recursive: true });
    fs.writeFileSync(
      path.join(fixtureDir, 'posts_archive.json'),
      JSON.stringify([
        {
          postId: 'de-andacht-1',
          date: '2026-12-20',
          title: 'Gott hilft den Einsamen',
          contentText:
            'Sorge dich nicht. Philipper 4,6\n\n<script>alert(1)</script> Lebe im Frieden Gottes.',
          postUrl: 'https://www.joyce-meyer.de/andacht/gott-hilft-den-einsamen/',
          devotionalUrl: 'https://www.joyce-meyer.de/andacht/gott-hilft-den-einsamen/',
          devotionalStatus: 'ok',
          type: 'Andacht',
        },
        {
          postId: 'de-leseplan-2',
          date: '2026-12-19',
          title: 'Glaube und Vertrauen im Alltag',
          contentText: 'Vertraue dem Herrn. Sprüche 3,5-6',
          postUrl: 'https://www.joyce-meyer.de/leseplan/test/',
          devotionalUrl: '',
          devotionalStatus: '',
          type: 'Beitrag',
        },
      ])
    );

    fs.writeFileSync(
      path.join(fixtureDir, 'videos_archive.json'),
      JSON.stringify([
        {
          videoId: 'AuuDCFmvNhA',
          kind: 'Video',
          title: 'Gott hilft den Einsamen',
          publishDate: '2026-12-20',
          lengthSeconds: 1500,
          lengthText: '25:00',
          viewCount: 500,
          playlists: [],
          shortDescription: 'Biblische Ermutigung aus Psalm 68,6-7',
          url: 'https://www.youtube.com/watch?v=AuuDCFmvNhA',
        },
      ])
    );

    const db = openDatabase(dbPath);
    runMigrations(db);

    const stats = syncFromDeArchive(db, fixtureDir);
    assert.equal(stats.itemsAdded, 3);
    assert.equal(stats.itemsArchived, 0);

    const stats2 = syncFromDeArchive(db, fixtureDir);
    assert.equal(stats2.itemsAdded, 0);
    assert.equal(stats2.itemsUpdated, 0);

    const ftsHits = db
      .prepare(`SELECT content_id FROM content_fts WHERE content_fts MATCH ?`)
      .all('frieden');
    assert.ok(ftsHits.length >= 1);

    const storedTexts = db
      .prepare('SELECT COUNT(*) AS cnt FROM bible_references WHERE licensed_text_local IS NOT NULL')
      .get();
    assert.equal(storedTexts.cnt, 0);

    const hDates = updateDailyHighlights(db, 'Europe/Berlin');
    const vDates = updateDailyBibleVerses(db, 'Europe/Berlin');
    assert.equal(hDates.length, 7);
    assert.ok(vDates.length >= 1);

    assert.throws(() => syncFromDeArchive(db, path.join(tmpDir, 'missing')));
    db.close();

    const buildResult = buildStaticSite({ dbPath, distDir, basePath: '' });
    assert.ok(buildResult.totalPages >= 25);

    const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    assert.ok(indexHtml.includes('lang="de" dir="ltr"'));
    assert.ok(!indexHtml.includes('<script>alert(1)</script>'));
    assert.ok(!indexHtml.includes('youtube.com/embed'));
    assert.ok(!indexHtml.includes('fonts.googleapis.com'));
    assert.ok(fs.existsSync(path.join(distDir, 'assets', 'fonts', 'Inter-Variable.woff2')));
    assert.ok(fs.existsSync(path.join(distDir, '404.html')));
    assert.ok(fs.existsSync(path.join(distDir, 'sitemap.xml')));
    assert.ok(fs.existsSync(path.join(distDir, 'robots.txt')));
    assert.ok(fs.existsSync(path.join(distDir, '.nojekyll')));
    assert.ok(fs.existsSync(path.join(distDir, 'data', 'search-index.json')));
    assert.ok(fs.existsSync(path.join(distDir, 'api', 'index.html')));
    assert.ok(fs.existsSync(path.join(distDir, 'api', 'v1', 'meta.json')));
    assert.ok(fs.existsSync(path.join(distDir, 'api', 'v1', 'shortlinks.json')));
    assert.ok(fs.existsSync(path.join(distDir, 'api', 'v1', 'openapi.json')));
    const shortlinksPayload = JSON.parse(
      fs.readFileSync(path.join(distDir, 'api', 'v1', 'shortlinks.json'), 'utf8')
    );
    assert.ok(shortlinksPayload.count > 0);
    const firstShort = shortlinksPayload.items[0];
    const shortHtmlPath = path.join(distDir, 's', firstShort.code, 'index.html');
    assert.ok(fs.existsSync(shortHtmlPath));
    const shortHtml = fs.readFileSync(shortHtmlPath, 'utf8');
    assert.ok(shortHtml.includes('property="og:title"'));
    assert.ok(shortHtml.includes('name="twitter:card"'));
    assert.ok(shortHtml.includes('http-equiv="refresh"'));
    assert.ok(fs.existsSync(path.join(distDir, 'resources', 'index.html')));
    assert.ok(fs.existsSync(path.join(distDir, 'reading-plans', 'index.html')));
    assert.ok(fs.existsSync(path.join(distDir, 'podcasts', 'index.html')));
    assert.ok(fs.existsSync(path.join(distDir, 'ebooks', 'index.html')));
    assert.ok(fs.existsSync(path.join(distDir, 'tv-schedule', 'index.html')));
    const apiMeta = JSON.parse(fs.readFileSync(path.join(distDir, 'api', 'v1', 'meta.json'), 'utf8'));
    assert.equal(apiMeta.version, '1.0.0');
    assert.equal(apiMeta.language, 'de');
    assert.equal(apiMeta.readOnly, true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('German auto-correction normalizes punctuation, spaces, and legacy daß/muß forms', () => {
  assert.equal(
    autoCorrectGermanText('Man  muß wissen , daß Gott  hilft .'),
    'Man muss wissen, dass Gott hilft.'
  );
  assert.equal(
    autoCorrectGermanText('Joyce Meyer:\u00A0Glaube\u200B & Vertrauen'),
    'Joyce Meyer: Glaube & Vertrauen'
  );
  assert.equal(
    autoCorrectGermanText('Folge aus der Reihe „„Das Leben genießen“ – Podcast“'),
    'Folge aus der Reihe „Das Leben genießen“ – Podcast“'
  );
  assert.equal(
    autoCorrectGermanText('Gott hilft—auch heute noch'),
    'Gott hilft - auch heute noch'
  );
  assert.equal(
    autoCorrectGermanText('1.vJohannes 4,16: ausreichten.Abram und kannst!Fürchte sowie vgl.Philipper'),
    '1. Johannes 4,16: ausreichten. Abram und kannst! Fürchte sowie vgl. Philipper'
  );
});

test('ShortLink security and deterministic Base62 generation', () => {
  assert.equal(isSafeInternalPath('/videos/v-123/'), true);
  assert.equal(isSafeInternalPath('//evil.example/phish'), false);
  assert.equal(isSafeInternalPath('https://evil.example/'), false);
  const used = new Set();
  const c1 = generateShortCode('content:video:abc', used);
  const c2 = generateShortCode('content:video:abc', new Set());
  assert.equal(c1, c2);
  assert.equal(c1.length, 5);
});

test('Default translation is HFA and daily verse never falls back to yesterday or random verse', () => {
  assert.equal(isAcceptableVotdDate(null, '2027-01-01'), false);
  assert.equal(isAcceptableVotdDate('2026-12-31', '2027-01-01'), false);
  assert.equal(isAcceptableVotdDate('2027-01-01', '2027-01-01'), true);
  const sampleHtml = '<title>Bible Verse of the Day - Isaiah 43:18-19 - Bible App</title><a href="/bible/111/ISA.43.NIV">Read Isaiah 43</a><a href="/bible/111/ROM.12.2.NIV">Romans 12:2</a>';
  assert.equal(extractPrimaryVotdUsfmFromHtml(sampleHtml), 'ISA.43.18-19');
  assert.equal(
    extractPrimaryVotdUsfmFromHtml('<a href="/bible/111/2CO.4">2 Cor 4</a><a href="/bible/111/2CO.4.16">2 Cor 4:16</a>'),
    '2CO.4.16'
  );
  assert.equal(
    extractPrimaryVotdUsfmFromHtml(
      '<div class="flex flex-col gap-2"><div><h1>Bible Verse of the Day</h1><time datetime="2027-01-02">January 2, 2027</time></div><p style="--reference-length: 17;">2. Korinther 4:16</p></div>'
    ),
    '2CO.4.16'
  );

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jm-de-votd-test-'));
  const dbPath = path.join(tmpDir, 'test.sqlite');
  const distDir = path.join(tmpDir, 'dist');
  const db = openDatabase(dbPath);
  try {
    runMigrations(db);
    const defaultRow = db.prepare('SELECT code FROM bible_translations WHERE is_default = 1').get();
    assert.equal(defaultRow?.code, 'HFA');

    updateDailyBibleVerses(db, 'Europe/Berlin', new Date('2099-12-31T12:00:00Z'));
    const futureRow = db.prepare('SELECT * FROM daily_bible_verses WHERE verse_date = ?').get('2099-12-31');
    assert.equal(futureRow, undefined);

    db.prepare('DELETE FROM daily_bible_verses').run();
    buildStaticSite({ dbPath, distDir, basePath: '' });
    const versesJson = JSON.parse(fs.readFileSync(path.join(distDir, 'data', 'daily-verses.json'), 'utf8'));
    assert.equal(Object.hasOwn(versesJson, '_fallback'), false);
    const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    assert.match(indexHtml, /id="daily-verse-card"[^>]*data-date=""/);
  } finally {
    db.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
