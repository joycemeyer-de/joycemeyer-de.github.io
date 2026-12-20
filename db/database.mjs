import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DEFAULT_DB_PATH = path.join(ROOT_DIR, 'data', 'joycemeyer.sqlite');
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');
const CONFIG_DIR = path.join(ROOT_DIR, 'config');

export function openDatabase(dbPath = DEFAULT_DB_PATH) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');
  return db;
}

export function runMigrations(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  const applied = new Set(
    db.prepare('SELECT version FROM schema_migrations').all().map((row) => row.version)
  );

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const insertMigration = db.prepare(
    'INSERT OR IGNORE INTO schema_migrations (version, applied_at) VALUES (?, ?)'
  );

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    db.exec(sql);
    insertMigration.run(file, new Date().toISOString());
  }

  seedReferenceData(db);
}

export function seedReferenceData(db) {
  const now = new Date().toISOString();

  const categories = JSON.parse(
    fs.readFileSync(path.join(CONFIG_DIR, 'categories.json'), 'utf8')
  );
  const upsertCategory = db.prepare(`
    INSERT INTO categories (slug, name_local, name_en, description_local, icon, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name_local = excluded.name_local,
      name_en = excluded.name_en,
      description_local = excluded.description_local,
      icon = excluded.icon,
      sort_order = excluded.sort_order
  `);
  for (const cat of categories) {
    upsertCategory.run(
      cat.slug,
      cat.nameLocal,
      cat.nameEn,
      cat.descriptionLocal,
      cat.icon,
      cat.sortOrder
    );
  }

  const bibleConfig = JSON.parse(
    fs.readFileSync(path.join(CONFIG_DIR, 'bible-permissions.json'), 'utf8')
  );
  const upsertTranslation = db.prepare(`
    INSERT INTO bible_translations (
      code, name_local, name_en, publisher, youversion_version_id, bible_com_url, is_default, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(code) DO UPDATE SET
      name_local = excluded.name_local,
      name_en = excluded.name_en,
      publisher = excluded.publisher,
      youversion_version_id = excluded.youversion_version_id,
      bible_com_url = excluded.bible_com_url,
      is_default = excluded.is_default,
      is_active = excluded.is_active
  `);
  const upsertPermission = db.prepare(`
    INSERT INTO bible_permissions (
      translation_code, rights_holder, license_type, status,
      allow_full_text_display, allow_sqlite_storage, allow_search_indexing,
      required_copyright_text, copyright_text_local, reviewed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(translation_code) DO UPDATE SET
      rights_holder = excluded.rights_holder,
      license_type = excluded.license_type,
      status = excluded.status,
      allow_full_text_display = excluded.allow_full_text_display,
      allow_sqlite_storage = excluded.allow_sqlite_storage,
      allow_search_indexing = excluded.allow_search_indexing,
      required_copyright_text = excluded.required_copyright_text,
      copyright_text_local = excluded.copyright_text_local,
      reviewed_at = excluded.reviewed_at
  `);

  for (const t of bibleConfig) {
    upsertTranslation.run(
      t.code,
      t.nameLocal,
      t.nameEn,
      t.publisher,
      t.youversionVersionId,
      t.bibleComUrl,
      t.isDefault ? 1 : 0,
      t.isActive ? 1 : 0
    );
    const p = t.permission;
    upsertPermission.run(
      t.code,
      t.rightsHolder,
      p.licenseType,
      p.status,
      p.allowFullTextDisplay ? 1 : 0,
      p.allowSqliteStorage ? 1 : 0,
      p.allowSearchIndexing ? 1 : 0,
      p.requiredCopyrightText,
      p.copyrightTextLocal,
      now
    );
  }

  const upsertSource = db.prepare(`
    INSERT INTO content_sources (code, name, repository_url, source_type, default_copyright_notice, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(code) DO UPDATE SET
      name = excluded.name,
      repository_url = excluded.repository_url,
      default_copyright_notice = excluded.default_copyright_notice
  `);
  upsertSource.run(
    'joycemeyer_de_web',
    'Joyce Meyer Deutschland (joyce-meyer.de)',
    'https://www.joyce-meyer.de/',
    'website',
    'Alle Rechte an den Originalinhalten liegen bei Joyce Meyer Ministries Deutschland; dies ist ein unabhängiges, nicht-kommerzielles Archivprojekt.',
    now
  );
  upsertSource.run(
    'joycemeyer_de_youtube',
    'Joyce Meyer Deutschland (YouTube)',
    'https://www.youtube.com/@JoyceMeyerDeutsch',
    'youtube',
    'Videos werden ausschließlich über den offiziellen YouTube-Player eingebettet; alle Rechte liegen beim offiziellen Kanal.',
    now
  );

  const upsertCopyright = db.prepare(`
    INSERT INTO copyright_permissions (code, entity_name, scope, status, copyright_notice_local, source_url, verified_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(code) DO UPDATE SET
      copyright_notice_local = excluded.copyright_notice_local,
      source_url = excluded.source_url
  `);
  upsertCopyright.run(
    'jm_devotional_archive',
    'Joyce Meyer Ministries Deutschland',
    'Official German devotionals and reading plans with source attribution',
    'approved',
    'Originalquelle: Joyce Meyer Deutschland (joyce-meyer.de) — Verlinkung und Archivierung mit Quellenangabe.',
    'https://www.joyce-meyer.de/',
    now,
    now
  );
  upsertCopyright.run(
    'jm_youtube_embed',
    'Joyce Meyer Deutschland (YouTube)',
    'Official YouTube embed player only (no downloading or re-hosting)',
    'approved',
    'Offizielle Wiedergabe über YouTube (Joyce Meyer Deutschland) mit Zwei-Klick-Datenschutz.',
    'https://www.youtube.com/@JoyceMeyerDeutsch',
    now,
    now
  );
}

if (process.argv.includes('--migrate')) {
  const db = openDatabase();
  runMigrations(db);
  db.close();
  console.log('SQLite migrations applied successfully.');
}
