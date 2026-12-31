---
description: Rules for joycemeyer-de.github.io to enforce German source parity and safe German autocorrect normalization.
---

# German Content Locale & Autocorrect Rules (`joycemeyer-de.github.io`)

1. **Enforce German Upstream Requests**:
   - Always fetch German YouTube and `joyce-meyer.de` sources with German locale (`hl=de&gl=DE`, `Accept-Language: de-DE,de;q=0.9`).

2. **German Autocorrect Safeguards (`scripts/sync/textNormalizer.mjs`)**:
   - Run `autoCorrectGermanText()` on all ingested German titles, excerpts, devotionals, posts, and video descriptions.
   - Maintain spacing fixes after `.` and `!` before capitalized words (`ausreichten.Abram` → `ausreichten. Abram`, `kannst!Fürchte` → `kannst! Fürchte`, `vgl.Philipper` → `vgl. Philipper`), Bible reference typo fixes (`1.vJohannes` → `1. Johannes`, `Psalmen 23,1` → `Psalm 23,1`), `—` → ` - `, and configured `ß` → `ss` normalizations.
   - Format `PSA` citations in `scripts/sync/bibleParser.mjs` using singular **`Psalm`** (`Psalm 23,1`, `Psalm 5`) while keeping **`Psalmen`** as the book title in `/bible/` and `/bible/psa/`.
   - Maintain curated whole-word replacements in `config/autocorrect-words.json` and safe new-content checks in `scripts/sync/languageToolChecker.mjs` (`config/languagetool-ignore.json` protects `LUT`, `NeÜ`, `SLT`, `NGÜ`, `ELB`, `GNB`, `EU`, `Raniero`, `Welby`, `Rimland`, `Batseba`, etc., plus all 66 Bible books/aliases via `getBibleIgnoreWords()` in `bibleParser.mjs`).

3. **Verification Before Merging**:
   - After modifying `textNormalizer.mjs` or `sourceAdapter.mjs`, run `npm run sync`, `npm run build`, and `npm test`, and verify `dist/` has no residual formatting regressions.
