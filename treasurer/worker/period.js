export function parsePeriod(url) {
  const now = new Date();
  const period = url.searchParams.get("period") || "this_year";
  const from = url.searchParams.get("from") ? new Date(url.searchParams.get("from")) : null;
  const to = url.searchParams.get("to") ? new Date(url.searchParams.get("to")) : null;
  let start;
  let end;
  if (from && to && !isNaN(from.getTime()) && !isNaN(to.getTime())) {
    start = from;
    end = to;
  } else {
    switch (period) {
      case "this_month":
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = new Date();
        break;
      case "last_month":
        start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
        break;
      case "this_quarter": {
        const q = Math.floor(now.getMonth() / 3) + 1;
        start = new Date(now.getFullYear(), (q - 1) * 3, 1);
        end = new Date();
        break;
      }
      case "last_quarter": {
        const q2 = Math.floor(now.getMonth() / 3) + 1;
        const prevQ = q2 === 1 ? 4 : q2 - 1;
        const prevY = q2 === 1 ? now.getFullYear() - 1 : now.getFullYear();
        start = new Date(prevY, (prevQ - 1) * 3, 1);
        end = new Date(prevY, prevQ * 3, 0, 23, 59, 59);
        break;
      }
      case "last_year":
        start = new Date(now.getFullYear() - 1, 0, 1);
        end = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59);
        break;
      case "this_year":
      default:
        start = new Date(now.getFullYear(), 0, 1);
        end = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
        break;
    }
  }
  return { start, end };
}

export function parseStoredDate(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" || /^-?\d+$/.test(String(value))) {
    const date = new Date(Number(value));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isoDate(value) {
  const date = parseStoredDate(value) || new Date();
  return date.toISOString();
}

export function day(value) {
  const date = parseStoredDate(value);
  return date ? date.toISOString().slice(0, 10) : "";
}