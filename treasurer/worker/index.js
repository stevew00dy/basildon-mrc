import { handleApi, serveReceipt } from "./api.js";
import { clearSessionCookie, createSessionCookie, hasValidSession, loginPage, passwordsMatch } from "./auth.js";
import { error, json } from "./util.js";

function sessionSecret(env) {
  return env.SESSION_SECRET || env.SITE_PASSWORD || "";
}

function isSecureRequest(request) {
  return new URL(request.url).protocol === "https:";
}

async function handleLogin(request, env) {
  if (!env.SITE_PASSWORD) return error("Password is not configured", 503);
  let password = "";
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = await request.json();
    password = body.password || "";
  } else {
    const form = await request.formData();
    password = String(form.get("password") || "");
  }
  const ok = await passwordsMatch(password, env.SITE_PASSWORD);
  if (!ok) {
    if (contentType.includes("application/json")) return error("Wrong password", 401);
    return new Response(loginPage("Wrong password. Try again."), {
      status: 401,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
  const cookie = await createSessionCookie(sessionSecret(env), isSecureRequest(request));
  if (contentType.includes("application/json")) {
    return json({ ok: true }, 200, { "Set-Cookie": cookie });
  }
  return new Response(null, { status: 302, headers: { Location: "/", "Set-Cookie": cookie } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (!env.SITE_PASSWORD) {
      return new Response("This site is locked until a password is configured.", { status: 503 });
    }

    if (url.pathname === "/api/login" && request.method === "POST") {
      return handleLogin(request, env);
    }
    if (url.pathname === "/api/logout" && request.method === "POST") {
      return json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie(isSecureRequest(request)) });
    }

    const authed = await hasValidSession(request, sessionSecret(env));
    if (url.pathname === "/api/auth/me") {
      return authed ? json({ ok: true }) : error("Unauthorised", 401);
    }

    if (!authed) {
      if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/receipts/")) {
        return error("Unauthorised", 401);
      }
      return new Response(loginPage(), { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, env, url);
    }
    if (url.pathname.startsWith("/receipts/")) {
      return serveReceipt(env, url.pathname);
    }
    return env.ASSETS.fetch(request);
  },
};