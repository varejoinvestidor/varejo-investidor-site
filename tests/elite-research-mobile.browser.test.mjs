import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import {LOCALES,RTL,LOCALE_CURRENCY} from "../public/elite-research-assets/research.mjs";

// Only the pinned test dependencies installed in the isolated runner temp dir.
const depRoot = process.env.VI_PW_DIR;
assert.ok(depRoot, "VI_PW_DIR is required");
const require = createRequire(join(depRoot, "package.json"));
const { chromium } = require("playwright");
// Test the integrated shadow-root rendering contract, not the retired standalone route.
function fixtureHtml(locale, fixture) {
  const lang=locale==="pt"?"pt-BR":locale;
  const dir=["ar","fa","ur","he"].includes(locale)?"rtl":"ltr";
  return `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Varejo Investidor</title><style>body{margin:0}section{padding:0 16px;box-sizing:border-box}</style></head><body><h1>Elite</h1><section><div id="host" data-elite-research-integrated></div></section><script type="module">
    import {mount} from "/elite-research-assets/research.mjs";
    const shadow=document.querySelector("#host").attachShadow({mode:"open"});
    const sheet=document.createElement("link"); sheet.rel="stylesheet";sheet.href="/elite-research-assets/research.css";
    const surface=document.createElement("div");surface.className="vi-research-root";
    const actions=document.createElement("div");actions.id="actions";actions.hidden=true;
    const app=document.createElement("main");app.id="app";app.setAttribute("aria-live","polite");
    surface.append(actions,app);shadow.replaceChildren(sheet,surface);
    const root={documentElement:surface,getElementById:id=>shadow.getElementById(id),querySelectorAll:q=>shadow.querySelectorAll(q),get hidden(){return document.hidden}};
    const snapshot=${JSON.stringify(fixture)};
    window.refreshCount=0;
    const mounted=mount(root,window,{embedded:true,locale:${JSON.stringify(locale)},initialSnapshot:snapshot,theme:"light",onRefresh:()=>{window.refreshCount++}});
    window.setFixtureTheme=(theme)=>mounted.update(snapshot,theme);
  </script></body></html>`;
}
const assets = new Map(await Promise.all([
  ["/elite-research-assets/research.mjs", "application/javascript"],
  ["/elite-research-assets/copy.mjs", "application/javascript"],
  ["/elite-research-assets/research.css", "text/css"],
].map(async ([path, contentType]) => [path, { contentType, body: await readFile(new URL("../public"+path, import.meta.url), "utf8") }])));

// Entirely synthetic. No production request, credential, actual trading result or private data.
const fixture = {
  schemaVersion: 1,
  source: { state:"current", confirmedAt:new Date().toISOString() },
  periods: [
    { key:"2026-01", signals:31, documentedOperations:22, reportedPips:1312.8, documentedPips:870.2, indexPoints:12.3, assets:["EUR/USD","GBP/USD","BTC/USD","XAU/USD","SPY","AAPL","US500"] },
    { key:"2026-02", signals:40, documentedOperations:0, reportedPips:-604.8, documentedPips:null, indexPoints:null, assets:["AUD/CHF","USD/JPY","WTI","QQQ","SLV"] },
    { key:"2026-03", signals:17, documentedOperations:12, reportedPips:230.3, documentedPips:192.2, indexPoints:2.6, assets:["EUR/GBP","NVDA","GBP/JPY","US30","ETH/USD"] },
  ],
};
const origin = "https://research-fixture.invalid";
const placeholder = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><rect width="160" height="160" fill="#ece8de"/></svg>';

