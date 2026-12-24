import { day, isoDate } from "./period.js";
import { mapDates, newId, nowIso } from "./util.js";

const SETTING_ACTIVE_YEAR = "activeFinancialYearId";

export const BUILDING_RENT_CATEGORY = {
  name: "OVERHEADS-Building Rent",
  code: "7000",
  type: "expense",
  parentGroup: "OVERHEADS",
};

export async function ensureTreasurerMigrations(db, run, first) {
  await run(
    db,
    `CREATE TABLE IF NOT EXISTS "FinancialYear" (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      startDate TEXT NOT NULL,
      endDate TEXT,
      status TEXT NOT NULL DEFAULT 'open',
      closedAt TEXT,
      summaryJson TEXT,
      createdAt TEXT NOT NULL
    )`,
  );

  const cols = await allRows(db, `SELECT name FROM pragma_table_info('Transaction')`);
  const hasFinancialYearId = cols.some((c) => c.name === "financialYearId");
  if (!hasFinancialYearId) {
    try {
      await run(db, `ALTER TABLE "Transaction" ADD COLUMN financialYearId TEXT`);
    } catch (e) {
      const msg = String(e?.message || e);
      if (!/duplicate column name/i.test(msg)) throw e;
    }
  }
}

async function allRows(db, sql, binds = []) {
  const stmt = db.prepare(sql);
  const result = binds.length ? await stmt.bind(...binds).all() : await stmt.all();
  return result.results || [];
}

export async function ensureDefaultCategories(db, run, first, incomeCategories, expenseCategories) {
  const templates = [...incomeCategories, ...expenseCategories];
  if (!templates.some((c) => c.code === BUILDING_RENT_CATEGORY.code)) {
    templates.push(BUILDING_RENT_CATEGORY);
  }
  for (const c of templates) {
    if (!c.code) continue;
    const existing = await first(db, `SELECT id, sortOrder FROM "Category" WHERE code = ?`, [c.code]);
    if (!existing) {
      await run(
        db,
        `INSERT INTO "Category" (id, name, code, type, parentGroup, sortOrder) VALUES (?, ?, ?, ?, ?, ?)`,
        [newId(), c.name, c.code, c.type, c.parentGroup, c.sortOrder],
      );
    } else if (existing.sortOrder !== c.sortOrder) {
      await run(db, `UPDATE "Category" SET sortOrder = ? WHERE code = ?`, [c.sortOrder, c.code]);
    }
  }
}

function calendarYearBounds(year) {
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31, 23, 59, 59, 999);
  return { start, end };
}

export function mapFinancialYear(row) {
  if (!row) return null;
  let summary = null;
  if (row.summaryJson) {
    try {
      summary = JSON.parse(row.summaryJson);
    } catch {
      summary = null;
    }
  }
  return {
    ...mapDates(row, ["startDate", "endDate", "closedAt", "createdAt"]),
    summary,
  };
}

async function setActiveYearId(db, run, yearId) {
  await run(
    db,
    `INSERT INTO "Setting" (id, key, value) VALUES (?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET value = excluded.value`,
    [SETTING_ACTIVE_YEAR, SETTING_ACTIVE_YEAR, yearId],
  );
}

export async function getActiveFinancialYearId(db, first) {
  const row = await first(db, `SELECT value FROM "Setting" WHERE id = ?`, [SETTING_ACTIVE_YEAR]);
  return row?.value || null;
}

export async function getFinancialYear(db, first, id) {
  return mapFinancialYear(await first(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [id]));
}

export async function listFinancialYears(db, all) {
  const rows = await all(db, `SELECT * FROM "FinancialYear" ORDER BY startDate DESC`);
  return rows.map(mapFinancialYear);
}

