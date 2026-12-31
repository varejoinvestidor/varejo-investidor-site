import { expect, test } from "@playwright/test";
import { ANALYTICS_NOTICE } from "../src/analytics/analyticsPrivacyNotice";
import { PREFERENCE_COPY, preferenceCopy } from "../src/analytics/analyticsPreferenceCopy";
import { CONSENT_ALLOW, CONSENT_COOKIE, CONSENT_DENY, CONSENT_VERSION } from "../src/analytics/measurementProtocol";
import { SUPPORTED_LOCALES } from "../src/i18n/locales";
import { localizedPath } from "../src/i18n/routing";
import { VISIT_STORAGE_KEY } from "../src/analytics/visitPreparation";

test.use({actionTimeout: 12_000});

for (const locale of SUPPORTED_LOCALES) {
  test(`fresh ${locale}: only a voluntary footer link, no measurement request`, async ({page, context, baseURL}) => {
    const width = ["en","de","he","ja","ms"].includes(locale) ? 1280 : 390;
    await page.setViewportSize({width,height:844});
    await context.addCookies([{name:"varejo_language_gate_completed",value:"1",url:baseURL!}]);
    const measurement: string[] = [];
    await page.route("**/api/**", route => {
      if (new URL(route.request().url()).pathname.startsWith("/api/analytics/")) measurement.push(route.request().url());
      return route.abort();
    });
    await page.goto(localizedPath("/",locale),{waitUntil:"networkidle"});
    const panel = page.locator("#analytics-preferences");
    await expect(panel).toHaveCount(1);
    await expect(panel).toHaveAttribute("lang",locale);
    await expect(panel).toHaveAttribute("dir",preferenceCopy(locale).dir);
    await expect(panel.locator(":scope > details")).not.toHaveAttribute("open","");
    await expect(panel.locator(":scope > details > summary")).toHaveText(ANALYTICS_NOTICE[locale][0]);
    await expect(panel.getByRole("button",{name:PREFERENCE_COPY[locale][2], includeHidden:true})).toBeHidden();
    await expect(panel.getByRole("button",{name:PREFERENCE_COPY[locale][3], includeHidden:true})).toBeHidden();
    await expect(panel.locator("#video-privacy-preferences")).toBeHidden();
    // The previous banner was fixed over the viewport. This element belongs in document flow.
    expect(await panel.evaluate(node => getComputedStyle(node).position)).not.toMatch(/fixed|sticky/);
    const placement=await panel.evaluate(node=>({top:node.getBoundingClientRect().top, height:window.innerHeight}));
    expect(placement.top).toBeGreaterThan(placement.height);
    expect(measurement).toEqual([]);
    expect(await page.evaluate(key=>({choice:localStorage.getItem("vi_analytics_choice"),visit:sessionStorage.getItem(key)}),VISIT_STORAGE_KEY)).toEqual({choice:null,visit:null});
    expect((await context.cookies()).some(c=>c.name===CONSENT_COOKIE)).toBe(false);
    await panel.locator(":scope > details > summary").click();
    await expect(panel.getByRole("button",{name:PREFERENCE_COPY[locale][2],exact:true})).toBeVisible();
    await expect(panel.getByRole("button",{name:PREFERENCE_COPY[locale][3],exact:true})).toBeVisible();
    expect(measurement).toEqual([]);
  });
}

for (const [path,locale,width] of [["/sobre","pt",1280],["/en/servicos","en",390],["/ar/canais-whatsapp","ar",390],["/idioma","pt",390]] as const) {
  test(`no automatic notice on ${path}`, async ({page,context,baseURL}) => {
    await context.addCookies([{name:"varejo_language_gate_completed",value:"1",url:baseURL!}]);
    await page.setViewportSize({width,height:844});
    await page.route("**/api/**",route=>route.abort());
    await page.goto(path,{waitUntil:"networkidle"});
    const panel=page.locator("#analytics-preferences");
    await expect(panel).toHaveCount(1);
    await expect(panel).toHaveAttribute("lang",locale);
    await expect(panel.locator(":scope > details")).not.toHaveAttribute("open","");
    await expect(panel.getByRole("button",{name:PREFERENCE_COPY[locale][2],includeHidden:true})).toBeHidden();
    expect(await panel.evaluate(node => getComputedStyle(node).position)).not.toMatch(/fixed|sticky/);
  });
}

