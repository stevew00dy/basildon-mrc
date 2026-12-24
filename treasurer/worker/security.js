export function clientIp(request) {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

async function ipToken(secret, ip) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${secret}:ip:${ip}`));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

function rateLimitSecret(env) {
  return env.SESSION_SECRET || env.SITE_PASSWORD || "";
}

async function readBucket(db, id) {
  return db.prepare(`SELECT value FROM "Setting" WHERE id = ?`).bind(id).first();
}

async function writeBucket(db, id, key, value) {
  await db
    .prepare(
      `INSERT INTO "Setting" (id, key, value) VALUES (?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET value = excluded.value`
    )
    .bind(id, key, value)
    .run();
}

/**
 * Sliding-window style cap using one bucket per window start (good enough for abuse prevention).
 */
export async function consumeRateLimit(db, env, bucket, ip, { max, windowMs }) {
  const secret = rateLimitSecret(env);
  if (!secret) return { allowed: true };

  const token = await ipToken(secret, ip);
  const settingId = `ratelimit:${bucket}:${token}`;
  const now = Date.now();
  const row = await readBucket(db, settingId);
  let data = row?.value ? JSON.parse(row.value) : { count: 0, windowStart: now };
  if (now - data.windowStart > windowMs) {
    data = { count: 0, windowStart: now };
  }
  if (data.count >= max) {
    const retryAfterSec = Math.max(1, Math.ceil((data.windowStart + windowMs - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  data.count += 1;
  await writeBucket(db, settingId, settingId, JSON.stringify(data));
  return { allowed: true };
}

export async function clearRateLimit(db, env, bucket, ip) {
  const secret = rateLimitSecret(env);
  if (!secret) return;
  const token = await ipToken(secret, ip);
  const settingId = `ratelimit:${bucket}:${token}`;
  await db.prepare(`DELETE FROM "Setting" WHERE id = ?`).bind(settingId).run();
}

export function rateLimitResponse(retryAfterSec) {
  return new Response(JSON.stringify({ error: "Too many requests. Please wait and try again." }), {
    status: 429,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Retry-After": String(retryAfterSec),
      "Cache-Control": "no-store",
    },
  });
}

export function withSecurityHeaders(response, { noStore = true } = {}) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  if (noStore && !headers.has("Cache-Control")) {
    headers.set("Cache-Control", "no-store");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}