async function computeYearSummary(db, all, yearId, startIso, endIso) {
  const transactions = await all(
    db,
    `SELECT t.amount, t.type, c.name AS catName, c.code AS catCode
     FROM "Transaction" t
     LEFT JOIN "Category" c ON c.id = t.categoryId
     WHERE t.financialYearId = ? AND t.type IN ('income', 'expense')`,
    [yearId],
  );
  let incomeTotal = 0;
  let expenseTotal = 0;
  const byCategory = {};
  for (const t of transactions) {
    const key = t.catCode || t.catName || "other";
    if (!byCategory[key]) byCategory[key] = { name: t.catName || "Other", code: t.catCode || null, income: 0, expense: 0 };
    if (t.amount > 0) {
      incomeTotal += t.amount;
      byCategory[key].income += t.amount;
    } else {
      expenseTotal += Math.abs(t.amount);
      byCategory[key].expense += Math.abs(t.amount);
    }
  }
  const accounts = await all(db, `SELECT name, currentBalance FROM "Account" ORDER BY name ASC`);
  return {
    incomeTotal,
    expenseTotal,
    netSurplus: incomeTotal - expenseTotal,
    transactionCount: transactions.length,
    byCategory: Object.values(byCategory).sort((a, b) => b.income + b.expense - (a.income + a.expense)),
    accountBalances: accounts.map((a) => ({ name: a.name, balance: a.currentBalance })),
    period: { start: day(startIso), end: day(endIso) },
  };
}

