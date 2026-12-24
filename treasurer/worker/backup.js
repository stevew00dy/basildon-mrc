import { strToU8, zipSync } from "fflate";
import { day } from "./period.js";
import { mapDates, mapMember, mapTodo, nowIso } from "./util.js";

const BACKUP_FORMAT = "bmrc-treasurer-backup-v1";

export async function buildBackupDump(db, all) {
  return {
    exportedAt: nowIso(),
    accounts: (await all(db, `SELECT * FROM "Account"`)).map((row) => mapDates(row, ["createdAt", "updatedAt"])),
    categories: await all(db, `SELECT * FROM "Category"`),
    transactions: (await all(db, `SELECT * FROM "Transaction"`)).map((row) => mapDates(row, ["date", "createdAt", "updatedAt"])),
    members: (await all(db, `SELECT * FROM "Member"`)).map((row) => mapMember(row)),
    membershipTypes: await all(db, `SELECT * FROM "MembershipType"`),
    memberPayments: (await all(db, `SELECT * FROM "MemberPayment"`)).map((row) => mapDates(row, ["periodStart", "periodEnd"])),
    assets: (await all(db, `SELECT * FROM "Asset"`)).map((row) => mapDates(row, ["dateAcquired", "createdAt", "updatedAt"])),
    assetCategories: await all(db, `SELECT * FROM "AssetCategory"`),
    liabilities: (await all(db, `SELECT * FROM "Liability"`)).map((row) => mapDates(row, ["dueDate", "dateRecorded", "createdAt", "updatedAt"])),
    todos: (await all(db, `SELECT * FROM "Todo"`)).map((row) => mapTodo(row)),
    financialYears: (await all(db, `SELECT * FROM "FinancialYear"`)).map((row) => mapDates(row, ["startDate", "endDate", "closedAt", "createdAt"])),
    settings: await all(db, `SELECT * FROM "Setting" WHERE id NOT LIKE 'ratelimit:%'`),
  };
}

export function backupJsonResponse(dump) {
  return new Response(JSON.stringify(dump, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="bmrc-backup-${day(new Date())}.json"`,
      "Cache-Control": "no-store",
    },
  });
}

function assetPathsFromHtml(html) {
  const paths = new Set();
  const re = /(?:src|href)=["']([^"']+)["']/gi;
  let match;
  while ((match = re.exec(html))) {
    const raw = match[1];
    if (raw.startsWith("http") || raw.startsWith("data:") || raw.startsWith("#") || raw.startsWith("mailto:")) continue;
    const path = raw.startsWith("/") ? raw.split("?")[0] : `/${raw.split("?")[0]}`;
    if (!path.startsWith("/api/") && !path.startsWith("/receipts/")) paths.add(path);
  }
  return [...paths];
}

async function collectStaticAssets(env) {
  const files = {};
  if (!env.ASSETS) return files;

  const queue = ["/", "/index.html"];
  const seen = new Set();

  while (queue.length) {
    const pathname = queue.shift();
    if (seen.has(pathname)) continue;
    seen.add(pathname);

    const fetchPath = pathname === "/" ? "/index.html" : pathname;
    const res = await env.ASSETS.fetch(new Request(`https://assets.local${fetchPath}`));
    if (!res.ok) continue;

    const bytes = new Uint8Array(await res.arrayBuffer());
    const zipPath = pathname === "/" ? "static/index.html" : `static${pathname}`;
    files[zipPath] = bytes;

    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("html")) {
      const html = new TextDecoder().decode(bytes);
      for (const p of assetPathsFromHtml(html)) {
        if (!seen.has(p)) queue.push(p);
      }
    }
  }

  return files;
}

async function collectReceiptFiles(env, db, all) {
  const files = {};
  if (!env.RECEIPTS) return files;

  const rows = await all(db, `SELECT DISTINCT receiptPath FROM "Transaction" WHERE receiptPath IS NOT NULL AND receiptPath != ''`);
  for (const row of rows) {
    const key = String(row.receiptPath).replace(/^\/receipts\//, "");
    if (!key) continue;
    const object = await env.RECEIPTS.get(key);
    if (!object) continue;
    files[`receipts/${key}`] = new Uint8Array(await object.arrayBuffer());
  }
  return files;
}

export async function backupZipResponse(env, db, all) {
  const dump = await buildBackupDump(db, all);
  const staticFiles = await collectStaticAssets(env);
  const receiptFiles = await collectReceiptFiles(env, db, all);

  const manifest = {
    exportedAt: dump.exportedAt,
    format: BACKUP_FORMAT,
    includes: {
      database: true,
      static: Object.keys(staticFiles).length > 0,
      receipts: Object.keys(receiptFiles).length > 0,
    },
    staticPaths: Object.keys(staticFiles),
    receiptPaths: Object.keys(receiptFiles),
  };

  const entries = {
    "database.json": strToU8(JSON.stringify(dump, null, 2)),
    "manifest.json": strToU8(JSON.stringify(manifest, null, 2)),
    "README.txt": strToU8(
      [
        "BMRC Treasurer full backup",
        `Exported: ${dump.exportedAt}`,
        "",
        "Contents:",
        "  database.json  — full D1 export (accounts, transactions, members, etc.)",
        "  static/        — deployed SPA assets (HTML, JS, CSS) when available",
        "  receipts/      — uploaded receipt images when R2 is configured",
        "  manifest.json  — inventory of this archive",
        "",
        "JSON-only backup is also available at GET /api/backup",
      ].join("\n")
    ),
    ...staticFiles,
    ...receiptFiles,
  };

  const zipped = zipSync(entries, { level: 6 });
  return new Response(zipped, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="bmrc-full-backup-${day(new Date())}.zip"`,
      "Cache-Control": "no-store",
    },
  });
}