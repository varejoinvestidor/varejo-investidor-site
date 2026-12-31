import { expect, test } from "@playwright/test";
import { SUPPORTED_LOCALES, type SupportedLocale, localeToHtmlLang } from "../src/i18n/locales";
import { getSharedNavigationCopy } from "../src/i18n/sharedNavigationCopy";
import { localizedPath, TRADE_LAB_PATH } from "../src/i18n/routing";
import { getPlatformPath } from "../src/data/platformContent";

test.use({actionTimeout: 12_000});

for (const locale of SUPPORTED_LOCALES) {
  test(`shared tools footer ${locale} preserves individual platform links`, async ({page,context,baseURL})=>{
    await context.addCookies([{name:"varejo_language_gate_completed",value:"1",url:baseURL!}]);
    await page.setViewportSize({width:locale==="pt"||locale==="ar"||locale==="uk"?390:1280,height:900});
    await page.route("**/api/**",route=>route.abort());
    await page.goto(localizedPath("/",locale),{waitUntil:"networkidle"});
    const copy=getSharedNavigationCopy(locale);
    const group=page.locator("footer.institutional-footer").getByRole("navigation",{name:copy.platformsAndTools,exact:true});
    await expect(group).toHaveCount(1);
    await expect(group.getByRole("link",{name:copy.platforms,exact:true})).toHaveCount(0);
    await expect(group.getByRole("link",{name:copy.tools,exact:true})).toHaveAttribute("href",localizedPath("/ferramentas",locale));
    for(const [name,slug] of [["MetaTrader 5","metatrader-5"],["cTrader","ctrader"],["TradingView","tradingview"]] as const){
      await expect(group.getByRole("link",{name,exact:true})).toHaveAttribute("href",getPlatformPath(locale,slug));
    }
    const lab=group.getByRole("link",{name:"Laboratório de Trade",exact:true});
    if(locale==="pt"){
      await expect(lab).toHaveAttribute("href",TRADE_LAB_PATH);
      await expect(group.locator("a").first()).toHaveText("Laboratório de Trade");
      await lab.click();
      await expect(page).toHaveURL(url=>url.pathname===TRADE_LAB_PATH);
      await expect(page.getByRole("heading",{name:"Laboratório de Trade",exact:true})).toBeVisible();
      await expect(page.getByText("84 desafios de demonstração",{exact:true})).toBeVisible();
    }else{
      await expect(lab).toHaveCount(0);
      await expect(group.locator('a[href*="laboratorio-de-trade"]')).toHaveCount(0);
      await expect(page.locator("html")).toHaveAttribute("lang",localeToHtmlLang(locale));
    }
  });
}

for(const [path,width] of [["/",1280],["/sobre",390],["/ferramentas",1280]] as const){
  test(`footer Lab works on ${path} at ${width}px`,async({page,context,baseURL})=>{
    await context.addCookies([{name:"varejo_language_gate_completed",value:"1",url:baseURL!}]);
    await page.setViewportSize({width,height:844});
    await page.route("**/api/**",route=>route.abort());
    await page.goto(path,{waitUntil:"networkidle"});
    const lab=page.locator("footer.institutional-footer").getByRole("link",{name:"Laboratório de Trade",exact:true});
    await expect(lab).toHaveAttribute("href",TRADE_LAB_PATH);
    await lab.click();
    await expect(page).toHaveURL(url=>url.pathname===TRADE_LAB_PATH);
    await expect(page.getByRole("heading",{name:"Laboratório de Trade",exact:true})).toBeVisible();
  });
}

test("changing language from the Portuguese pilot keeps the chosen locale in Tools",async({page,context,baseURL})=>{
  await context.addCookies([{name:"varejo_language_gate_completed",value:"1",url:baseURL!}]);
  await page.setViewportSize({width:1280,height:900});
  await page.route("**/api/**",route=>route.abort());
  await page.goto(TRADE_LAB_PATH,{waitUntil:"networkidle"});
  await page.locator(".desktop-language-dropdown > summary").click();
  await page.locator(".desktop-language-dropdown").getByRole("button",{name:"English",exact:true}).click();
  await expect(page).toHaveURL(url=>url.pathname==="/en/ferramentas");
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  await expect(page.getByRole("heading",{name:"Laboratório de Trade",exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>localStorage.getItem("varejo_language"))).toBe("en");
  // Manually typed localized paths cannot leak Portuguese pilot content either.
  await page.goto("/en"+TRADE_LAB_PATH,{waitUntil:"networkidle"});
  await expect(page).toHaveURL(url=>url.pathname==="/en/ferramentas");
  await expect(page.locator("html")).toHaveAttribute("lang","en");
  await expect(page.getByRole("heading",{name:"Laboratório de Trade",exact:true})).toHaveCount(0);
});
