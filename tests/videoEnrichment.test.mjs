import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openDatabase, runMigrations } from '../db/database.mjs';
import { loadVideoEnrichmentMap } from '../scripts/sync/sourceAdapter.mjs';

test('video_metadata includes ai_summary column after migrations', () => {
  const db = openDatabase(':memory:');
  try {
    runMigrations(db);
    const cols = db.prepare('PRAGMA table_info(video_metadata)').all();
    assert.ok(cols.some((c) => c.name === 'ai_summary'));
  } finally {
    db.close();
  }
});

test('loadVideoEnrichmentMap reads de_video_enrichment.json when ENRICHMENT_SOURCE_DIR is set', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jm-de-enrich-'));
  const prev = process.env.ENRICHMENT_SOURCE_DIR;
  try {
    fs.mkdirSync(path.join(tmpDir, 'data'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, 'data', 'de_video_enrichment.json'),
      JSON.stringify({
        abc123: {
          videoId: 'abc123',
          summary: 'Kurze Zusammenfassung.',
          bibleRefs: ['Johannes 3,16'],
          status: 'done',
        },
      }),
      'utf8'
    );
    process.env.ENRICHMENT_SOURCE_DIR = tmpDir;
    const map = loadVideoEnrichmentMap('de');
    assert.equal(map.abc123?.summary, 'Kurze Zusammenfassung.');
    assert.deepEqual(map.abc123?.bibleRefs, ['Johannes 3,16']);
  } finally {
    if (prev === undefined) delete process.env.ENRICHMENT_SOURCE_DIR;
    else process.env.ENRICHMENT_SOURCE_DIR = prev;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

import { extractBibleReferences } from '../scripts/sync/bibleParser.mjs';

test('extractBibleReferences parses German multi-verse dot lists (e.g. Johannes 17,11.14-16)', () => {
  const refs = extractBibleReferences('vgl. Johannes 17,11.14-16 und Sprüche 11,1.');
  assert.deepEqual(
    refs.map((r) => r.displayLocal),
    ['Johannes 17,11', 'Johannes 17,14-16', 'Sprüche 11,1']
  );
});

test('extractBibleReferences normalizes Unicode thin spaces in numbered German books (e.g. 2.\\u2006Mose 22,21)', () => {
  const refs = extractBibleReferences('Siehe 2.\u2006Mose 22,21 und 1.\u2006Petrus 5,7.');
  assert.deepEqual(
    refs.map((r) => r.displayLocal),
    ['2. Mose 22,21', '1. Petrus 5,7']
  );
});
