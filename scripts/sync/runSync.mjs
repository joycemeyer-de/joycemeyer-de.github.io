import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase, runMigrations } from '../../db/database.mjs';
import { fetchLiveGermanSources, syncFromDeArchive } from './sourceAdapter.mjs';
import { checkAndFixWithLanguageTool } from './languageToolChecker.mjs';
import {
  updateDailyHighlights,
  updateDailyBibleVerses,
  syncBibleComVerseOfTheDay,
} from './dailySelector.mjs';
import { syncDeResources } from './resourcesSync.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');
const SITE_CONFIG = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'config', 'site.json'), 'utf8')
);

const DEFAULT_ARCHIVE_DIR = path.join(ROOT_DIR, 'data', 'archive');
const archiveDir = process.env.CONTENT_SOURCE_DIR
  ? path.resolve(process.env.CONTENT_SOURCE_DIR)
  : DEFAULT_ARCHIVE_DIR;

if (!process.env.SKIP_LIVE_FETCH) {
  await fetchLiveGermanSources(archiveDir);
  if (process.env.ENABLE_LANGUATOOL_CHECK === '1') {
    try {
      const posts = JSON.parse(fs.readFileSync(path.join(archiveDir, 'posts_archive.json'), 'utf8')) || [];
      for (const entry of posts.slice(0, 5)) {
        const txt = entry.contentText || entry.body_text || entry.text || '';
        if (txt) await checkAndFixWithLanguageTool(txt, { lang: 'de-DE' });
      }
    } catch {
      // Non-fatal LanguageTool precheck
    }
  }
}

const db = openDatabase();
try {
  runMigrations(db);
  const stats = syncFromDeArchive(db, archiveDir, {
    commitSha: process.env.CONTENT_COMMIT_SHA || undefined,
  });
  const highlightDates = updateDailyHighlights(db, SITE_CONFIG.timezone);
  const verseDates = updateDailyBibleVerses(db, SITE_CONFIG.timezone);
  const votd = !process.env.SKIP_LIVE_FETCH
    ? await syncBibleComVerseOfTheDay(db, SITE_CONFIG.timezone)
    : null;
  const resourcesResult = !process.env.SKIP_LIVE_FETCH
    ? await syncDeResources()
    : { status: 'skipped' };

  console.log('German sync completed successfully:', {
    archiveDir,
    ...stats,
    dailyHighlightsWindow: highlightDates.length,
    dailyVersesWindow: verseDates.length,
    bibleComVotd: votd,
    resources: resourcesResult.status,
  });
} finally {
  db.close();
}