test("Real Chromium: 24 languages at 360 and 390 CSS px, data and RTL render without page overflow", { timeout: 360_000 }, async (t) => {
  const browser = await chromium.launch({headless:true,...(process.env.VI_CHROMIUM_EXECUTABLE?{executablePath:process.env.VI_CHROMIUM_EXECUTABLE}:{})});
  try {
    for (const width of [360,390]) for (const locale of (width===360?["pt","ar","fa","ur","he"]:LOCALES)) {
      await t.test(locale + " " + width + "px", async () => {
        const context = await browser.newContext({ viewport:{width,height:844}, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:"block" });
        const external = [], unexpected = [], errors = [];
        let apiCalls = 0;
        try {
          await context.route("**/*", async route => {
            const url = new URL(route.request().url());
            if (url.origin !== origin) { external.push(url.origin); return route.abort(); }
            if (route.request().method() !== "GET") { unexpected.push("method:"+route.request().method()); return route.abort(); }
            if (url.pathname === "/fixture") {
              return route.fulfill({status:200, contentType:"text/html", body:fixtureHtml(locale,fixture)});
            }
            if (url.pathname === "/api/elite/report") { apiCalls++; return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify(fixture)}); }
            if (assets.has(url.pathname)) return route.fulfill({status:200,...assets.get(url.pathname)});
            if (url.pathname.startsWith("/formacao/") && url.pathname.endsWith(".webp")) return route.fulfill({status:200,contentType:"image/svg+xml",body:placeholder});
            if (url.pathname === "/favicon.ico") return route.fulfill({status:204,body:""});
            unexpected.push(url.pathname); return route.abort();
          });
          const page = await context.newPage();
          page.on("pageerror", error => errors.push(error.message));
          await page.goto(origin+"/fixture?lang="+locale, {waitUntil:"domcontentloaded"});
          await page.waitForFunction(() => { const s=document.querySelector("#host")?.shadowRoot;return s?.querySelectorAll(".metrics .metric strong").length===6 && s.querySelector(".metrics .metric strong").textContent!=="N/D"; });
          await page.waitForFunction(() => {const s=document.querySelector("#host").shadowRoot;return getComputedStyle(s.querySelector(".table-wrap")).overflowX==="auto";});
          const inspect = async () => page.evaluate(() => {
            const root = document.documentElement;
            const shadow=document.querySelector("#host").shadowRoot;
            const surface=shadow.querySelector(".vi-research-root");
            const major = [...shadow.querySelectorAll("main, .hero, .source, .filters, .metrics, .charts, .panel, .markets, .toolgrid, .fields, .metric")];
            const overflow = major.map(el => {
              const r=el.getBoundingClientRect();
              return {selector:el.tagName.toLowerCase()+"."+el.className,left:r.left,right:r.right,client:el.clientWidth,scroll:el.scrollWidth};
            }).filter(el => el.left < -1 || el.right > root.clientWidth+1 || el.scroll > el.client+2);
            return {
              viewport:window.innerWidth, clientWidth:root.clientWidth, scrollWidth:root.scrollWidth,
              dir:surface.dir, lang:surface.lang, title:document.title, overflow,
              cards:[...shadow.querySelectorAll(".metrics .metric strong")].map(x=>x.textContent),
              tableContained:getComputedStyle(shadow.querySelector(".table-wrap")).overflowX==="auto",
              dateSource:shadow.querySelector(".source").textContent.trim(),
              theme:surface.dataset.theme,
            };
          });
          const light = await inspect();
          const expectedLocale = locale === "pt" ? "pt-BR" : locale === "zh" ? "zh-CN" : locale;
          assert.equal(light.viewport,width);
          assert.equal(light.clientWidth,width);
          assert.equal(light.dir,RTL.has(locale)?"rtl":"ltr");
          assert.equal(light.lang,expectedLocale);
          assert.match(light.title,/Varejo Investidor/);
          assert.equal(light.cards[0],new Intl.NumberFormat(expectedLocale,{maximumFractionDigits:0,minimumFractionDigits:0}).format(88));
          assert.ok(light.cards.every(v=>v && v!=="N/D"),JSON.stringify(light.cards));
          assert.ok(light.dateSource);
          assert.equal(light.tableContained,true);
          const checkLayout = result => {
            assert.equal(result.clientWidth,width);
            assert.ok(result.scrollWidth<=width+1,JSON.stringify(result));
            assert.deepEqual(result.overflow,[],JSON.stringify(result));
            console.log("MOBILE-QA",locale,width,result.theme,"clientWidth="+result.clientWidth,"scrollWidth="+result.scrollWidth,"RTL="+result.dir,"cards="+result.cards.length,"overflow="+result.overflow.length);
          };
          checkLayout(light);
          assert.equal(await page.locator("#theme").count(),0);
          assert.equal(await page.locator("#lang").count(),0);
          await page.evaluate(()=>window.setFixtureTheme("dark"));
          await page.waitForFunction(() => document.querySelector("#host").shadowRoot.querySelector(".vi-research-root").dataset.theme==="dark");
          checkLayout(await inspect());
          assert.equal(await page.locator('[data-view="charts"]').getAttribute("aria-pressed"),"true");
          await page.locator('[data-view="history"]').click();
          assert.equal(await page.locator(".mobile-months").isVisible(),true);
          assert.equal(await page.locator(".table-wrap").isVisible(),false);
          await page.locator(".month-card summary").first().click();
          assert.equal(await page.locator(".month-card[open] dl div").count(),6);
          await page.locator('[data-view="markets"]').click();
          assert.equal(await page.locator(".markets").isVisible(),true);
          await page.locator('[data-view="tools"]').click();
          assert.equal(await page.locator(".toolgrid").isVisible(),true);
          assert.equal(await page.locator("#goalCurrency").inputValue(),LOCALE_CURRENCY[locale]);
          await page.locator("#daily").fill("10");
          await page.locator("#days").fill("20");
          await page.locator("#goalCurrency").selectOption("EUR");
          assert.match(await page.locator("#monthlyGoal").textContent(),/^EUR /);
          assert.match(await page.locator("#yearlyGoal").textContent(),/^EUR /);
          await page.locator("#refresh").click();
          assert.equal(await page.evaluate(()=>window.refreshCount),1);
          assert.equal(apiCalls,0);
          assert.deepEqual(errors,[]);
          assert.deepEqual(external,[]);
          assert.deepEqual(unexpected,[]);
        } finally { await context.close(); }
      });
    }
  } finally { await browser.close(); }
});

