# `joycemeyer-de-mcp`

[![Protocol](https://img.shields.io/badge/PROTOCOL-MCP-6E40C9?style=for-the-badge)](https://joycemeyer-de.github.io/mcp/)
[![Language](https://img.shields.io/badge/LANGUAGE-GERMAN%20(DE)-0078D4?style=for-the-badge)](#)
[![Node.js](https://img.shields.io/badge/NODE.JS-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](#)
[![JavaScript](https://img.shields.io/badge/JAVASCRIPT-ESM-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#)
[![Zod](https://img.shields.io/badge/ZOD-4.6.7-3E67B1?style=for-the-badge&logo=zod&logoColor=white)](#)
[![Transports](https://img.shields.io/badge/TRANSPORTS-STDIO%20%7C%20HTTP-0078D4?style=for-the-badge)](#transporte)
[![Vercel](https://img.shields.io/badge/VERCEL-SERVERLESS-000000?style=for-the-badge&logo=vercel&logoColor=white)](#cloud-deployment-eigenst%C3%A4ndig)
[![Cloudflare Workers](https://img.shields.io/badge/CLOUDFLARE%20WORKERS-READY-F38020?style=for-the-badge&logo=cloudflareworkers&logoColor=white)](#cloud-deployment-eigenst%C3%A4ndig)
[![Fly.io](https://img.shields.io/badge/FLY.IO-READY-7B3FE4?style=for-the-badge&logo=flydotio&logoColor=white)](#cloud-deployment-eigenst%C3%A4ndig)
[![Render](https://img.shields.io/badge/RENDER-READY-46E3B7?style=for-the-badge&logo=render&logoColor=black)](#cloud-deployment-eigenst%C3%A4ndig)
[![Railway](https://img.shields.io/badge/RAILWAY-READY-0B0D0E?style=for-the-badge&logo=railway&logoColor=white)](#cloud-deployment-eigenst%C3%A4ndig)
[![DigitalOcean](https://img.shields.io/badge/DIGITALOCEAN-READY-0080FF?style=for-the-badge&logo=digitalocean&logoColor=white)](#cloud-deployment-eigenst%C3%A4ndig)
[![Heroku](https://img.shields.io/badge/HEROKU-PROCFILE-430098?style=for-the-badge&logo=heroku&logoColor=white)](#cloud-deployment-eigenst%C3%A4ndig)
[![Cloud PaaS](https://img.shields.io/badge/KOYEB%20%7C%20NORTHFLANK%20%7C%20ZEABUR%20%7C%20BACK4APP-HTTP-0EA5E9?style=for-the-badge)](#cloud-deployment-eigenst%C3%A4ndig)

Eigenständiger **Model Context Protocol (MCP)**-Server für **Joyce Meyer Deutsch** (`https://joycemeyer-de.github.io`).

> [Live MCP Setup Hub](https://joycemeyer-de.github.io/mcp/) · [Public API](https://joycemeyer-de.github.io/api/) · [Developer Docs](https://joycemeyer-de.github.io/docs/) · [Changelog](./CHANGELOG.md) · [Haupt-README](../README.md)

---

## Schnellstart

```bash
cd mcp
npm install
npm test
```

## Transporte

| Modus | Befehl / Einstiegspunkt | Details |
| :--- | :--- | :--- |
| **Lokal (`stdio`)** | `node src/transports/stdio.mjs` | Funktioniert direkt mit Antigravity, Claude Code, VS Code & GitHub Copilot, Cursor, Gemini CLI, Codex CLI, OpenCode und T3 Code. |
| **Remote (`Streamable HTTP`)** | `npm run start:http` | Läuft auf `http://0.0.0.0:8787/mcp` (Health-Check unter `/health`, CORS aktiv; optional `PORT`, `HOST` und `MCP_BEARER_TOKEN`). |
| **Vercel Serverless** | `api/mcp.mjs` + `vercel.json` | Zustandsloser Streamable-HTTP-Endpunkt unter `/mcp` und `/health`. |
| **Cloudflare Workers** | `src/transports/worker.mjs` + `wrangler.toml` | Web-Standard-`fetch()`-Adapter (`WebStandardStreamableHTTPServerTransport`). |

<details>
<summary>Beispiel-Client-Konfiguration (Lokal <code>stdio</code> &amp; Remote HTTPS)</summary>

```json
{
  "mcpServers": {
    "joycemeyer-de": {
      "command": "node",
      "args": ["/path/to/joycemeyer-de.github.io/mcp/src/transports/stdio.mjs"]
    }
  }
}
```

```json
{
  "mcpServers": {
    "joycemeyer-de": {
      "url": "https://<dein-deployment>.vercel.app/mcp"
    }
  }
}
```

</details>

---

## Cloud-Deployment (eigenständig)

Der `mcp/`-Ordner kann für jedes Projekt getrennt ausgerollt werden:

| Plattform | Offizielle Website | Adapter / Einstiegspunkt | Root Directory |
| :--- | :--- | :--- | :--- |
| **Vercel** | [vercel.com](https://vercel.com/) | `api/mcp.mjs` + `vercel.json` | `mcp` |
| **Cloudflare Workers** | [workers.cloudflare.com](https://workers.cloudflare.com/) | `src/transports/worker.mjs` + `wrangler.toml` | `mcp` |
| **Fly.io** | [fly.io](https://fly.io/) | `npm run start:http` (`src/transports/http.mjs`) | `mcp` |
| **Render** | [render.com](https://render.com/) | `npm run start:http` (`Procfile`) | `mcp` |
| **Railway** | [railway.com](https://railway.com/) | `npm run start:http` (`Procfile`) | `mcp` |
| **Koyeb** | [koyeb.com](https://www.koyeb.com/) | `npm run start:http` (`Procfile`) | `mcp` |
| **Northflank** | [northflank.com](https://northflank.com/) | `npm run start:http` (`src/transports/http.mjs`) | `mcp` |
| **DigitalOcean App Platform** | [digitalocean.com](https://www.digitalocean.com/products/app-platform) | `npm run start:http` (`src/transports/http.mjs`) | `mcp` |
| **Heroku** | [heroku.com](https://www.heroku.com/) | `npm run start:http` (`Procfile`) | `mcp` |
| **Zeabur** | [zeabur.com](https://zeabur.com/) | `npm run start:http` (`src/transports/http.mjs`) | `mcp` |
| **Back4App Containers** | [back4app.com](https://www.back4app.com/containers) | `npm run start:http` (`Procfile`) | `mcp` |

- **Vercel (Hobby / Pro):** Repository importieren, **Root Directory** auf `mcp` setzen und deployen (`api/mcp.mjs` + `vercel.json` stellen `/mcp` und `/health` im zustandslosen Streamable-HTTP-Modus bereit). Optional `MCP_BEARER_TOKEN` als Umgebungsvariable setzen.
- **Node.js- / Container-PaaS:** **Root Directory** auf `mcp` setzen, Start-Command `npm run start:http` (oder `Procfile`) und Node.js `>= 22`. Der Server lauscht auf `0.0.0.0:$PORT` mit `/mcp` und `/health`.
- **Cloudflare Workers:** Direkt einsatzbereit über `src/transports/worker.mjs` (`WebStandardStreamableHTTPServerTransport`) und `wrangler.toml` (`npx wrangler deploy` im Ordner `mcp/`). Optional `MCP_BEARER_TOKEN` per `wrangler secret put MCP_BEARER_TOKEN` setzen.

---

## Tools (9)

| Tool | Zweck | Wichtige Parameter |
| :--- | :--- | :--- |
| `search_content` | Volltext- & Datumssuche über Andachten, Beiträge und Videos | `query?`, `type?`, `preset?`, `from?`, `to?`, `compare?`, `limit?` (`1–500`), `offset?` |
| `get_daily_verse_and_inspiration` | Heutiger (`Europe/Berlin`) oder datumsbezogener Bibelvers & Tagesandacht | `date?` (`YYYY-MM-DD`) |
| `get_latest_items` | Neueste Andachten, Beiträge oder Videos | `kind`, `limit?` (`1–500`), `offset?` |
| `get_resources` | Bücher, Hörbücher, Podcasts, Studienführer und Sendeplan | `category?` |
| `lookup_shortlink` | `/s/<code>/`-Kurzlinks auflösen | `code` |
| `list_bible_books` | 66 Bibelbücher mit offiziellen Bible.com-Links | `—` |
| `get_archive_stats` | Archiv-Zähler, API-Version und letzter Sync-Zeitstempel | `—` |
| `list_categories_and_filter` | Kategorien auflisten oder Inhalte nach Kategorie-Slug filtern | `category?`, `limit?` (`1–500`), `offset?` |
| `get_share_and_qr_links` | Kanonische/Kurz-URLs, Telegram-/WhatsApp-/X-Teilen-Links und QR-PNG-URL | `input` |

> **REST-Query-Endpunkt (`GET /api/v1/search`):** Im HTTP-/Vercel-/Worker-Modus unterstützt `/api/v1/search` URL-Parameter (`?q=&type=&preset=&from=&to=&compare=&limit=1..500&offset=0+`). Auf `/api/` gelten Zeitraum + `limit`/`offset` nur für `search-index.json`, `devotionals.json`, `posts.json`, `videos.json` und `limit`/`offset` für `shortlinks.json`, `categories.json`, `bible/books.json`.

---

## Hinweise für Entwickler

1. **Node.js >= 22** erforderlich (`engines.node`).
2. **Local-first Datenquelle:** Liest automatisch `../dist/api/v1/*.json`, sofern lokal gebaut; sonst Abruf über `https://joycemeyer-de.github.io/api/v1/*.json` mit 5-Minuten-Cache (sicher in Edge-Runtimes wie Cloudflare Workers).
3. **Im `stdio`-Modus niemals nach `stdout` schreiben:** Logs immer über `console.error(...)` ausgeben, damit JSON-RPC sauber bleibt.
4. **Read-Only & Rechte:** Es werden keine unlizenzierten Bibel-Volltexte ausgeliefert (Verweise verlinken auf Bible.com); alle Inhaltsrechte liegen bei Joyce Meyer Ministries.
