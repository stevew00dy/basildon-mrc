import {
  ensureDefaultCategories,
  ensureFinancialYearsInitialized,
  ensureTreasurerMigrations,
} from "./financialYear.js";

/** Bump when seed/migration logic changes so production runs it once, not every API call. */
export const TREASURER_SCHEMA_VERSION = 5;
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

const BUILDING_RENT_CODE = "7000";
const BUILDING_RENT_NAME = "OVERHEADS-Building Rent";

async function consolidateBuildingRentCategory(db, run, first, all) {
  const rentRows = await all(
    db,
    `SELECT id, code, name FROM "Category"
     WHERE name LIKE '%Building Rent%'
        OR code IN ('700', '7000', '7200')`,
  );
  if (!rentRows.length) return;

  let keep =
    rentRows.find((r) => r.code === BUILDING_RENT_CODE) ||
    rentRows.find((r) => String(r.name).includes("Building Rent")) ||
    rentRows[0];

  await run(
    db,
    `UPDATE "Category" SET code = ?, name = ?, type = 'expense', parentGroup = 'OVERHEADS' WHERE id = ?`,
    [BUILDING_RENT_CODE, BUILDING_RENT_NAME, keep.id],
  );

  for (const row of rentRows) {
    if (row.id === keep.id) continue;
    await run(db, `UPDATE "Transaction" SET categoryId = ? WHERE categoryId = ?`, [keep.id, row.id]);
    await run(db, `DELETE FROM "Category" WHERE id = ?`, [row.id]);
  }

  const stray700 = await all(db, `SELECT id FROM "Category" WHERE code = '700'`);
  for (const row of stray700) {
    if (row.id === keep.id) continue;
    await run(db, `DELETE FROM "Category" WHERE id = ?`, [row.id]);
  }
}

async function cleanupCategoryChartOrder(db, run, first, all) {
  await consolidateBuildingRentCategory(db, run, first, all);

  for (const type of ["income", "expense"]) {
    const rows = await all(db, `SELECT id, code, name FROM "Category" WHERE type = ?`, [type]);
    rows.sort((a, b) => {
      const na = parseInt(String(a.code), 10);
      const nb = parseInt(String(b.code), 10);
      const ca = Number.isFinite(na) ? na : Number.MAX_SAFE_INTEGER;
      const cb = Number.isFinite(nb) ? nb : Number.MAX_SAFE_INTEGER;
      if (ca !== cb) return ca - cb;
      return String(a.name).localeCompare(String(b.name));
    });
    for (let i = 0; i < rows.length; i++) {
      await run(db, `UPDATE "Category" SET sortOrder = ? WHERE id = ?`, [i + 1, rows[i].id]);
    }
  }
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
  await cleanupCategoryChartOrder(db, run, first, all);
  await writeSchemaVersion(db, run, TREASURER_SCHEMA_VERSION);
  isolateSchemaVersion = TREASURER_SCHEMA_VERSION;
}