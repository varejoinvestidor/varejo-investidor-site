// Explicit operator action. Uses Playwright from the existing repo dependency.
// Usage: node scripts/export-elite-edition.mjs https://www.varejoinvestidor.com/elite-research-edition/<uuid> ./edition-pdfs
// For protected staging set ELITE_BROWSER_STORAGE_STATE to a local Playwright storage-state filename.
// Do not commit that file. Only official edition URLs accepted; no automatic messaging.
import {chromium} from "playwright";
import {mkdir} from "node:fs/promises";
import {resolve,join} from "node:path";
import {EDITION_LOCALES,uuid} from "../src/elite/research/edition.mjs";
const url=new URL(process.argv[2]??"");
const id=url.pathname.split("/").pop();
const allowedPreview=process.env.ELITE_APPROVED_PREVIEW_ORIGIN;
if(url.protocol!=="https:"||!uuid(id)||!url.pathname.startsWith("/elite-research-edition/")||url.username||url.password||!(url.origin==="https://www.varejoinvestidor.com"||(allowedPreview===url.origin&&url.hostname.endsWith(".vercel.app"))))throw Error("Use a verified HTTPS edition URL");
url.search="";url.hash=""; // PDF archive always contains the entire edition, never a filtered subset.
const output=resolve(process.argv[3]??"./edition-pdfs");await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({storageState:process.env.ELITE_BROWSER_STORAGE_STATE||undefined});
 const page=await context.newPage();
 for(const locale of EDITION_LOCALES){
  url.searchParams.set("lang",locale);
  const response=await page.goto(url.toString(),{waitUntil:"networkidle"});
  if(!response?.ok()||new URL(page.url()).origin!==url.origin||new URL(page.url()).pathname!==url.pathname||!(await page.locator("footer").innerText()).includes(id)||await page.locator(".edition-status.sample").count()||await page.locator(".market-scope").count())throw Error("Missing certified edition: "+locale);
  await page.evaluate(()=>document.fonts.ready);
  await page.pdf({path:join(output,"VI-Elite-"+id+"-"+locale+".pdf"),format:"A4",printBackground:true,preferCSSPageSize:true});
  console.log("Exported "+locale);
 }
 await context.close();
}finally{await browser.close();}
