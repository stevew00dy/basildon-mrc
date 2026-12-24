import { backupJsonResponse, backupZipResponse, buildBackupDump } from "./backup.js";
import {
  accountantYearsTable,
  assertFinancialYearOpen,
  closeFinancialYear,
  ensureDefaultCategories,
  getActiveFinancialYearId,
  getFinancialYear,
  listFinancialYears,
  reopenFinancialYear,
  requireActiveYearId,
  resolveReportWindow,
  setActiveFinancialYear,
} from "./financialYear.js";
import { csvResponse, money, pdfResponse } from "./pdf.js";
import { clientIp, consumeRateLimit, rateLimitResponse } from "./security.js";
import { ensureTreasurerReady } from "./migrations.js";
import { day, isoDate, parsePeriod } from "./period.js";
import {
  asBool,
  error,
  json,
  mapDates,
  mapMember,
  mapTodo,
  newId,
  nowIso,
  readBody,
  sortCategoriesByNumericCode,
} from "./util.js";

function sortSeedCategories(categories) {
  return [...categories]
    .sort((a, b) => Number(a.code) - Number(b.code))
    .map((c, index) => ({ ...c, sortOrder: index + 1 }));
}

const incomeCategories = sortSeedCategories([
  { name: "REVENUES-Food and Drink Sales", code: "4005", type: "income", parentGroup: "REVENUES" },
  { name: "REVENUES-Clothing Sales", code: "4015", type: "income", parentGroup: "REVENUES" },
  { name: "REVENUES-Equipment Sales", code: "4020", type: "income", parentGroup: "REVENUES" },
  { name: "REVENUES-Ticket Sales", code: "4025", type: "income", parentGroup: "REVENUES" },
  { name: "OTHER INCOME-Miscellaneous Donations", code: "4105", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Gift Aid Donations", code: "4115", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Tax Reclaimed on Gift Aid", code: "4120", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Bank Interest", code: "4125", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Donations Rec'd for Charitable Causes", code: "4130", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Cash Back Rec'd", code: "4135", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Income from Assets sold", code: "4136", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Misc. Receipts", code: "4140", type: "income", parentGroup: "OTHER INCOME" },
  { name: "FUNDRAISING INCOME-Entrance Fees / Ticket Sales", code: "4305", type: "income", parentGroup: "FUNDRAISING INCOME" },
  { name: "FUNDRAISING INCOME-Raffle Ticket Sales", code: "4310", type: "income", parentGroup: "FUNDRAISING INCOME" },
  { name: "FUNDRAISING INCOME-General Event Sales", code: "4315", type: "income", parentGroup: "FUNDRAISING INCOME" },
  { name: "FUNDRAISING INCOME-Misc Event Income", code: "4320", type: "income", parentGroup: "FUNDRAISING INCOME" },
  { name: "MEMBERSHIP INCOME-Membership Fees", code: "5001", type: "income", parentGroup: "MEMBERSHIP INCOME" },
  { name: "SPONSORSHIP INCOME-Advertising Income", code: "5101", type: "income", parentGroup: "SPONSORSHIP INCOME" },
  { name: "SPONSORSHIP INCOME-Sponsorship", code: "5102", type: "income", parentGroup: "SPONSORSHIP INCOME" },
]);
const expenseCategories = sortSeedCategories([
  { name: "OVERHEADS-Building Rent", code: "7000", type: "expense", parentGroup: "OVERHEADS" },
  { name: "COST OF SALES-Food and Drink Expenses", code: "7001", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-License Costs", code: "7002", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Event Hire and Rental Costs", code: "7003", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-General Program/Event Expenses", code: "7004", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Payments to 3rd Parties", code: "7008", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Purchase of Equipment for Resale", code: "7009", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Purchase of Clothing for Resale", code: "7010", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Fundraising Costs", code: "7011", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Bar Expenses", code: "7012", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Other Costs", code: "7013", type: "expense", parentGroup: "COST OF SALES" },
  { name: "OVERHEADS-Postage", code: "7201", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Heat and Light", code: "7202", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Professional Fees", code: "7203", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Printing & Stationary", code: "7204", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Repair & Maintenance", code: "7205", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Insurance Costs", code: "7206", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Bank Charges & Expenses", code: "7207", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Audit Fees", code: "7208", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Electricity Costs", code: "7209", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Gas Costs", code: "7210", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Water Rates", code: "7211", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Salaries", code: "7212", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Telephone Costs", code: "7213", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Travel and Accommodation", code: "7214", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Bad Debts", code: "7215", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Computer Expenses", code: "7216", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Maintenance of Clubhouse", code: "7217", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Maintenance of Fields and Tractor", code: "7218", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Photocopier Lease Payment", code: "7219", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Purchase of Clothing (not for resale)", code: "7220", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Purchase of Equipment (not for resale)", code: "7221", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Council Tax / Rates", code: "7222", type: "expense", parentGroup: "OVERHEADS" },
]);
const assetCategories = [
  { name: "Layout", sortOrder: 1 }, { name: "Rolling stock", sortOrder: 2 },
  { name: "Buildings / scenery", sortOrder: 3 }, { name: "Tools / equipment", sortOrder: 4 },
  { name: "IT", sortOrder: 5 }, { name: "Furniture", sortOrder: 6 }, { name: "Other", sortOrder: 7 },
];
const membershipTypes = [
  { name: "Full", renewalPeriodMonths: 3, feeAmount: 45 },
  { name: "Junior", renewalPeriodMonths: 12, feeAmount: 0 },
];

async function all(db, sql, binds = []) {
  const stmt = db.prepare(sql);
  const result = binds.length ? await stmt.bind(...binds).all() : await stmt.all();
  return result.results || [];
}

async function first(db, sql, binds = []) {
  const stmt = db.prepare(sql);
  return binds.length ? stmt.bind(...binds).first() : stmt.first();
}

async function run(db, sql, binds = []) {
  const stmt = db.prepare(sql);
  return binds.length ? stmt.bind(...binds).run() : stmt.run();
}

async function membershipTypeMap(db) {
  const rows = await all(db, `SELECT * FROM "MembershipType"`);
  return Object.fromEntries(rows.map((row) => [row.id, row]));
}

async function categoryMap(db) {
  const rows = await all(db, `SELECT * FROM "Category"`);
  return Object.fromEntries(rows.map((row) => [row.id, row]));
}

async function accountMap(db) {
  const rows = await all(db, `SELECT * FROM "Account"`);
  return Object.fromEntries(rows.map((row) => [row.id, row]));
}

async function memberNameMap(db) {
  const rows = await all(db, `SELECT id, name FROM "Member"`);
  return Object.fromEntries(rows.map((row) => [row.id, { id: row.id, name: row.name }]));
}

function csvEscape(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function ageFromDob(dobValue) {
  if (!dobValue) return null;
  const dob = new Date(dobValue);
  if (isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const mth = today.getMonth() - dob.getMonth();
  if (mth < 0 || (mth === 0 && today.getDate() < dob.getDate())) age--;
  return age;
}

async function saveReceipt(env, file) {
  if (!file || !env.RECEIPTS) return null;
  const ext = (file.name && file.name.includes(".")) ? file.name.slice(file.name.lastIndexOf(".")) : ".jpg";
  const key = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  await env.RECEIPTS.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type || "application/octet-stream" },
  });
  return `/receipts/${key}`;
}

async function transactionYearGuard(db, first, financialYearId) {
  if (!financialYearId) return null;
  return assertFinancialYearOpen(db, first, financialYearId);
}

export async function handleApi(request, env, url) {
  const db = env.DB;
  const path = url.pathname;
  const method = request.method;

  try {
    await ensureTreasurerReady(db, run, first, all, { incomeCategories, expenseCategories });

    if (path === "/api/accounts" && method === "GET") {
      return json((await all(db, `SELECT * FROM "Account" ORDER BY name ASC`)).map((row) => mapDates(row, ["createdAt", "updatedAt"])));
    }
    if (path === "/api/accounts" && method === "POST") {
      const { body } = await readBody(request);
      const opening = Number(body.openingBalance) || 0;
      const row = {
        id: newId(),
        name: body.name || "Account",
        openingBalance: opening,
        currentBalance: opening,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      await run(db, `INSERT INTO "Account" (id, name, openingBalance, currentBalance, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)`, [row.id, row.name, row.openingBalance, row.currentBalance, row.createdAt, row.updatedAt]);
      return json(row);
    }
    if (path.startsWith("/api/accounts/") && method === "PATCH") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      await run(db, `UPDATE "Account" SET name = COALESCE(?, name), currentBalance = COALESCE(?, currentBalance), updatedAt = ? WHERE id = ?`, [body.name ?? null, body.currentBalance ?? null, nowIso(), id]);
      return json(mapDates(await first(db, `SELECT * FROM "Account" WHERE id = ?`, [id]), ["createdAt", "updatedAt"]));
    }

    if (path === "/api/categories" && method === "GET") {
      const type = url.searchParams.get("type");
      const rows = type
        ? await all(db, `SELECT * FROM "Category" WHERE type = ?`, [type])
        : await all(db, `SELECT * FROM "Category"`);
      const sorted = sortCategoriesByNumericCode(rows, { groupByType: !type });
      return json(sorted);
    }
    if (path === "/api/categories" && method === "POST") {
      const { body } = await readBody(request);
      if (!body.name || !body.type) return error("name and type required", 400);
      const max = await first(db, `SELECT MAX(sortOrder) AS n FROM "Category" WHERE type = ?`, [body.type]);
      const row = {
        id: newId(),
        name: body.name,
        code: body.code || null,
        type: body.type,
        parentGroup: body.parentGroup || (body.type === "income" ? "Income" : "Expenditure"),
        sortOrder: (max?.n ?? 0) + 1,
      };
      await run(db, `INSERT INTO "Category" (id, name, code, type, parentGroup, sortOrder) VALUES (?, ?, ?, ?, ?, ?)`, [row.id, row.name, row.code, row.type, row.parentGroup, row.sortOrder]);
      return json(row);
    }

    if (path === "/api/transactions" && method === "GET") {
      const limit = url.searchParams.get("limit");
      const type = url.searchParams.get("type");
      const accountId = url.searchParams.get("accountId");
      const financialYearId =
        url.searchParams.get("financialYearId") ||
        url.searchParams.get("yearId") ||
        (url.searchParams.get("allYears") === "true" ? null : await requireActiveYearId(db, first));
      let sql = `SELECT * FROM "Transaction" WHERE 1=1`;
      const binds = [];
      if (financialYearId) {
        sql += ` AND financialYearId = ?`;
        binds.push(financialYearId);
      }
      if (type) { sql += ` AND type = ?`; binds.push(type); }
      if (accountId) { sql += ` AND (accountId = ? OR fromAccountId = ? OR toAccountId = ?)`; binds.push(accountId, accountId, accountId); }
      sql += ` ORDER BY date DESC`;
      if (limit) { sql += ` LIMIT ?`; binds.push(parseInt(limit, 10)); }
      const rows = await all(db, sql, binds);
      const cats = await categoryMap(db);
      const accounts = await accountMap(db);
      const members = await memberNameMap(db);
      return json(rows.map((tx) => ({
        ...mapDates(tx, ["date", "createdAt", "updatedAt"]),
        category: tx.categoryId ? cats[tx.categoryId] || null : null,
        account: tx.accountId ? accounts[tx.accountId] || null : null,
        member: tx.memberId ? members[tx.memberId] || null : null,
      })));
    }
    if (path === "/api/transactions" && method === "POST") {
      const { body, receipt } = await readBody(request);
      const activeYearId = await requireActiveYearId(db, first);
      if (!activeYearId) return error("No open financial year", 400);
      const yearError = await assertFinancialYearOpen(db, first, activeYearId);
      if (yearError) return error(yearError, 400);
      const type = body.type || "income";
      const amount = Math.abs(Number(body.amount));
      const receiptPath = (await saveReceipt(env, receipt)) || body.receiptPath || null;
      if (type === "transfer") {
        await run(db, `UPDATE "Account" SET currentBalance = currentBalance - ?, updatedAt = ? WHERE id = ?`, [amount, nowIso(), body.fromAccountId]);
        await run(db, `UPDATE "Account" SET currentBalance = currentBalance + ?, updatedAt = ? WHERE id = ?`, [amount, nowIso(), body.toAccountId]);
        const tx = {
          id: newId(),
          date: isoDate(body.date || Date.now()),
          amount,
          description: body.description || "Transfer",
          type: "transfer",
          fromAccountId: body.fromAccountId,
          toAccountId: body.toAccountId,
          financialYearId: activeYearId,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        await run(db, `INSERT INTO "Transaction" (id, date, amount, description, type, fromAccountId, toAccountId, financialYearId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [tx.id, tx.date, tx.amount, tx.description, tx.type, tx.fromAccountId, tx.toAccountId, tx.financialYearId, tx.createdAt, tx.updatedAt]);
        return json(tx);
      }
      if (!body.accountId) return error("accountId required", 400);
      const signedAmount = type === "income" ? amount : -amount;
      await run(db, `UPDATE "Account" SET currentBalance = currentBalance + ?, updatedAt = ? WHERE id = ?`, [signedAmount, nowIso(), body.accountId]);
      const tx = {
        id: newId(),
        date: isoDate(body.date || Date.now()),
        amount: signedAmount,
        description: body.description || null,
        type,
        paymentMethod: body.paymentMethod || null,
        receiptPath,
        categoryId: body.categoryId || null,
        accountId: body.accountId,
        memberId: body.memberId || null,
        financialYearId: activeYearId,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      await run(db, `INSERT INTO "Transaction" (id, date, amount, description, type, paymentMethod, receiptPath, categoryId, accountId, memberId, financialYearId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [tx.id, tx.date, tx.amount, tx.description, tx.type, tx.paymentMethod, tx.receiptPath, tx.categoryId, tx.accountId, tx.memberId, tx.financialYearId, tx.createdAt, tx.updatedAt]);
      if (body.memberId && type === "income") {
        await run(db, `INSERT INTO "MemberPayment" (id, memberId, transactionId, periodStart, periodEnd) VALUES (?, ?, ?, ?, ?)`, [newId(), body.memberId, tx.id, tx.date, tx.date]);
      }
      const cats = await categoryMap(db);
      const accounts = await accountMap(db);
      const members = await memberNameMap(db);
      return json({
        ...tx,
        category: tx.categoryId ? cats[tx.categoryId] || null : null,
        account: accounts[tx.accountId] || null,
        member: tx.memberId ? members[tx.memberId] || null : null,
      });
    }
    if (path.startsWith("/api/transactions/") && method === "PATCH") {
      const id = path.split("/")[3];
      const existing = await first(db, `SELECT * FROM "Transaction" WHERE id = ?`, [id]);
      if (!existing) return error("Not found", 404);
      const guard = await transactionYearGuard(db, first, existing.financialYearId);
      if (guard) return error(guard, 400);
      const { body, receipt } = await readBody(request);
      const receiptPath = (await saveReceipt(env, receipt)) || body.receiptPath || existing.receiptPath;
      const date = body.date ? isoDate(body.date) : existing.date;
      const amount = body.amount !== undefined ? Number(body.amount) : existing.amount;
      await run(
        db,
        `UPDATE "Transaction" SET date = ?, amount = ?, description = ?, paymentMethod = ?, receiptPath = ?, categoryId = ?, memberId = ?, updatedAt = ? WHERE id = ?`,
        [date, amount, body.description ?? existing.description, body.paymentMethod ?? existing.paymentMethod, receiptPath, body.categoryId ?? existing.categoryId, body.memberId ?? existing.memberId, nowIso(), id]
      );
      return json(await first(db, `SELECT * FROM "Transaction" WHERE id = ?`, [id]));
    }
    if (path.startsWith("/api/transactions/") && method === "DELETE") {
      const id = path.split("/")[3];
      const tx = await first(db, `SELECT * FROM "Transaction" WHERE id = ?`, [id]);
      if (!tx) return error("Not found", 404);
      const guard = await transactionYearGuard(db, first, tx.financialYearId);
      if (guard) return error(guard, 400);
      if (tx.type === "transfer") {
        await run(db, `UPDATE "Account" SET currentBalance = currentBalance + ?, updatedAt = ? WHERE id = ?`, [tx.amount, nowIso(), tx.fromAccountId]);
        await run(db, `UPDATE "Account" SET currentBalance = currentBalance - ?, updatedAt = ? WHERE id = ?`, [tx.amount, nowIso(), tx.toAccountId]);
      } else if (tx.accountId) {
        await run(db, `UPDATE "Account" SET currentBalance = currentBalance - ?, updatedAt = ? WHERE id = ?`, [tx.amount, nowIso(), tx.accountId]);
      }
      await run(db, `DELETE FROM "MemberPayment" WHERE transactionId = ?`, [id]);
      await run(db, `DELETE FROM "Transaction" WHERE id = ?`, [id]);
      return json({ ok: true });
    }

    if (path === "/api/members/types" && method === "GET") {
      return json(await all(db, `SELECT * FROM "MembershipType" ORDER BY name ASC`));
    }
    if (path === "/api/members/types" && method === "POST") {
      const { body } = await readBody(request);
      if (!body.name) return error("name required", 400);
      const row = { id: newId(), name: String(body.name).trim(), renewalPeriodMonths: Number(body.renewalPeriodMonths) || 12, feeAmount: body.feeAmount != null ? Number(body.feeAmount) : null };
      await run(db, `INSERT INTO "MembershipType" (id, name, renewalPeriodMonths, feeAmount) VALUES (?, ?, ?, ?)`, [row.id, row.name, row.renewalPeriodMonths, row.feeAmount]);
      return json(row);
    }
    if (path === "/api/members/due-renewal" && method === "GET") {
      const endOfMonth = new Date();
      endOfMonth.setMonth(endOfMonth.getMonth() + 1);
      endOfMonth.setDate(0);
      const start = new Date();
      start.setDate(1);
      const rows = await all(db, `SELECT * FROM "Member" WHERE status = 'active' AND nextRenewalDate <= ? AND nextRenewalDate >= ? ORDER BY nextRenewalDate ASC`, [endOfMonth.toISOString(), start.toISOString()]);
      const types = await membershipTypeMap(db);
      return json(rows.map((row) => mapMember(row, types[row.membershipTypeId] || null)));
    }
    if (path === "/api/members" && method === "GET") {
      const status = url.searchParams.get("status");
      const search = url.searchParams.get("search");
      const trustees = url.searchParams.get("trustees");
      let sql = `SELECT * FROM "Member" WHERE 1=1`;
      const binds = [];
      if (status) { sql += ` AND status = ?`; binds.push(status); }
      if (trustees === "true" || trustees === "1") sql += ` AND isTrustee = 1`;
      if (search) { sql += ` AND (name LIKE ? OR email LIKE ?)`; binds.push(`%${search}%`, `%${search}%`); }
      sql += ` ORDER BY name ASC`;
      const rows = await all(db, sql, binds);
      const types = await membershipTypeMap(db);
      return json(rows.map((row) => mapMember(row, types[row.membershipTypeId] || null)));
    }
    if (path === "/api/members" && method === "POST") {
      const { body } = await readBody(request);
      const joinDate = isoDate(body.joinDate || Date.now());
      let nextRenewal = null;
      if (body.membershipTypeId) {
        const mt = await first(db, `SELECT * FROM "MembershipType" WHERE id = ?`, [body.membershipTypeId]);
        if (mt) {
          const d = new Date(joinDate);
          d.setMonth(d.getMonth() + mt.renewalPeriodMonths);
          nextRenewal = d.toISOString();
        }
      }
      const name = [body.firstName, body.lastName].filter(Boolean).join(" ") || body.name;
      const address = [body.street, body.postcode].filter(Boolean).join(", ") || body.address || null;
      const gauges = Array.isArray(body.gauges) ? JSON.stringify(body.gauges) : null;
      const skills = Array.isArray(body.skills) ? JSON.stringify(body.skills) : null;
      const id = newId();
      await run(
        db,
        `INSERT INTO "Member" (id, name, membershipNumber, firstName, lastName, email, phone, homePhone, mobilePhone, address, street, postcode, dateOfBirth, joinDate, leaveDate, status, role, isTrustee, isKeyholder, gauges, skills, constitutionReceived, experience, homeLayout, nextRenewalDate, notes, membershipTypeId, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, name, body.membershipNumber || null, body.firstName || null, body.lastName || null, body.email || null, body.phone || null, body.homePhone || null, body.mobilePhone || null, address, body.street || null, body.postcode || null, body.dateOfBirth ? isoDate(body.dateOfBirth) : null, joinDate, body.leaveDate ? isoDate(body.leaveDate) : null, body.status || "active", body.role || null, body.isTrustee === true ? 1 : 0, body.isKeyholder === true ? 1 : 0, gauges, skills, body.constitutionReceived ?? null, body.experience || null, body.homeLayout ?? null, nextRenewal, body.notes || null, body.membershipTypeId || null, nowIso(), nowIso()]
      );
      const types = await membershipTypeMap(db);
      const row = await first(db, `SELECT * FROM "Member" WHERE id = ?`, [id]);
      return json(mapMember(row, types[row.membershipTypeId] || null));
    }
    if (path.startsWith("/api/members/") && method === "GET") {
      const id = path.split("/")[3];
      const row = await first(db, `SELECT * FROM "Member" WHERE id = ?`, [id]);
      if (!row) return error("Not found", 404);
      const types = await membershipTypeMap(db);
      const transactions = (await all(db, `SELECT * FROM "Transaction" WHERE memberId = ? ORDER BY date DESC LIMIT 20`, [id])).map((tx) => mapDates(tx, ["date", "createdAt", "updatedAt"]));
      return json({ ...mapMember(row, types[row.membershipTypeId] || null), transactions });
    }
    if (path.startsWith("/api/members/") && method === "PATCH") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      const existing = await first(db, `SELECT * FROM "Member" WHERE id = ?`, [id]);
      if (!existing) return error("Not found", 404);
      const next = { ...existing };
      const allowed = ["name", "membershipNumber", "firstName", "lastName", "email", "phone", "homePhone", "mobilePhone", "address", "street", "postcode", "dateOfBirth", "joinDate", "leaveDate", "status", "role", "isTrustee", "isKeyholder", "membershipTypeId", "gauges", "skills", "constitutionReceived", "experience", "homeLayout", "notes", "nextRenewalDate"];
      for (const key of allowed) {
        if (body[key] === undefined) continue;
        if (key === "gauges" || key === "skills") next[key] = Array.isArray(body[key]) ? JSON.stringify(body[key]) : body[key];
        else if (key === "constitutionReceived" || key === "homeLayout") next[key] = body[key] === true ? 1 : body[key] === false ? 0 : null;
        else if (["joinDate", "dateOfBirth", "leaveDate", "nextRenewalDate"].includes(key)) next[key] = body[key] ? isoDate(body[key]) : null;
        else if (key === "isTrustee" || key === "isKeyholder") next[key] = body[key] === true ? 1 : 0;
        else next[key] = body[key];
      }
      if (body.firstName !== undefined || body.lastName !== undefined) {
        const name = [next.firstName, next.lastName].filter(Boolean).join(" ");
        if (name) next.name = name;
      }
      if (body.street !== undefined || body.postcode !== undefined) {
        next.address = [next.street, next.postcode].filter(Boolean).join(", ") || null;
      }
      next.updatedAt = nowIso();
      await run(
        db,
        `UPDATE "Member" SET name=?, membershipNumber=?, firstName=?, lastName=?, email=?, phone=?, homePhone=?, mobilePhone=?, address=?, street=?, postcode=?, dateOfBirth=?, joinDate=?, leaveDate=?, status=?, role=?, isTrustee=?, isKeyholder=?, membershipTypeId=?, gauges=?, skills=?, constitutionReceived=?, experience=?, homeLayout=?, notes=?, nextRenewalDate=?, updatedAt=? WHERE id=?`,
        [next.name, next.membershipNumber, next.firstName, next.lastName, next.email, next.phone, next.homePhone, next.mobilePhone, next.address, next.street, next.postcode, next.dateOfBirth, next.joinDate, next.leaveDate, next.status, next.role, next.isTrustee, next.isKeyholder, next.membershipTypeId, next.gauges, next.skills, next.constitutionReceived, next.experience, next.homeLayout, next.notes, next.nextRenewalDate, next.updatedAt, id]
      );
      const types = await membershipTypeMap(db);
      return json(mapMember(await first(db, `SELECT * FROM "Member" WHERE id = ?`, [id]), types[next.membershipTypeId] || null));
    }
    if (path.startsWith("/api/members/") && method === "DELETE") {
      const id = path.split("/")[3];
      await run(db, `DELETE FROM "MemberPayment" WHERE memberId = ?`, [id]);
      await run(db, `DELETE FROM "Member" WHERE id = ?`, [id]);
      return json({ ok: true });
    }

    if (path === "/api/assets/categories" && method === "GET") {
      return json(await all(db, `SELECT * FROM "AssetCategory" ORDER BY sortOrder ASC`));
    }
    if (path === "/api/assets/categories" && method === "POST") {
      const { body } = await readBody(request);
      if (!body.name) return error("name required", 400);
      const max = await first(db, `SELECT MAX(sortOrder) AS n FROM "AssetCategory"`);
      const row = { id: newId(), name: String(body.name).trim(), sortOrder: (max?.n ?? 0) + 1 };
      await run(db, `INSERT INTO "AssetCategory" (id, name, sortOrder) VALUES (?, ?, ?)`, [row.id, row.name, row.sortOrder]);
      return json(row);
    }
    if (path === "/api/assets" && method === "GET") {
      const categoryId = url.searchParams.get("categoryId");
      const rows = categoryId
        ? await all(db, `SELECT * FROM "Asset" WHERE categoryId = ? ORDER BY description ASC`, [categoryId])
        : await all(db, `SELECT * FROM "Asset" ORDER BY description ASC`);
      const cats = Object.fromEntries((await all(db, `SELECT * FROM "AssetCategory"`)).map((c) => [c.id, c]));
      return json(rows.map((row) => ({ ...mapDates(row, ["dateAcquired", "createdAt", "updatedAt"]), category: row.categoryId ? cats[row.categoryId] || null : null })));
    }
    if (path === "/api/assets" && method === "POST") {
      const { body } = await readBody(request);
      const row = {
        id: newId(),
        description: body.description,
        value: Number(body.value) || 0,
        dateAcquired: body.dateAcquired ? isoDate(body.dateAcquired) : null,
        location: body.location || null,
        condition: body.condition || null,
        notes: body.notes || null,
        categoryId: body.categoryId || null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      await run(db, `INSERT INTO "Asset" (id, description, value, dateAcquired, location, condition, notes, categoryId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [row.id, row.description, row.value, row.dateAcquired, row.location, row.condition, row.notes, row.categoryId, row.createdAt, row.updatedAt]);
      return json(row);
    }
    if (path.startsWith("/api/assets/") && method === "PATCH") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      const existing = await first(db, `SELECT * FROM "Asset" WHERE id = ?`, [id]);
      if (!existing) return error("Not found", 404);
      const next = {
        ...existing,
        ...body,
        value: body.value !== undefined ? Number(body.value) : existing.value,
        dateAcquired: body.dateAcquired ? isoDate(body.dateAcquired) : existing.dateAcquired,
        updatedAt: nowIso(),
      };
      await run(db, `UPDATE "Asset" SET description=?, value=?, dateAcquired=?, location=?, condition=?, notes=?, categoryId=?, updatedAt=? WHERE id=?`, [next.description, next.value, next.dateAcquired, next.location, next.condition, next.notes, next.categoryId, next.updatedAt, id]);
      return json(await first(db, `SELECT * FROM "Asset" WHERE id = ?`, [id]));
    }
    if (path.startsWith("/api/assets/") && method === "DELETE") {
      await run(db, `DELETE FROM "Asset" WHERE id = ?`, [path.split("/")[3]]);
      return json({ ok: true });
    }

    if (path === "/api/liabilities" && method === "GET") {
      const status = url.searchParams.get("status");
      return json((status
        ? await all(db, `SELECT * FROM "Liability" WHERE status = ? ORDER BY dueDate ASC`, [status])
        : await all(db, `SELECT * FROM "Liability" ORDER BY dueDate ASC`)).map((row) => mapDates(row, ["dueDate", "dateRecorded", "createdAt", "updatedAt"])));
    }
    if (path === "/api/liabilities" && method === "POST") {
      const { body } = await readBody(request);
      const row = {
        id: newId(),
        description: body.description,
        amount: Number(body.amount) || 0,
        creditor: body.creditor,
        dueDate: body.dueDate ? isoDate(body.dueDate) : null,
        status: body.status || "outstanding",
        notes: body.notes || null,
        dateRecorded: nowIso(),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      await run(db, `INSERT INTO "Liability" (id, description, amount, creditor, dueDate, status, notes, dateRecorded, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [row.id, row.description, row.amount, row.creditor, row.dueDate, row.status, row.notes, row.dateRecorded, row.createdAt, row.updatedAt]);
      return json(row);
    }
    if (path.startsWith("/api/liabilities/") && method === "PATCH") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      const existing = await first(db, `SELECT * FROM "Liability" WHERE id = ?`, [id]);
      if (!existing) return error("Not found", 404);
      const next = { ...existing, ...body, amount: body.amount !== undefined ? Number(body.amount) : existing.amount, dueDate: body.dueDate ? isoDate(body.dueDate) : existing.dueDate, updatedAt: nowIso() };
      await run(db, `UPDATE "Liability" SET description=?, amount=?, creditor=?, dueDate=?, status=?, notes=?, updatedAt=? WHERE id=?`, [next.description, next.amount, next.creditor, next.dueDate, next.status, next.notes, next.updatedAt, id]);
      return json(await first(db, `SELECT * FROM "Liability" WHERE id = ?`, [id]));
    }
    if (path.startsWith("/api/liabilities/") && method === "DELETE") {
      await run(db, `DELETE FROM "Liability" WHERE id = ?`, [path.split("/")[3]]);
      return json({ ok: true });
    }

    if (path === "/api/todos" && method === "GET") {
      const completed = url.searchParams.get("completed");
      const rows = completed !== null
        ? await all(db, `SELECT * FROM "Todo" WHERE completed = ? ORDER BY completed ASC, dueDate ASC`, [completed === "true" ? 1 : 0])
        : await all(db, `SELECT * FROM "Todo" ORDER BY completed ASC, dueDate ASC`);
      const members = await memberNameMap(db);
      return json(rows.map((row) => mapTodo(row, row.memberId ? members[row.memberId] || null : null)));
    }
    if (path === "/api/todos" && method === "POST") {
      const { body } = await readBody(request);
      const row = { id: newId(), title: body.title, completed: 0, dueDate: body.dueDate ? isoDate(body.dueDate) : null, memberId: body.memberId || null, createdAt: nowIso(), updatedAt: nowIso() };
      await run(db, `INSERT INTO "Todo" (id, title, completed, dueDate, memberId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`, [row.id, row.title, row.completed, row.dueDate, row.memberId, row.createdAt, row.updatedAt]);
      const members = await memberNameMap(db);
      return json(mapTodo(row, row.memberId ? members[row.memberId] || null : null));
    }
    if (path.startsWith("/api/todos/") && method === "PATCH") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      const existing = await first(db, `SELECT * FROM "Todo" WHERE id = ?`, [id]);
      if (!existing) return error("Not found", 404);
      const next = {
        title: body.title !== undefined ? body.title : existing.title,
        completed: body.completed !== undefined ? (body.completed ? 1 : 0) : existing.completed,
        dueDate: body.dueDate !== undefined ? (body.dueDate ? isoDate(body.dueDate) : null) : existing.dueDate,
        memberId: body.memberId !== undefined ? body.memberId : existing.memberId,
        updatedAt: nowIso(),
      };
      await run(db, `UPDATE "Todo" SET title=?, completed=?, dueDate=?, memberId=?, updatedAt=? WHERE id=?`, [next.title, next.completed, next.dueDate, next.memberId, next.updatedAt, id]);
      const members = await memberNameMap(db);
      const row = await first(db, `SELECT * FROM "Todo" WHERE id = ?`, [id]);
      return json(mapTodo(row, row.memberId ? members[row.memberId] || null : null));
    }
    if (path.startsWith("/api/todos/") && method === "DELETE") {
      await run(db, `DELETE FROM "Todo" WHERE id = ?`, [path.split("/")[3]]);
      return json({ ok: true });
    }

    if (path === "/api/setup/status" && method === "GET") {
      const accounts = await first(db, `SELECT COUNT(*) AS n FROM "Account"`);
      const categories = await first(db, `SELECT COUNT(*) AS n FROM "Category"`);
      return json({ needsSetup: (accounts?.n || 0) === 0 || (categories?.n || 0) === 0 });
    }
    if (path === "/api/setup/complete" && method === "POST") {
      const { body } = await readBody(request);
      const categoryCount = await first(db, `SELECT COUNT(*) AS n FROM "Category"`);
      if ((categoryCount?.n || 0) === 0) {
        for (const c of [...incomeCategories, ...expenseCategories]) {
          await run(db, `INSERT INTO "Category" (id, name, code, type, parentGroup, sortOrder) VALUES (?, ?, ?, ?, ?, ?)`, [newId(), c.name, c.code, c.type, c.parentGroup, c.sortOrder]);
        }
      } else {
        await ensureDefaultCategories(db, run, first, incomeCategories, expenseCategories);
      }
      const assetCatCount = await first(db, `SELECT COUNT(*) AS n FROM "AssetCategory"`);
      if ((assetCatCount?.n || 0) === 0) {
        for (const c of assetCategories) {
          await run(db, `INSERT INTO "AssetCategory" (id, name, sortOrder) VALUES (?, ?, ?)`, [newId(), c.name, c.sortOrder]);
        }
      }
      const typeCount = await first(db, `SELECT COUNT(*) AS n FROM "MembershipType"`);
      if ((typeCount?.n || 0) === 0) {
        for (const t of membershipTypes) {
          await run(db, `INSERT INTO "MembershipType" (id, name, renewalPeriodMonths, feeAmount) VALUES (?, ?, ?, ?)`, [newId(), t.name, t.renewalPeriodMonths, t.feeAmount]);
        }
      }
      const accountCount = await first(db, `SELECT COUNT(*) AS n FROM "Account"`);
      if ((accountCount?.n || 0) === 0) {
        const bank = Number(body.bankBalance) || 0;
        await run(db, `INSERT INTO "Account" (id, name, openingBalance, currentBalance, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)`, [newId(), "Bank", bank, bank, nowIso(), nowIso()]);
        if (!body.skipPettyCash) {
          const cash = Number(body.pettyCash) || 0;
          await run(db, `INSERT INTO "Account" (id, name, openingBalance, currentBalance, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)`, [newId(), "Petty cash", cash, cash, nowIso(), nowIso()]);
        }
      }
      return json({ ok: true });
    }

    if (path === "/api/financial-years" && method === "GET") {
      const accountant = url.searchParams.get("accountant") === "true";
      if (accountant) return json({ years: await accountantYearsTable(db, all) });
      const years = await listFinancialYears(db, all);
      const activeFinancialYearId = await getActiveFinancialYearId(db, first);
      return json({ activeFinancialYearId, years });
    }
    if (path === "/api/financial-years/active" && method === "GET") {
      const activeFinancialYearId = await requireActiveYearId(db, first);
      if (!activeFinancialYearId) return error("No financial year is set", 404);
      const activeYear = await getFinancialYear(db, first, activeFinancialYearId);
      if (!activeYear) return error("Not found", 404);
      return json(activeYear);
    }
    if (path.match(/^\/api\/financial-years\/[^/]+$/) && method === "GET") {
      const id = path.split("/")[3];
      const year = await getFinancialYear(db, first, id);
      if (!year) return error("Not found", 404);
      return json(year);
    }
    if (path.match(/^\/api\/financial-years\/[^/]+\/close$/) && method === "POST") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      const result = await closeFinancialYear(db, run, first, all, id, body);
      if (result.error) return error(result.error, result.status);
      return json(result);
    }
    if (path.match(/^\/api\/financial-years\/[^/]+\/reopen$/) && method === "POST") {
      const id = path.split("/")[3];
      const result = await reopenFinancialYear(db, run, first, id);
      if (result.error) return error(result.error, result.status);
      return json(result);
    }
    if (path.match(/^\/api\/financial-years\/[^/]+\/activate$/) && method === "POST") {
      const id = path.split("/")[3];
      const result = await setActiveFinancialYear(db, run, first, id);
      if (result.error) return error(result.error, result.status);
      return json(result);
    }

    if (path.startsWith("/api/reports/")) {
      return handleReports(request, env, url);
    }

    if (path === "/api/backup" && method === "GET") {
      const ip = clientIp(request);
      const limited = await consumeRateLimit(db, env, "backup-json", ip, { max: 10, windowMs: 60 * 60 * 1000 });
      if (!limited.allowed) return rateLimitResponse(limited.retryAfterSec);
      return backupJsonResponse(await buildBackupDump(db, all));
    }
    if (path === "/api/backup.zip" && method === "GET") {
      const ip = clientIp(request);
      const limited = await consumeRateLimit(db, env, "backup-zip", ip, { max: 5, windowMs: 60 * 60 * 1000 });
      if (!limited.allowed) return rateLimitResponse(limited.retryAfterSec);
      return backupZipResponse(env, db, all);
    }

    return error("Not found", 404);
  } catch (e) {
    return error(e.message || "Something went wrong", 500);
  }
}

async function handleReports(request, env, url) {
  const db = env.DB;
  const path = url.pathname;
  const window = await resolveReportWindow(db, first, url, parsePeriod);
  if (window.error) return error(window.error, window.status);
  const { start, end, financialYear } = window;
  const startIso = start.toISOString();
  const endIso = end.toISOString();

  if (path === "/api/reports/summary") {
    const transactions = financialYear
      ? await all(db, `SELECT t.*, c.id AS catId, c.name AS catName, c.code AS catCode FROM "Transaction" t LEFT JOIN "Category" c ON c.id = t.categoryId WHERE t.financialYearId = ? AND t.type IN ('income','expense')`, [financialYear.id])
      : await all(db, `SELECT t.*, c.id AS catId, c.name AS catName, c.code AS catCode FROM "Transaction" t LEFT JOIN "Category" c ON c.id = t.categoryId WHERE t.date >= ? AND t.date <= ? AND t.type IN ('income','expense')`, [startIso, endIso]);
    const byCategory = {};
    let incomeTotal = 0;
    let expenseTotal = 0;
    for (const t of transactions) {
      const key = t.catId || "other";
      if (!byCategory[key]) byCategory[key] = { name: t.catName || "Other", code: t.catCode || null, income: 0, expense: 0 };
      if (t.amount > 0) { byCategory[key].income += t.amount; incomeTotal += t.amount; }
      else { byCategory[key].expense += Math.abs(t.amount); expenseTotal += Math.abs(t.amount); }
    }
    const accounts = await all(db, `SELECT * FROM "Account"`);
    const assets = await all(db, `SELECT * FROM "Asset"`);
    const liabilities = await all(db, `SELECT * FROM "Liability" WHERE status != 'paid'`);
    return json({
      period: { start: day(start), end: day(end) },
      financialYear: financialYear ? { id: financialYear.id, label: financialYear.label, status: financialYear.status } : null,
      incomeTotal,
      expenseTotal,
      netSurplus: incomeTotal - expenseTotal,
      byCategory: Object.values(byCategory).sort((a, b) => (b.income + b.expense) - (a.income + a.expense)),
      cashTotal: accounts.reduce((s, a) => s + a.currentBalance, 0),
      assetsTotal: assets.reduce((s, a) => s + a.value, 0),
      liabilitiesTotal: liabilities.reduce((s, l) => s + l.amount, 0),
    });
  }

  if (path === "/api/reports/monthly") {
    const months = Math.min(12, Math.max(3, parseInt(url.searchParams.get("months"), 10) || 6));
    const now = new Date();
    const result = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mStart = new Date(d.getFullYear(), d.getMonth(), 1);
      const mEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
      const transactions = await all(db, `SELECT amount FROM "Transaction" WHERE date >= ? AND date <= ? AND type IN ('income','expense')`, [mStart.toISOString(), mEnd.toISOString()]);
      let income = 0;
      let expense = 0;
      for (const t of transactions) {
        if (t.amount > 0) income += t.amount;
        else expense += Math.abs(t.amount);
      }
      result.push({
        month: mStart.toISOString().slice(0, 7),
        label: mStart.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }),
        income,
        expense,
        net: income - expense,
      });
    }
    return json(result);
  }

  if (path === "/api/reports/membership-fees") {
    const data = await membershipFees(db, startIso, endIso);
    return json({ period: { start: day(start), end: day(end) }, ...data });
  }

  if (path === "/api/reports/transactions") {
    const type = url.searchParams.get("type");
    let sql;
    const binds = [];
    if (financialYear) {
      sql = `SELECT * FROM "Transaction" WHERE financialYearId = ?`;
      binds.push(financialYear.id);
    } else {
      sql = `SELECT * FROM "Transaction" WHERE date >= ? AND date <= ?`;
      binds.push(startIso, endIso);
    }
    if (type && type !== "all") { sql += ` AND type = ?`; binds.push(type); }
    sql += ` ORDER BY date ASC`;
    const transactions = await hydrateTransactions(db, await all(db, sql, binds));
    return json({
      period: { start: day(start), end: day(end) },
      financialYear: financialYear ? { id: financialYear.id, label: financialYear.label, status: financialYear.status } : null,
      transactions,
    });
  }

  if (path === "/api/reports/members") {
    const members = await memberReportRows(db);
    return json({ asAt: day(new Date()), members });
  }

  if (path === "/api/reports/statement") {
    return json(await statementData(db));
  }

  if (path === "/api/reports/csv") {
    return csvReport(db, url, start, end);
  }

  if (path.startsWith("/api/reports/pdf/")) {
    return pdfReport(db, url, start, end);
  }

  return error("Not found", 404);
}

async function hydrateTransactions(db, rows) {
  const cats = await categoryMap(db);
  const accounts = await accountMap(db);
  const members = await all(db, `SELECT * FROM "Member"`);
  const memberMap = Object.fromEntries(members.map((m) => [m.id, m]));
  return rows.map((tx) => ({
    ...mapDates(tx, ["date", "createdAt", "updatedAt"]),
    category: tx.categoryId ? cats[tx.categoryId] || null : null,
    account: tx.accountId ? accounts[tx.accountId] || null : null,
    member: tx.memberId ? mapMember(memberMap[tx.memberId]) : null,
  }));
}

async function membershipFees(db, startIso, endIso) {
  const membershipCats = await all(db, `SELECT * FROM "Category" WHERE type = 'income' AND name LIKE '%Membership%'`);
  const catIds = membershipCats.map((c) => c.id);
  if (!catIds.length) return { total: 0, byMember: [] };
  const placeholders = catIds.map(() => "?").join(",");
  const transactions = await all(db, `SELECT t.*, m.name AS memberName FROM "Transaction" t LEFT JOIN "Member" m ON m.id = t.memberId WHERE t.date >= ? AND t.date <= ? AND t.type = 'income' AND t.categoryId IN (${placeholders})`, [startIso, endIso, ...catIds]);
  const byMember = {};
  let total = 0;
  for (const t of transactions) {
    const name = t.memberName || "Unassigned";
    if (!byMember[name]) byMember[name] = { name, count: 0, total: 0 };
    byMember[name].count += 1;
    byMember[name].total += t.amount;
    total += t.amount;
  }
  return { total, byMember: Object.values(byMember).sort((a, b) => b.total - a.total) };
}

async function memberReportRows(db) {
  const members = await all(db, `SELECT * FROM "Member" WHERE status NOT IN ('resigned','archived') ORDER BY name ASC`);
  const types = await membershipTypeMap(db);
  return members.map((m) => ({
    id: m.id,
    membershipNumber: m.membershipNumber,
    name: m.name,
    email: m.email,
    phone: m.homePhone || m.mobilePhone || m.phone,
    homePhone: m.homePhone,
    mobilePhone: m.mobilePhone,
    address: m.address,
    street: m.street,
    postcode: m.postcode,
    role: m.role,
    isTrustee: asBool(m.isTrustee),
    isKeyholder: asBool(m.isKeyholder),
    membershipType: types[m.membershipTypeId]?.name || null,
    status: m.status,
    joinDate: day(m.joinDate),
    age: ageFromDob(m.dateOfBirth),
  }));
}

async function statementData(db) {
  const accounts = await all(db, `SELECT * FROM "Account"`);
  const assets = await all(db, `SELECT a.*, c.name AS categoryName FROM "Asset" a LEFT JOIN "AssetCategory" c ON c.id = a.categoryId`);
  const liabilities = await all(db, `SELECT * FROM "Liability"`);
  const cashTotal = accounts.reduce((s, a) => s + a.currentBalance, 0);
  const assetsTotal = assets.reduce((s, a) => s + a.value, 0);
  const unpaid = liabilities.filter((l) => l.status !== "paid");
  const liabilitiesTotal = unpaid.reduce((s, l) => s + l.amount, 0);
  return {
    asAt: day(new Date()),
    cashTotal,
    assetsTotal,
    liabilitiesTotal,
    netPosition: cashTotal + assetsTotal - liabilitiesTotal,
    accounts: accounts.map((a) => ({ name: a.name, balance: a.currentBalance })),
    assets: assets.map((a) => ({ description: a.description, category: a.categoryName, value: a.value })),
    liabilities: unpaid.map((l) => ({ description: l.description, creditor: l.creditor, amount: l.amount, status: l.status })),
  };
}

async function csvReport(db, url, start, end) {
  const report = url.searchParams.get("report") || "transactions";
  if (report === "members") {
    const members = await memberReportRows(db);
    const headers = ["Membership No", "Name", "Role", "Trustee", "Keyholder", "Email", "Home", "Mobile", "Address", "Postcode", "Type", "Status", "Join Date", "Age"];
    const rows = members.map((m) => [m.membershipNumber || "", m.name, m.role ? m.role.replace("_", " ") : "", m.isTrustee ? "Yes" : "", m.isKeyholder ? "Yes" : "", m.email || "", m.homePhone || "", m.mobilePhone || "", m.street || m.address || "", m.postcode || "", m.membershipType || "", m.status, m.joinDate, m.age ?? ""]);
    return csvResponse(`bmrc-members-${day(new Date())}.csv`, [headers.join(","), ...rows.map((r) => r.map(csvEscape).join(","))].join("\n"));
  }
  if (report === "income-expenditure") {
    const summaryUrl = new URL(url.toString());
    summaryUrl.pathname = "/api/reports/summary";
    const summary = await (await handleReports(new Request(summaryUrl), { DB: db }, summaryUrl)).json();
    const rows = summary.byCategory.map((c) => [c.name, c.code || "", c.income, c.expense]);
    return csvResponse(`bmrc-income-expenditure-${day(start)}-to-${day(end)}.csv`, ["Category,Cost code,Income,Expenditure", ...rows.map((r) => r.map(csvEscape).join(","))].join("\n"));
  }
  if (report === "membership-fees") {
    const data = await membershipFees(db, start.toISOString(), end.toISOString());
    const rows = data.byMember.map((m) => [m.name, m.count, m.total]);
    return csvResponse(`bmrc-membership-fees-${day(start)}-to-${day(end)}.csv`, ["Member,Payments,Total", ...rows.map((r) => r.map(csvEscape).join(","))].join("\n"));
  }
  if (report === "statement") {
    const data = await statementData(db);
    const rows = [
      ["Cash at bank and in hand", "", data.cashTotal],
      ...data.accounts.map((a) => [a.name, "", a.balance]),
      ["Total assets", "", data.assetsTotal],
      ...data.assets.map((a) => [a.description, a.category || "", a.value]),
      ["Total liabilities", "", data.liabilitiesTotal],
      ...data.liabilities.map((l) => [l.description, l.creditor, l.amount]),
      ["Net position", "", data.netPosition],
    ];
    return csvResponse(`bmrc-statement-${day(new Date())}.csv`, ["Item,Detail,Amount", ...rows.map((r) => r.map(csvEscape).join(","))].join("\n"));
  }
  const transactions = await hydrateTransactions(db, await all(db, `SELECT * FROM "Transaction" WHERE date >= ? AND date <= ? ORDER BY date ASC`, [start.toISOString(), end.toISOString()]));
  const headers = ["Date", "Type", "Amount", "Description", "Category", "Cost code", "Account", "Member", "Receipt"];
  const rows = transactions.map((t) => [day(t.date), t.type, t.amount, t.description || "", t.category?.name || "", t.category?.code || "", t.account?.name || (t.fromAccountId ? "Transfer" : ""), t.member?.name || "", t.receiptPath ? "Yes" : ""]);
  return csvResponse(`bmrc-transactions-${day(start)}-to-${day(end)}.csv`, [headers.join(","), ...rows.map((r) => r.map(csvEscape).join(","))].join("\n"));
}

async function pdfReport(db, url, start, end) {
  const path = url.pathname;
  if (path === "/api/reports/pdf/income-expenditure") {
    const summary = await (await handleReports(new Request(`https://local/api/reports/summary${url.search}`), { DB: db }, new URL(`https://local/api/reports/summary${url.search}`))).json();
    const lines = [
      `Period: ${day(start)} to ${day(end)}`,
      `Income: ${money(summary.incomeTotal)}`,
      `Expenditure: ${money(summary.expenseTotal)}`,
      `Net surplus: ${money(summary.netSurplus)}`,
      "",
      ...summary.byCategory.map((c) => `${c.name}  ${money(c.income)} / ${money(c.expense)}`),
    ];
    return pdfResponse(`bmrc-income-expenditure-${day(start)}-to-${day(end)}.pdf`, "BMRC Treasurer - Income & Expenditure", lines);
  }
  if (path === "/api/reports/pdf/statement") {
    const data = await statementData(db);
    const lines = [
      `As at: ${data.asAt}`,
      "Cash at bank and in hand",
      ...data.accounts.map((a) => `  ${a.name}: ${money(a.balance)}`),
      `  Total: ${money(data.cashTotal)}`,
      "Assets",
      ...data.assets.map((a) => `  ${a.description}: ${money(a.value)}`),
      `  Total: ${money(data.assetsTotal)}`,
      "Liabilities",
      ...data.liabilities.map((l) => `  ${l.description} (${l.creditor}): ${money(l.amount)}`),
      `  Total: ${money(data.liabilitiesTotal)}`,
      `Net position: ${money(data.netPosition)}`,
    ];
    return pdfResponse(`bmrc-statement-${day(new Date())}.pdf`, "BMRC Treasurer - Statement of Assets & Liabilities", lines);
  }
  if (path === "/api/reports/pdf/membership-fees") {
    const data = await membershipFees(db, start.toISOString(), end.toISOString());
    const lines = [`Period: ${day(start)} to ${day(end)}`, `Total: ${money(data.total)}`, "", ...data.byMember.map((m) => `${m.name}: ${m.count} payments, ${money(m.total)}`)];
    return pdfResponse(`bmrc-membership-fees-${day(start)}-to-${day(end)}.pdf`, "BMRC Treasurer - Membership Fees Received", lines);
  }
  if (path === "/api/reports/pdf/transactions") {
    const transactions = await hydrateTransactions(db, await all(db, `SELECT * FROM "Transaction" WHERE date >= ? AND date <= ? ORDER BY date ASC`, [start.toISOString(), end.toISOString()]));
    const lines = [`Period: ${day(start)} to ${day(end)} (${transactions.length} transactions)`, "", ...transactions.map((t) => `${day(t.date)}  ${money(t.amount)}  ${(t.description || t.category?.name || t.type || "").slice(0, 40)}`)];
    return pdfResponse(`bmrc-transactions-${day(start)}-to-${day(end)}.pdf`, "BMRC Treasurer - Transaction List", lines);
  }
  if (path === "/api/reports/pdf/members") {
    const members = await memberReportRows(db);
    const lines = [`As at ${day(new Date())} (${members.length} members)`, "", ...members.map((m) => `${m.membershipNumber || "-"}  ${m.name}  ${m.membershipType || ""}  ${m.email || ""}`)];
    return pdfResponse(`bmrc-members-${day(new Date())}.pdf`, "BMRC - Members List", lines);
  }
  return error("Not found", 404);
}

export async function serveReceipt(env, pathname) {
  if (!env.RECEIPTS) return new Response("Not found", { status: 404 });
  const key = pathname.replace(/^\/receipts\//, "");
  const object = await env.RECEIPTS.get(key);
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  return new Response(object.body, { headers });
}