async function findOrCreateYearForCalendar(db, run, first, all, calendarYear, nowYear) {
  const { start, end } = calendarYearBounds(calendarYear);
  const startIso = start.toISOString();
  let row = await first(db, `SELECT * FROM "FinancialYear" WHERE label = ?`, [String(calendarYear)]);
  if (row) return row;

  const status = calendarYear < nowYear ? "closed" : "open";
  const id = newId();
  const endIso = status === "closed" ? end.toISOString() : null;
  row = {
    id,
    label: String(calendarYear),
    startDate: startIso,
    endDate: endIso,
    status,
    closedAt: status === "closed" ? endIso : null,
    summaryJson: null,
    createdAt: nowIso(),
  };
  await run(
    db,
    `INSERT INTO "FinancialYear" (id, label, startDate, endDate, status, closedAt, summaryJson, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [row.id, row.label, row.startDate, row.endDate, row.status, row.closedAt, row.summaryJson, row.createdAt],
  );
  if (status === "closed") {
    const summary = await computeYearSummary(db, all, id, startIso, endIso);
    await run(db, `UPDATE "FinancialYear" SET summaryJson = ? WHERE id = ?`, [JSON.stringify(summary), id]);
  }
  return row;
}

export async function ensureFinancialYearsInitialized(db, run, first, all) {
  const nowYear = new Date().getFullYear();
  const yearsWithTx = await all(
    db,
    `SELECT DISTINCT CAST(strftime('%Y', date) AS INTEGER) AS y FROM "Transaction" WHERE date IS NOT NULL`,
  );
  const calendarYears = new Set([nowYear]);
  for (const row of yearsWithTx) {
    if (row.y) calendarYears.add(Number(row.y));
  }

  for (const y of [...calendarYears].sort((a, b) => a - b)) {
    await findOrCreateYearForCalendar(db, run, first, all, y, nowYear);
  }

  const open = await first(db, `SELECT * FROM "FinancialYear" WHERE status = 'open' ORDER BY startDate DESC LIMIT 1`);
  if (!open) {
    const created = await findOrCreateYearForCalendar(db, run, first, all, nowYear, nowYear);
    await run(db, `UPDATE "FinancialYear" SET status = 'open', endDate = NULL, closedAt = NULL WHERE id = ?`, [created.id]);
    await setActiveYearId(db, run, created.id);
  } else {
    const activeId = await getActiveFinancialYearId(db, first);
    if (!activeId) await setActiveYearId(db, run, open.id);
  }

  const years = await all(db, `SELECT * FROM "FinancialYear"`);
  const byLabel = Object.fromEntries(years.map((y) => [y.label, y]));
  await run(
    db,
    `UPDATE "Transaction"
     SET financialYearId = (
       SELECT fy.id FROM "FinancialYear" fy
       WHERE fy.label = CAST(strftime('%Y', "Transaction".date) AS TEXT)
       LIMIT 1
     )
     WHERE (financialYearId IS NULL OR financialYearId = '')
       AND date IS NOT NULL
       AND EXISTS (
         SELECT 1 FROM "FinancialYear" fy
         WHERE fy.label = CAST(strftime('%Y', "Transaction".date) AS TEXT)
       )`,
  );

}

export async function resolveReportWindow(db, first, url, parsePeriodFn) {
  const financialYearId = url.searchParams.get("financialYearId");
  if (financialYearId) {
    const year = await getFinancialYear(db, first, financialYearId);
    if (!year) return { error: "Unknown financial year", status: 404 };
    const start = new Date(year.startDate);
    const end = year.endDate ? new Date(year.endDate) : new Date();
    return { start, end, financialYear: year };
  }
  const { start, end } = parsePeriodFn(url);
  return { start, end, financialYear: null };
}

export async function assertFinancialYearOpen(db, first, yearId) {
  const year = await first(db, `SELECT status FROM "FinancialYear" WHERE id = ?`, [yearId]);
  if (!year) return "Unknown financial year";
  if (year.status !== "open") return "That financial year is closed. Reopen it or choose another active year to add or change entries.";
  return null;
}

/** Active year from settings (treasurer’s choice). Falls back to newest open year only when unset. */
export async function requireActiveYearId(db, first) {
  const id = await getActiveFinancialYearId(db, first);
  if (id) {
    const year = await first(db, `SELECT id FROM "FinancialYear" WHERE id = ?`, [id]);
    if (year) return id;
  }
  const open = await first(db, `SELECT id FROM "FinancialYear" WHERE status = 'open' ORDER BY startDate DESC LIMIT 1`);
  return open?.id || null;
}

export async function setActiveFinancialYear(db, run, first, yearId) {
  const year = await first(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [yearId]);
  if (!year) return { error: "Not found", status: 404 };
  await setActiveYearId(db, run, yearId);
  return { active: mapFinancialYear(year), activeFinancialYearId: yearId };
}

export async function reopenFinancialYear(db, run, first, yearId) {
  const year = await first(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [yearId]);
  if (!year) return { error: "Not found", status: 404 };
  if (year.status === "open") return { error: "Year is already open", status: 400 };
  await run(
    db,
    `UPDATE "FinancialYear" SET status = 'open', closedAt = NULL WHERE id = ?`,
    [yearId],
  );
  return { year: mapFinancialYear(await first(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [yearId])) };
}

export async function closeFinancialYear(db, run, first, all, yearId, body = {}) {
  const year = await first(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [yearId]);
  if (!year) return { error: "Not found", status: 404 };
  if (year.status !== "open") return { error: "Year is already closed", status: 400 };

  const end = body.endDate ? new Date(body.endDate) : new Date();
  if (Number.isNaN(end.getTime())) return { error: "Invalid endDate", status: 400 };
  const endIso = isoDate(end);

  const summary = await computeYearSummary(db, all, yearId, year.startDate, endIso);
  await run(
    db,
    `UPDATE "FinancialYear" SET status = 'closed', endDate = ?, closedAt = ?, summaryJson = ? WHERE id = ?`,
    [endIso, nowIso(), JSON.stringify(summary), yearId],
  );

  const nextLabel = String(parseInt(year.label, 10) + 1);
  const nextStart = new Date(end);
  nextStart.setDate(nextStart.getDate() + 1);
  nextStart.setHours(0, 0, 0, 0);
  const newId_ = newId();
  await run(
    db,
    `INSERT INTO "FinancialYear" (id, label, startDate, endDate, status, closedAt, summaryJson, createdAt)
     VALUES (?, ?, ?, ?, 'open', NULL, NULL, ?)`,
    [newId_, nextLabel, nextStart.toISOString(), null, nowIso()],
  );
  await setActiveYearId(db, run, newId_);

  return {
    closed: mapFinancialYear(await first(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [yearId])),
    opened: mapFinancialYear(await first(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [newId_])),
  };
}

export async function accountantYearsTable(db, all) {
  const years = await listFinancialYears(db, all);
  return years.map((y) => ({
    id: y.id,
    label: y.label,
    status: y.status,
    startDate: day(y.startDate),
    endDate: y.endDate ? day(y.endDate) : null,
    closedAt: y.closedAt ? day(y.closedAt) : null,
    incomeTotal: y.summary?.incomeTotal ?? null,
    expenseTotal: y.summary?.expenseTotal ?? null,
    netSurplus: y.summary?.netSurplus ?? null,
    transactionCount: y.summary?.transactionCount ?? null,
  }));
}