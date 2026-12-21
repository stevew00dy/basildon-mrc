# BMRC Treasurer (`accounts.basildonmrc.co.uk`)

Club accounts app (transactions, chart of accounts, members, reports). It is **not** part of the main `basildonmrc.co.uk` GitHub Pages site or the exhibition game.

## Where it runs (Cloudflare)

| Component | Production |
|-----------|------------|
| **URL** | https://accounts.basildonmrc.co.uk |
| **Worker** | `bmrc-treasurer` |
| **D1 database** | `bmrc-treasurer` (`3e9414f2-baca-4c4c-8b9e-c1cdfe6ffabf`), binding `DB` |
| **Static UI** | Workers **Assets** binding `ASSETS` (SPA; served after login) |
| **Secrets** | `SITE_PASSWORD`, `SESSION_SECRET` |
| **DNS** | `accounts.basildonmrc.co.uk` → Worker custom domain (proxied) |

Receipt uploads use an optional **R2** binding `RECEIPTS` in code; production currently has **no** R2 binding, so receipts are stored only as paths until a bucket is added.

## Backups

| Endpoint | What you get |
|----------|----------------|
| `GET /api/backup` | JSON export of all D1 tables (unchanged) |
| `GET /api/backup.zip` | Zip archive: `database.json`, crawled `static/` assets from the deployed SPA, `receipts/` files if R2 is bound, plus `manifest.json` and `README.txt` |

Both require an authenticated session (same as the rest of the API). Download from the browser while logged in, or use a client that sends the session cookie.

## Develop and deploy

```bash
cd treasurer
npm install
# Set secrets once (production): wrangler secret put SITE_PASSWORD && wrangler secret put SESSION_SECRET
npm run deploy
```

Place the built SPA files under `public/` before deploy so they upload with the Worker. The live UI assets are already on Cloudflare; this folder can be filled when the frontend source is recovered.

Worker source was recovered from the deployed bundle and is maintained under `worker/`.