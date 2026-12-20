# Bible Licensing & Copyright Governance — `joycemeyer-de.github.io`

## Supported German Bible Translations (`config/bible-permissions.json`)
| Code | Translation | Publisher | YouVersion ID | Default |
| :--- | :--- | :--- | :--- | :--- |
| `LUT2017` | Lutherbibel 2017 | Deutsche Bibelgesellschaft | `157` | Yes |
| `NLB` | Neues Leben. Die Bibel | SCM R.Brockhaus | `877` | No |
| `NGU2011` | Neue Genfer Übersetzung | Genfer Bibelgesellschaft | `108` | No |
| `HFA` | Hoffnung für alle | Biblica, Inc. | `73` | No |

## Strict License Gate
- `allowFullTextDisplay`, `allowSqliteStorage`, and `allowSearchIndexing` are set to `false` for all translations without written publisher permission.
- `bible_references.licensed_text_local` must remain `NULL` (verified by automated tests in `tests/pipeline.test.mjs`).
- Scripture references extracted by `scripts/sync/bibleParser.mjs` (e.g., `Johannes 3,16`, `Psalm 68,6-7`) link directly to `https://www.bible.com/de/bible/{versionId}/{USFM.chapter.verse}`.

## Content Attribution
- Devotionals & reading plans are attributed to **Joyce Meyer Ministries Deutschland** (`joyce-meyer.de`) with direct links to the original pages.
- Videos are embedded exclusively via `youtube-nocookie.com` referencing `@JoyceMeyerDeutsch`.
