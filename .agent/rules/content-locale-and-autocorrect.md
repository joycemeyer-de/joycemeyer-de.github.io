---
description: Rules for joycemeyer-de.github.io to enforce German source parity and safe German autocorrect normalization.
---

# German Content Locale & Autocorrect Rules (`joycemeyer-de.github.io`)

1. **Enforce German Upstream Requests**:
   - Always fetch German YouTube and `joyce-meyer.de` sources with German locale (`hl=de&gl=DE`, `Accept-Language: de-DE,de;q=0.9`).

2. **German Autocorrect Safeguards (`scripts/sync/textNormalizer.mjs`)**:
   - Run `autoCorrectGermanText()` on all ingested German titles, excerpts, devotionals, posts, and video descriptions.
   - Maintain spacing fixes after `.` and `!` before capitalized words (`ausreichten.Abram` → `ausreichten. Abram`, `kannst!Fürchte` → `kannst! Fürchte`, `vgl.Philipper` → `vgl. Philipper`), Bible reference typo fixes (`1.vJohannes` → `1. Johannes`), `—` → ` - `, and configured `ß` → `ss` normalizations.
   - Format all Bible citations in `scripts/sync/bibleParser.mjs` using the canonical `nameLocal` from `config/bible-books.json` (e.g., **`Psalmen`**).
   - Maintain curated whole-word replacements in `config/autocorrect-words.json` (merged with optional AI-learned `data/de_autocorrect_words.json` from `JoyceMeyerAPI`, keeping local entries in priority), optional AI content autocorrect (`loadContentAutocorrectMap('de')` in `sourceAdapter.mjs`), and safe new-content checks in `scripts/sync/languageToolChecker.mjs` (`config/languagetool-ignore.json` protects `LUT`, `NeÜ`, `SLT`, `NGÜ`, `ELB`, `GNB`, `EU`, `Raniero`, `Welby`, `Rimland`, `Batseba`, etc., plus all 66 Bible books/aliases via `getBibleIgnoreWords()` in `bibleParser.mjs`).

3. **Verification Before Merging**:
   - After modifying `textNormalizer.mjs` or `sourceAdapter.mjs`, run `npm run sync`, `npm run build`, and `npm test`, and verify `dist/` has no residual formatting regressions.
