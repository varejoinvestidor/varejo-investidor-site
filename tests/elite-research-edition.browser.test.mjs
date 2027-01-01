import test from "node:test";
import assert from "node:assert/strict";
import {readFile,mkdir} from "node:fs/promises";
import {createRequire} from "node:module";
import {join} from "node:path";
import {EDITION_LOCALES,renderEdition,sampleEdition} from "../src/elite/research/edition.mjs";
import {renderCatalog} from "../src/elite/research/catalog.mjs";
import {EDITION_COPY} from "../src/elite/research/editionCopy.mjs";
const dep=process.env.VI_PW_DIR;
assert.ok(dep);
const {chromium}=createRequire(join(dep,"package.json"))("playwright");
const css=await readFile(new URL("../public/elite-research-assets/edition.css",import.meta.url),"utf8");
const js=await readFile(new URL("../public/elite-research-assets/edition-ui.js",import.meta.url),"utf8");
const origin="https://vi-elite-fixture.invalid";
const out=process.env.VI_PDF_DIR;
const sample=sampleEdition();
test("24-language edition and A4 PDF QA, fixture only", {timeout:240_000},async t=>{
 const browser=await chromium.launch({headless:true});
 if(out)await mkdir(out,{recursive:true});
 try{
  for(const lang of EDITION_LOCALES)await t.test(lang,async()=>{
   const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
   const unexpected=[]; const errors=[];
   try{
    await ctx.route("**/*",async route=>{
     const u=new URL(route.request().url());if(u.origin!==origin){unexpected.push(u.origin);return route.abort();}
     if(u.pathname==="/elite-research-edition/preview")return route.fulfill({status:200,contentType:"text/html",body:renderEdition(sample,u.searchParams.get("lang"),{sample:true,market:u.searchParams.get("market")})});
     if(u.pathname==="/elite-research-editions")return route.fulfill({status:200,contentType:"text/html",body:renderCatalog({rows:[],kind:"all",lang:u.searchParams.get("lang"),page:1})});
     if(u.pathname==="/elite-research-assets/edition.css")return route.fulfill({status:200,contentType:"text/css",body:css});
     if(u.pathname==="/elite-research-assets/edition-ui.js")return route.fulfill({status:200,contentType:"application/javascript",body:js});
     if(u.pathname==="/favicon.ico")return route.fulfill({status:204,body:""});
     unexpected.push(u.pathname);return route.abort();
    });
    const page=await ctx.newPage();page.on("pageerror",e=>errors.push(e.message));
    await page.goto(origin+"/elite-research-edition/preview?lang="+lang);
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator(".edition-status.sample").textContent(),EDITION_COPY[lang][1]);
    assert.equal(await page.locator(".languages a").count(),24);
    assert.equal(await page.locator(".kpis article").count(),4);
    assert.equal(await page.locator("tbody tr").count(),3);
    const layout=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,dir:document.documentElement.dir}));
    assert.ok(layout.scroll<=layout.width+1,JSON.stringify(layout));
    assert.equal(layout.dir,["ar","fa","ur","he"].includes(lang)?"rtl":"ltr");
    const pdf=await page.pdf({path:out?join(out,"AMOSTRA-FICTICIA-VI-Elite-"+lang+".pdf"):undefined,format:"A4",printBackground:true,preferCSSPageSize:true});
    assert.equal(pdf.subarray(0,5).toString(),"%PDF-");assert.ok(pdf.length>10000);
    // Actual market filter changes verified KPI count and time-series bars, preserving overall edition ID.
    await page.locator('.market-tabs [href$="market=forex"]').click();
    assert.equal(await page.locator("tbody tr").count(),1);
    assert.equal(await page.locator(".barrow").count(),3);
    assert.ok(await page.locator(".market-scope").isVisible());
    await page.goto(origin+"/elite-research-editions?lang="+lang);
    assert.equal(await page.locator(".edition-card").count(),0);
    assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  });
 }finally{await browser.close();}
});
