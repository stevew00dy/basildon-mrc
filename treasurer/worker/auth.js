const COOKIE = "bmrc_session";
const MAX_AGE = 60 * 60 * 24 * 14;

function toBase64Url(bytes) {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function hmacKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return new Uint8Array(digest);
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function passwordsMatch(provided, expected) {
  if (!provided || !expected) return false;
  const [left, right] = await Promise.all([sha256(provided), sha256(expected)]);
  return timingSafeEqual(left, right);
}

function cookieFlags(secure) {
  return `HttpOnly; SameSite=Lax; Path=/;${secure ? " Secure;" : ""}`;
}

export async function createSessionCookie(secret, secure = true) {
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify({ exp: Date.now() + MAX_AGE * 1000 })));
  const key = await hmacKey(secret);
  const signature = toBase64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload))));
  return `${COOKIE}=${payload}.${signature}; ${cookieFlags(secure)} Max-Age=${MAX_AGE}`;
}

export function clearSessionCookie(secure = true) {
  return `${COOKIE}=; ${cookieFlags(secure)} Max-Age=0`;
}

function readCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

export async function hasValidSession(request, secret) {
  if (!secret) return false;
  const token = readCookie(request, COOKIE);
  if (!token || !token.includes(".")) return false;
  const [payload, signature] = token.split(".");
  try {
    const key = await hmacKey(secret);
    const ok = await crypto.subtle.verify(
      "HMAC",
      key,
      fromBase64Url(signature),
      new TextEncoder().encode(payload)
    );
    if (!ok) return false;
    const data = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    return typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function loginPage(message = "") {
  const error = message ? `<p class="error">${message}</p>` : "";
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>BMRC Treasurer</title>
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f5f0e8; color: #2a2a2a; font-family: Inter, system-ui, sans-serif; }
      form { width: min(92vw, 380px); background: #fff; border: 1px solid #e0dbd2; border-radius: 16px; padding: 28px; box-shadow: 0 10px 30px rgba(0,0,0,.06); }
      h1 { margin: 0 0 8px; font-family: Georgia, serif; color: #2d5a27; }
      p { margin: 0 0 18px; color: #5a5a5a; }
      label { display: block; font-size: 14px; margin-bottom: 6px; }
      input { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid #e0dbd2; border-radius: 8px; font-size: 16px; }
      button { margin-top: 16px; width: 100%; border: 0; border-radius: 8px; padding: 11px 14px; background: #2d5a27; color: #fff; font-size: 16px; cursor: pointer; }
      .error { color: #8b2232; }
    </style>
  </head>
  <body>
    <form method="post" action="/api/login">
      <h1>BMRC Treasurer</h1>
      <p>Enter the club password to open the accounts.</p>
      ${error}
      <label for="password">Password</label>
      <input id="password" name="password" type="password" autocomplete="current-password" required />
      <button type="submit">Open accounts</button>
    </form>
  </body>
</html>`;
}
