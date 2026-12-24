import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

// Only the pinned test dependencies installed in the isolated runner temp dir.
const depRoot = process.env.VI_PW_DIR;
assert.ok(depRoot, "VI_PW_DIR is required");
const require = createRequire(join(depRoot, "package.json"));
const { chromium } = require("playwright");
const ts = require("typescript");
const routeSource = await readFile(new URL("../app/elite-research/route.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(routeSource, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } });
const { GET } = await import("data:text/javascript;base64," + Buffer.from(outputText).toString("base64"));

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

test("Real Chromium: PT, AR, HE at 360 and 390 CSS px, data and RTL render without page overflow", { timeout: 120_000 }, async (t) => {
  const browser = await chromium.launch({headless:true});
  try {
    for (const width of [360,390]) for (const locale of ["pt","ar","he"]) {
      await t.test(locale + " " + width + "px", async () => {
        const context = await browser.newContext({ viewport:{width,height:844}, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:"block" });
        const external = [], unexpected = [], errors = [];
        let apiCalls = 0;
        try {
          await context.route("**/*", async route => {
            const url = new URL(route.request().url());
            if (url.origin !== origin) { external.push(url.origin); return route.abort(); }
            if (route.request().method() !== "GET") { unexpected.push("method:"+route.request().method()); return route.abort(); }
            if (url.pathname === "/elite-research") {
              const response = await GET(new Request(url));
              return route.fulfill({status:response.status, headers:Object.fromEntries(response.headers), body:await response.text()});
            }
            if (url.pathname === "/api/elite/report") { apiCalls++; return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify(fixture)}); }
            if (assets.has(url.pathname)) return route.fulfill({status:200,...assets.get(url.pathname)});
            if (url.pathname.startsWith("/formacao/") && url.pathname.endsWith(".webp")) return route.fulfill({status:200,contentType:"image/svg+xml",body:placeholder});
            if (url.pathname === "/favicon.ico") return route.fulfill({status:204,body:""});
            unexpected.push(url.pathname); return route.abort();
          });
          const page = await context.newPage();
          page.on("pageerror", error => errors.push(error.message));
          await page.goto(origin+"/elite-research?lang="+locale, {waitUntil:"domcontentloaded"});
          await page.waitForFunction(() => document.querySelectorAll(".metrics .metric strong").length===6 && document.querySelector(".metrics .metric strong").textContent!=="N/D");
          const inspect = async () => page.evaluate(() => {
            const root = document.documentElement;
            const major = [...document.querySelectorAll("header, main, .hero, .source, .filters, .metrics, .charts, .panel, .markets, .toolgrid, .fields, .metric")];
            const overflow = major.map(el => {
              const r=el.getBoundingClientRect();
              return {selector:el.tagName.toLowerCase()+"."+el.className,left:r.left,right:r.right,client:el.clientWidth,scroll:el.scrollWidth};
            }).filter(el => el.left < -1 || el.right > root.clientWidth+1 || el.scroll > el.client+2);
            return {
              viewport:window.innerWidth, clientWidth:root.clientWidth, scrollWidth:root.scrollWidth,
              dir:root.dir, lang:root.lang, title:document.title, overflow,
              cards:[...document.querySelectorAll(".metrics .metric strong")].map(x=>x.textContent),
              tableContained:getComputedStyle(document.querySelector(".table-wrap")).overflowX==="auto",
              dateSource:document.querySelector(".source").textContent.trim(),
              theme:root.dataset.theme,
            };
          });
          const light = await inspect();
          const expectedLocale = locale === "pt" ? "pt-BR" : locale;
          assert.equal(light.viewport,width);
          assert.equal(light.clientWidth,width);
          assert.equal(light.dir,locale==="pt"?"ltr":"rtl");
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
          await page.locator("#theme").click();
          await page.waitForFunction(() => document.documentElement.dataset.theme==="dark");
          checkLayout(await inspect());
          assert.ok(apiCalls>=1);
          assert.deepEqual(errors,[]);
          assert.deepEqual(external,[]);
          assert.deepEqual(unexpected,[]);
        } finally { await context.close(); }
      });
    }
  } finally { await browser.close(); }
});
