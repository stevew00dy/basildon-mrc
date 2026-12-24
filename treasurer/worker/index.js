import { handleApi, serveReceipt } from "./api.js";
import { clearSessionCookie, createSessionCookie, hasValidSession, loginPage, passwordsMatch } from "./auth.js";
import { clearRateLimit, clientIp, consumeRateLimit, rateLimitResponse, withSecurityHeaders } from "./security.js";
import { financialYearsPageResponse } from "./financialYearsUi.js";
import { error, json } from "./util.js";

const LOGIN_LIMIT = { max: 12, windowMs: 15 * 60 * 1000 };

const YEARS_NAV_PATCH = `<div id="bmrc-years-nav" style="position:fixed;bottom:16px;right:16px;z-index:99999;font-family:Inter,system-ui,sans-serif"><a href="/financial-years" style="display:inline-block;background:#2d5a27;color:#fff;text-decoration:none;padding:12px 16px;border-radius:999px;font-size:15px;font-weight:600;box-shadow:0 4px 16px rgba(0,0,0,.18)">Year end &amp; past years</a></div>`;

const CATEGORY_SORT_PATCH = `<script id="bmrc-category-sort-patch">(function(){if(window.__bmrcCategorySortPatch)return;window.__bmrcCategorySortPatch=1;const num=c=>{const n=parseInt(String(c&&c.code!=null?c.code:""),10);return Number.isFinite(n)?n:1/0};const sortRows=a=>Array.isArray(a)?[...a].sort((x,y)=>num(x)-num(y)||String(x.name||"").localeCompare(String(y.name||""))):a;const orig=fetch;window.fetch=async function(input,init){const res=await orig(input,init);try{const url=typeof input==="string"?input:input&&input.url||"";if(url.includes("/api/categories")){const data=sortRows(await res.clone().json());return new Response(JSON.stringify(data),{status:res.status,statusText:res.statusText,headers:res.headers});}}catch{}return res;};})();</script>`;

function injectSpaHelpers(html) {
  if (html.includes("bmrc-category-sort-patch")) return html;
  let out = html;
  if (out.includes("</head>")) out = out.replace("</head>", `${CATEGORY_SORT_PATCH}</head>`);
  if (out.includes("</body>") && !out.includes("bmrc-years-nav")) {
    out = out.replace("</body>", `${YEARS_NAV_PATCH}</body>`);
  }
  return out;
}

function sessionSecret(env) {
  return env.SESSION_SECRET || env.SITE_PASSWORD || "";
}

function isSecureRequest(request) {
  return new URL(request.url).protocol === "https:";
}

async function handleLogin(request, env) {
  if (!env.SITE_PASSWORD) return error("Password is not configured", 503);
  const ip = clientIp(request);
  const limited = await consumeRateLimit(env.DB, env, "login", ip, LOGIN_LIMIT);
  if (!limited.allowed) return rateLimitResponse(limited.retryAfterSec);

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
  await clearRateLimit(env.DB, env, "login", ip);
  const cookie = await createSessionCookie(sessionSecret(env), isSecureRequest(request));
  if (contentType.includes("application/json")) {
    return json({ ok: true }, 200, { "Set-Cookie": cookie });
  }
  return new Response(null, { status: 302, headers: { Location: "/", "Set-Cookie": cookie } });
}

function wrap(response, options) {
  return withSecurityHeaders(response, options);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (!env.SITE_PASSWORD) {
      return wrap(new Response("This site is locked until a password is configured.", { status: 503 }));
    }

    if (url.pathname === "/api/login") {
      if (request.method !== "POST") {
        return wrap(error("Method not allowed", 405));
      }
      return wrap(await handleLogin(request, env));
    }
    if (url.pathname === "/api/logout" && request.method === "POST") {
      return wrap(json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie(isSecureRequest(request)) }));
    }

    const authed = await hasValidSession(request, sessionSecret(env));
    if (url.pathname === "/api/auth/me") {
      return wrap(authed ? json({ ok: true }) : error("Unauthorised", 401));
    }

    if (!authed) {
      if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/receipts/")) {
        return wrap(error("Unauthorised", 401));
      }
      return wrap(new Response(loginPage(), { headers: { "Content-Type": "text/html; charset=utf-8" } }));
    }

    if (url.pathname.startsWith("/api/")) {
      return wrap(await handleApi(request, env, url));
    }
    if (url.pathname.startsWith("/receipts/")) {
      return wrap(await serveReceipt(env, url.pathname));
    }
    if (url.pathname === "/financial-years" && request.method === "GET") {
      return wrap(financialYearsPageResponse());
    }
    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.ok && request.method === "GET") {
      const headers = new Headers(assetResponse.headers);
      const contentType = headers.get("content-type") || "";
      const isHtml =
        contentType.includes("text/html") || url.pathname === "/" || url.pathname.endsWith(".html");
      if (!headers.has("Cache-Control") && /\.[a-f0-9]{8,}\.(js|css|woff2?)$/i.test(url.pathname)) {
        headers.set("Cache-Control", "public, max-age=31536000, immutable");
      } else if (!headers.has("Cache-Control") && isHtml) {
        headers.set("Cache-Control", "no-cache");
      }
      let body = assetResponse.body;
      if (isHtml) {
        body = injectSpaHelpers(await assetResponse.text());
      }
      return wrap(new Response(body, { status: assetResponse.status, headers }), { noStore: false });
    }
    return wrap(assetResponse, { noStore: false });
  },
};