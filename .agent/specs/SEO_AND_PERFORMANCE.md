# SEO & Performance Specification — `joycemeyer-de.github.io`

- **Language & Locale:** `<html lang="de" dir="ltr">`, `og:locale="de_DE"`, canonical URLs on every page.
- **Structured Data (JSON-LD):** `WebSite` + `SearchAction` on `/`, `Article` on devotionals/posts, `VideoObject` on videos/Shorts (`inLanguage: "de-DE"`).
- **Crawlability:** Auto-generated `sitemap.xml`, `robots.txt`, `.nojekyll`, and `404.html`.
- **Performance:** Zero runtime npm dependencies, zero external font/CDN requests, compact static JSON search index, and `loading="lazy"` on embedded players.
