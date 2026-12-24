import {
  FINANCIAL_YEARS_CLIENT_JS,
  FINANCIAL_YEARS_INNER_HTML,
  FINANCIAL_YEARS_SCOPED_STYLES,
} from "./financialYearsUi.js";

export const FINANCIAL_YEARS_MOUNT_PATCH = `<script id="bmrc-financial-years-mount-patch">(function(){if(location.pathname!=="/financial-years")return;if(window.__bmrcFinancialYearsMount)return;window.__bmrcFinancialYearsMount=1;
const STYLES=${JSON.stringify(FINANCIAL_YEARS_SCOPED_STYLES)};
const INNER=${JSON.stringify(FINANCIAL_YEARS_INNER_HTML)};
const CLIENT=${JSON.stringify(FINANCIAL_YEARS_CLIENT_JS)};
function findHeader(){return document.querySelector("#root header")||document.querySelector("header")||document.querySelector('[role="banner"]');}
function hideMain(app,header){if(!app||!header)return;for(const main of app.querySelectorAll("main,[role=main]")){main.setAttribute("data-bmrc-years-hidden","1");main.style.setProperty("display","none","important");}const host=header.closest("#root > *")||app;for(const ch of host.children){if(ch.contains(header)||ch===header)continue;if(ch.tagName==="HEADER"||ch.querySelector("header"))continue;ch.setAttribute("data-bmrc-years-hidden","1");ch.style.setProperty("display","none","important");}}
function mount(){if(document.getElementById("bmrc-financial-years-mount"))return true;const header=findHeader();if(!header)return false;const app=header.closest("#root > *")||document.getElementById("root");if(!app)return false;hideMain(app,header);const el=document.createElement("div");el.id="bmrc-financial-years-mount";el.innerHTML="<style>"+STYLES+"</style>"+INNER;const scr=document.createElement("script");scr.textContent=CLIENT;el.appendChild(scr);app.appendChild(el);document.title="Year end \\u0026 past years \\u2014 BMRC accounts";if(location.hash==="#active")setTimeout(()=>document.getElementById("active-card")?.scrollIntoView({behavior:"smooth"}),300);return true;}
function tick(){try{mount();}catch(e){}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",tick);else tick();
new MutationObserver(tick).observe(document.documentElement,{childList:true,subtree:true});
})();</script>`;

export function injectFinancialYearsMount(html) {
  if (!html.includes("</body>") || html.includes("bmrc-financial-years-mount-patch")) return html;
  return html.replace("</body>", `${FINANCIAL_YEARS_MOUNT_PATCH}</body>`);
}

export async function financialYearsSpaPageResponse(env, request, injectSpaHelpers) {
  const home = new URL("/", request.url);
  const assetResponse = await env.ASSETS.fetch(new Request(home.toString(), request));
  if (!assetResponse.ok) {
    return new Response("The accounts app could not be loaded.", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  let html = injectSpaHelpers(await assetResponse.text());
  html = injectFinancialYearsMount(html);
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}