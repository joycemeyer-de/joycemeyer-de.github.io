# SEO & Performance Specification — `joycemeyer-de.github.io`

- **Language & Locale:** `<html lang="de" dir="ltr">`, `og:locale="de_DE"`, canonical URLs on every page.
- **Search Snippet & Independent Framing:** Homepage `<meta name="description">` (`config/site.json`) describes the organized German collection concisely for Google snippets, and the hero badge explicitly labels the site as `Unabhängiges Archiv · Joyce Meyer Deutsch`.
- **Structured Data (JSON-LD):** `WebSite` + `SearchAction` on `/`, `Article` on devotionals/posts, `VideoObject` on videos/Shorts (`inLanguage: "de-DE"`).
- **Crawlability:** Auto-generated `sitemap.xml`, `robots.txt`, `.nojekyll`, `404.html`, Google Search Console verification (`public/google9264623f3f192e0f.html`), root `/favicon.ico` (`48×48`) + `favicon-48x48.png`, and `noindex, follow` on `/s/<code>/` redirect pages, plus `noindex, nofollow` on `404.html`.
- **Performance & CLS Stability:** Zero runtime npm dependencies, zero external font/CDN requests (self-hosted `Inter-Variable.woff2` and `Vazirmatn-Variable.woff2`), compact static JSON search index, explicit image dimensions (`joyce-meyer-editorial.jpg` `1152×864`), `html { scrollbar-gutter: stable; }`, matching native/custom `<select>` geometry, reserved `#search-summary` / `#search-results` heights, and `loading="lazy"` on embedded players.
