import {
  ensureDefaultCategories,
  ensureFinancialYearsInitialized,
  ensureTreasurerMigrations,
} from "./financialYear.js";

/** Bump when seed/migration logic changes so production runs it once, not every API call. */
export const TREASURER_SCHEMA_VERSION = 3;
const VERSION_SETTING_ID = "treasurerSchemaVersion";

/** Per-isolate fast path after DB reports current schema. */
let isolateSchemaVersion = null;

async function readSchemaVersion(db, first) {
  const row = await first(db, `SELECT value FROM "Setting" WHERE id = ?`, [VERSION_SETTING_ID]);
  const n = row?.value != null ? parseInt(String(row.value), 10) : 0;
  return Number.isFinite(n) ? n : 0;
}

async function writeSchemaVersion(db, run, version) {
  await run(
    db,
    `INSERT INTO "Setting" (id, key, value) VALUES (?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET value = excluded.value`,
    [VERSION_SETTING_ID, VERSION_SETTING_ID, String(version)],
  );
}

async function ensureIndexes(db, run) {
  await run(db, `CREATE INDEX IF NOT EXISTS idx_category_code ON "Category" (code)`);
  await run(db, `CREATE INDEX IF NOT EXISTS idx_category_type_sort ON "Category" (type, sortOrder)`);
  await run(db, `CREATE INDEX IF NOT EXISTS idx_transaction_financial_year ON "Transaction" (financialYearId)`);
  await run(db, `CREATE INDEX IF NOT EXISTS idx_transaction_date ON "Transaction" (date)`);
  await run(db, `CREATE INDEX IF NOT EXISTS idx_transaction_year_date ON "Transaction" (financialYearId, date)`);
}

/**
 * Runs heavyweight migrations once per schema version (not on every /api/* request).
 */
export async function ensureTreasurerReady(db, run, first, all, { incomeCategories, expenseCategories }) {
  if (isolateSchemaVersion !== null && isolateSchemaVersion >= TREASURER_SCHEMA_VERSION) {
    return;
  }

  const dbVersion = await readSchemaVersion(db, first);
  if (dbVersion >= TREASURER_SCHEMA_VERSION) {
    isolateSchemaVersion = dbVersion;
    return;
  }

  await ensureTreasurerMigrations(db, run, first);
  await ensureIndexes(db, run);
  await ensureDefaultCategories(db, run, first, incomeCategories, expenseCategories);
  await ensureFinancialYearsInitialized(db, run, first, all);
  await writeSchemaVersion(db, run, TREASURER_SCHEMA_VERSION);
  isolateSchemaVersion = TREASURER_SCHEMA_VERSION;
}