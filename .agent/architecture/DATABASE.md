# Build-Time SQLite & FTS5 Schema — `joycemeyer-de.github.io`

Uses Node.js native `node:sqlite` (`DatabaseSync`) with `PRAGMA foreign_keys = ON` and `WAL` mode.

## Core Tables
- `content_sources` — Attribution records for `joycemeyer_de_web` (`joyce-meyer.de`) and `joycemeyer_de_youtube` (`@JoyceMeyerDeutsch`).
- `copyright_permissions` — Approved reference/embed scopes (`jm_devotional_archive`, `jm_youtube_embed`).
- `contents` — Unified table for `devotional`, `post`, `article`, `video`, `short`, and `impulse` with SHA-256 `source_hash` deduplication.
- `video_metadata` — YouTube video ID, kind (`Video`/`Short`), duration, `ai_summary` (from `002_video_ai_summary.sql`, populated via optional `JoyceMeyerAPI` enrichment), and channel (`Joyce Meyer Deutschland`).
- `categories` & `content_categories` — 9 thematic German categories with `metadata` or `rule_based` confidence scores.
- `bible_translations`, `bible_permissions`, `bible_references`, `content_bible_references` — Tracks `LUT2017`, `NLB`, `NGU2011`, `HFA` and extracted scripture references (`licensed_text_local` remains `NULL` unless explicitly licensed).
- `daily_highlights` & `daily_bible_verses` — Deterministic 7-day rolling selection windows (`Europe/Berlin`).
- `content_fts` — FTS5 virtual table indexing normalized German tokens (`ä->ae/a`, `ö->oe/o`, `ü->ue/u`, `ß->ss`).
- `short_links` — Deterministic 5-character Base62 short links (`/s/<code>/`) with `active`/`archived` fallback paths and Open Graph metadata.
- `sync_history` — Audit log of sync runs, counts, and errors.
