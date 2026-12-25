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
  Funktioniert direkt mit Google Antigravity, Claude Code, VS Code & GitHub Copilot, Cursor, Gemini CLI und OpenAI Codex CLI.
- **Remote (`Streamable HTTP`):** `npm run start:http`
  Läuft auf `http://127.0.0.1:8787/mcp` (für Remote-Hosting hinter HTTPS `PORT` und `MCP_BEARER_TOKEN` setzen, z. B. für ChatGPT / Claude Web).

## Hinweise für Entwickler

1. **Node.js >= 22** erforderlich (`engines.node`).
2. **Local-first Datenquelle:** Liest automatisch `../dist/api/v1/*.json`, sofern lokal gebaut; sonst Abruf über `https://joycemeyer-de.github.io/api/v1/*.json` mit 5-Minuten-Cache.
3. **Im `stdio`-Modus niemals nach `stdout` schreiben:** Logs immer über `console.error(...)` ausgeben, damit JSON-RPC sauber bleibt.
4. **Read-Only & Rechte:** Es werden keine unlizenzierten Bibel-Volltexte ausgeliefert (Verweise verlinken auf Bible.com); alle Inhaltsrechte liegen bei Joyce Meyer Ministries.