test("real preference endpoint: explicit opt-in, saved choice, revocation and no pre-consent collection",async ({page,context,baseURL})=>{
  await context.addCookies([{name:"varejo_language_gate_completed",value:"1",url:baseURL!}]);
  await page.setViewportSize({width:390,height:844});
  const events:string[]=[];
  const preferences:string[]=[];
  await page.route("**/api/**",route=>{
    const req=route.request(),path=new URL(req.url()).pathname;
    if(path==="/api/analytics/preference"){
      preferences.push(req.method());
      return route.continue();
    }
    if(path.startsWith("/api/analytics/")){
      events.push(path);
      // No analytic writes to a database in local QA.
      return route.fulfill({status:204});
    }
    return route.abort();
  });
  await page.goto("/",{waitUntil:"networkidle"});
  const panel=page.locator("#analytics-preferences");
  const link=panel.locator(":scope > details > summary");
  expect(preferences).toEqual([]);expect(events).toEqual([]);
  await link.click();
  expect(preferences).toEqual([]);expect(events).toEqual([]);
  await panel.getByRole("button",{name:PREFERENCE_COPY.pt[2],exact:true}).click();
  await expect(panel.getByRole("status").first()).toHaveText(PREFERENCE_COPY.pt[4]);
  expect(await page.evaluate(()=>localStorage.getItem("vi_analytics_choice"))).toBe(CONSENT_VERSION+":allow");
  await expect.poll(async()=>(await context.cookies()).find(c=>c.name===CONSENT_COOKIE)?.value).toBe(CONSENT_ALLOW);
  await expect.poll(()=>events.length).toBeGreaterThan(0);
  await page.reload({waitUntil:"networkidle"});
  await expect(panel.locator(":scope > details")).not.toHaveAttribute("open","");
  await link.click();
  await expect(panel.getByRole("status").first()).toHaveText(PREFERENCE_COPY.pt[4]);
  await panel.getByRole("button",{name:PREFERENCE_COPY.pt[3],exact:true}).click();
  await expect(panel.getByRole("status").first()).toHaveText(PREFERENCE_COPY.pt[5]);
  await expect.poll(async()=>(await context.cookies()).find(c=>c.name===CONSENT_COOKIE)?.value).toBe(CONSENT_DENY);
  expect(await page.evaluate(()=>localStorage.getItem("vi_analytics_choice"))).toBe(CONSENT_VERSION+":deny");
  expect(await page.evaluate(key=>sessionStorage.getItem(key),VISIT_STORAGE_KEY)).toBeNull();
  const count=events.length, prefCount=preferences.length;
  await page.goto("/sobre",{waitUntil:"networkidle"});
  await expect(panel.locator(":scope > details")).not.toHaveAttribute("open","");
  expect(events).toHaveLength(count);
  expect(preferences).toHaveLength(prefCount);
});

test("declining on a fresh visit never produces a measurement event",async ({page,context,baseURL})=>{
  await context.addCookies([{name:"varejo_language_gate_completed",value:"1",url:baseURL!}]);
  const events:string[]=[];
  await page.route("**/api/**",route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==="/api/analytics/preference") return route.continue();
    if(path.startsWith("/api/analytics/")) events.push(path);
    return route.abort();
  });
  await page.goto("/en",{waitUntil:"networkidle"});
  const panel=page.locator("#analytics-preferences");
  await panel.locator(":scope > details > summary").click();
  await panel.getByRole("button",{name:PREFERENCE_COPY.en[3],exact:true}).click();
  await expect(panel.getByRole("status").first()).toHaveText(PREFERENCE_COPY.en[5]);
  await expect.poll(async()=>(await context.cookies()).find(c=>c.name===CONSENT_COOKIE)?.value).toBe(CONSENT_DENY);
  await page.reload({waitUntil:"networkidle"});
  await expect(panel.locator(":scope > details")).not.toHaveAttribute("open","");
  expect(events).toEqual([]);
});
