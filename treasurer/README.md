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

## Chart of accounts — building rent

The worker seeds a default overhead line **`OVERHEADS-Building Rent`** with cost code **`7000`** (clubhouse / property rent). Default chart lines are ordered by ascending numeric code via `sortOrder`. Schema migrations (including category seeds and financial-year bootstrap) run once per `treasurerSchemaVersion` in D1, not on every API call — see `worker/migrations.js`.

## Financial years (archive)

| Endpoint | Purpose |
|----------|---------|
| `GET /api/financial-years` | List years; includes `activeFinancialYearId` for the open year |
| `GET /api/financial-years?accountant=true` | **Years table** for the accountant (label, dates, income/expense totals, transaction counts) |
| `GET /api/financial-years/active` | Current open year |
| `GET /api/financial-years/:id` | One year (includes stored close summary when closed) |
| `POST /api/financial-years/:id/close` | Close a year, store summary, open the next year |
| `POST /api/financial-years/:id/reopen` | Reopen a closed year (entries editable again; close snapshot kept) |
| `POST /api/financial-years/:id/activate` | Set which year is **active** (new entries use this year) |
| `GET /api/transactions?financialYearId=:id` | View a past (archived) year’s transactions |
| `GET /api/reports/*?financialYearId=:id` | Reports scoped to that year |

New transactions use the **active** financial year (`activeFinancialYearId` from `GET /api/financial-years`). The active year must be **open** to add or change entries. Closed years stay read-only until reopened.

## Develop and deploy

```bash
cd treasurer
npm install
# Set secrets once (production): wrangler secret put SITE_PASSWORD && wrangler secret put SESSION_SECRET
```

**Important:** `public/` is empty in git. Do **not** run `npm run deploy` until the SPA build is copied into `public/`, or Wrangler will replace the live UI with an almost-empty assets bundle.

To ship **worker code only** (e.g. the zip backup API) while keeping the live SPA:

```bash
npm run deploy:code
```

This uses `wrangler.code.jsonc`, which sets `keep_assets: true` so existing Assets are not replaced.

Worker source was recovered from the deployed bundle and is maintained under `worker/`.

## Security (for dad and abuse protection)

- **HTTPS only** on `accounts.basildonmrc.co.uk` (Cloudflare proxy).
- **Club password** → short-lived **signed session cookie** (`HttpOnly`, `Secure`, `SameSite=Lax`, 14 days). Password check uses a constant-time compare; session cookies are HMAC-signed.
- **All API and backups** require that session. There is no public backup link.
- **Rate limits** (per IP, stored in D1, not in exports):
  - Login: 12 attempts per 15 minutes, then a short “wait and try again” message.
  - JSON backup: 10 per hour.
  - Zip backup: 5 per hour (enough for normal use; blocks hammering).
- **Security headers** on responses (`no-store` on sensitive routes, `noindex`, frame denial, etc.).

For your dad: log in once with the club password, then use the app. Open the **settings cog** in the top navigation (where Charity status used to sit), choose **End of year**, or go directly to **`/financial-years`** to close the current year and view past years — no API or terminal needed. **Charity status** remains in that same settings menu.

JSON/zip backups: `/api/backup` or `/api/backup.zip` in the same browser session.

Optional extra hardening in the Cloudflare dashboard: **Bot Fight Mode** or a rate-limit rule on `accounts.basildonmrc.co.uk/api/login` (does not change how dad logs in).