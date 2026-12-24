export function newId() {
  return crypto.randomUUID();
}

export function nowIso() {
  return new Date().toISOString();
}

export function asBool(value) {
  return value === true || value === 1 || value === "1";
}

export function asBoolOrNull(value) {
  if (value === null || value === undefined) return null;
  return asBool(value);
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

export function error(message, status = 500) {
  return json({ error: message }, status);
}

/** Numeric chart code for sorting (non-numeric codes sort last). */
export function categoryCodeNumber(code) {
  if (code === null || code === undefined || code === "") return Number.MAX_SAFE_INTEGER;
  const n = parseInt(String(code).trim(), 10);
  return Number.isFinite(n) ? n : Number.MAX_SAFE_INTEGER;
}

export function compareCategoriesByCode(a, b) {
  const byCode = categoryCodeNumber(a?.code) - categoryCodeNumber(b?.code);
  if (byCode !== 0) return byCode;
  return String(a?.name || "").localeCompare(String(b?.name || ""));
}

/** Strict ascending numeric code order (optional: income before expense when types differ). */
export function sortCategoriesByNumericCode(categories, { groupByType = false } = {}) {
  return [...categories].sort((a, b) => {
    if (groupByType && a.type !== b.type) {
      return String(a.type).localeCompare(String(b.type));
    }
    return compareCategoriesByCode(a, b);
  });
}

export async function readBody(request) {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const body = {};
    let receipt = null;
    for (const [key, value] of form.entries()) {
      if (key === "receipt" && value instanceof File) receipt = value;
      else body[key] = typeof value === "string" ? value : value.name;
    }
    return { body, receipt };
  }
  if (contentType.includes("application/json")) {
    return { body: await request.json(), receipt: null };
  }
  return { body: {}, receipt: null };
}

export function asIsoDate(value) {
  if (value === null || value === undefined || value === "") return value ?? null;
  if (typeof value === "number" || /^-?\d+$/.test(String(value))) {
    const date = new Date(Number(value));
    return Number.isNaN(date.getTime()) ? value : date.toISOString();
  }
  return value;
}

export function mapDates(row, fields) {
  if (!row) return null;
  const next = { ...row };
  for (const field of fields) {
    if (field in next) next[field] = asIsoDate(next[field]);
  }
  return next;
}

export function mapMember(row, membershipType = null) {
  if (!row) return null;
  return {
    ...mapDates(row, ["dateOfBirth", "joinDate", "leaveDate", "nextRenewalDate", "createdAt", "updatedAt"]),
    isTrustee: asBool(row.isTrustee),
    isKeyholder: asBool(row.isKeyholder),
    isExhibitor: asBool(row.isExhibitor),
    constitutionReceived: asBoolOrNull(row.constitutionReceived),
    homeLayout: asBoolOrNull(row.homeLayout),
    membershipType: membershipType || undefined,
  };
}

export function mapTodo(row, member = null) {
  if (!row) return null;
  return {
    ...mapDates(row, ["dueDate", "createdAt", "updatedAt"]),
    completed: asBool(row.completed),
    member: member || undefined,
  };
}