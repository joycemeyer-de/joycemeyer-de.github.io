# `joycemeyer-de-mcp`

[![Protocol](https://img.shields.io/badge/PROTOCOL-MCP-6E40C9?style=for-the-badge)](https://joycemeyer-de.github.io/mcp/)
[![Language](https://img.shields.io/badge/LANGUAGE-GERMAN%20(DE)-0078D4?style=for-the-badge)](#)
[![Node.js](https://img.shields.io/badge/NODE.JS-22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](#)
[![JavaScript](https://img.shields.io/badge/JAVASCRIPT-ESM-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#)
[![Zod](https://img.shields.io/badge/ZOD-3.24-3E67B1?style=for-the-badge&logo=zod&logoColor=white)](#)
[![Transports](https://img.shields.io/badge/TRANSPORTS-STDIO%20%7C%20HTTP-0078D4?style=for-the-badge)](#)

Eigenständiger **Model Context Protocol (MCP)**-Server für **Joyce Meyer Deutsch** (`https://joycemeyer-de.github.io`).

## Schnellstart

```bash
cd mcp
npm install
npm test
```

## Transporte

- **Lokal (`stdio`):** `node src/transports/stdio.mjs`
  Funktioniert direkt mit Google Antigravity, Claude Code, VS Code & GitHub Copilot, Cursor, Gemini CLI, OpenAI Codex CLI, OpenCode und T3 Code.
- **Remote (`Streamable HTTP`):** `npm run start:http`
  Läuft auf `http://0.0.0.0:8787/mcp` (Health-Check unter `/health`, CORS aktiv; optional `PORT`, `HOST` und `MCP_BEARER_TOKEN` setzen).

## Cloud-Deployment (eigenständig)

Der `mcp/`-Ordner kann für jedes Projekt getrennt ausgerollt werden:

- **Vercel (Hobby / Pro):** Repository importieren, **Root Directory** auf `mcp` setzen und deployen (`api/mcp.mjs` + `vercel.json` stellen `/mcp` und `/health` im zustandslosen Streamable-HTTP-Modus bereit). Optional `MCP_BEARER_TOKEN` als Umgebungsvariable setzen.
- **Node.js- / Container-PaaS (Fly.io, Render, Railway, Koyeb, Northflank, DigitalOcean App Platform, Heroku, Zeabur, Back4App Containers):** **Root Directory** auf `mcp` setzen, Start-Command `npm run start:http` (oder `Procfile`) und Node.js `>= 22`. Der Server lauscht auf `0.0.0.0:$PORT` mit `/mcp` und `/health`.
- **Cloudflare Workers:** Nutzt Web-Standard-`fetch()` statt `node:http` und bräuchte dafür einen eigenen `WebStandardStreamableHTTPServerTransport`-Adapter.

## Tools (9)

- `search_content` — Volltextsuche über Andachten, Beiträge und Videos
- `get_daily_verse_and_inspiration` — Heutiger (oder datumsbezogener) Bibelvers & Tagesandacht
- `get_latest_items` — Neueste Andachten, Beiträge oder Videos
- `get_resources` — Bücher, Hörbücher, Podcasts, Studienführer und Sendeplan
- `lookup_shortlink` — `/s/<code>/`-Kurzlinks auflösen
- `list_bible_books` — 66 Bibelbücher mit offiziellen Bible.com-Links
- `get_archive_stats` — Archiv-Zähler, API-Version und letzter Sync-Zeitstempel
- `list_categories_and_filter` — Kategorien auflisten oder Inhalte nach Kategorie-Slug filtern
- `get_share_and_qr_links` — Kanonische/Kurz-URLs, Telegram-/WhatsApp-/X-Teilen-Links und QR-PNG-URL

## Hinweise für Entwickler

1. **Node.js >= 22** erforderlich (`engines.node`).
2. **Local-first Datenquelle:** Liest automatisch `../dist/api/v1/*.json`, sofern lokal gebaut; sonst Abruf über `https://joycemeyer-de.github.io/api/v1/*.json` mit 5-Minuten-Cache.
3. **Im `stdio`-Modus niemals nach `stdout` schreiben:** Logs immer über `console.error(...)` ausgeben, damit JSON-RPC sauber bleibt.
4. **Read-Only & Rechte:** Es werden keine unlizenzierten Bibel-Volltexte ausgeliefert (Verweise verlinken auf Bible.com); alle Inhaltsrechte liegen bei Joyce Meyer Ministries.
