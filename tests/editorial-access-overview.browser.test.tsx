import React from "react";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {renderToStaticMarkup} from "react-dom/server";
import {chromium} from "playwright";
import {EditorialAccessOverview} from "../src/publisher/editorial/AccessOverview";
import type {EditorialDirectory,EditorialModuleGrant} from "../src/publisher/editorial/accessOverview";
const a="00000000-0000-0000-0000-000000000001",b="00000000-0000-0000-0000-000000000002";
const scope={network:"facebook",account_key:"fixture-"+("longaccount".repeat(9)),locale:"pt",operation:"receipt"};
const directory:EditorialDirectory={enabled:false,agents:[{user_id:a,label:"Fixture editor A",enabled:true,scopes:[scope]},{user_id:b,label:"Fixture editor B",enabled:true,scopes:[scope]}],audit:[]};
const modules:EditorialModuleGrant[]=[{user_id:a,module:"distribution"},{user_id:b,module:"distribution"}];
test("access audit is usable on mobile and desktop, light and dark, with long account keys",async()=>{
 const css=readFileSync(process.env.VI_OPS_CSS??"/tmp/vi-ops.css","utf8")+readFileSync("app/admin/admin.css","utf8");
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{})});
 try{for(const width of [390,1280])for(const theme of ["dark","light"]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const markup=renderToStaticMarkup(<EditorialAccessOverview directory={directory} modules={modules} applicationEnabled={false}/>);
  await page.setContent('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><main class="admin-shell p-3" data-admin-theme="'+theme+'">'+markup+'</main></body></html>');
  await page.getByText("Fixture editor A",{exact:false}).first().click();
  assert.ok(await page.getByText("UUID Auth:",{exact:false}).first().isVisible());
  assert.ok(await page.getByRole("region",{name:"Escopos compartilhados"}).isVisible());
  assert.equal(await page.locator("input, form, button").count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
  await page.close();
 }}finally{await browser.close();}
});
