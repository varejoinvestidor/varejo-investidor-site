import { expect, test } from "@playwright/test";
import { SUPPORTED_LOCALES } from "../src/i18n/locales";
import { verifiedLocalizedPath } from "../src/i18n/routing";

const guide = "/ferramentas/ichimoku";
const lab = "/ferramentas/laboratorio-de-trade";
for (const {width, theme} of [{width:390,theme:"light"},{width:1280,theme:"dark"}] as const) {
  test(`Guia Ichimoku PT abre o laboratório ${width}px ${theme}`, async ({page, context, baseURL}) => {
    await page.setViewportSize({width,height:844});
    await context.addCookies([{name:"varejo_language_gate_completed",value:"1",url:baseURL!}]);
    await page.addInitScript(pref => localStorage.setItem("varejo_site_theme",pref), theme);
    await page.route("**/api/**",route => route.abort());
    await page.goto(guide,{waitUntil:"domcontentloaded"});
    const region=page.getByRole("region",{name:"Pratique o Ichimoku no Laboratório de Trade"});
    await expect(region).toHaveCount(1);
    await expect(page.getByRole("link",{name:"Praticar no laboratório",exact:true})).toHaveAttribute("href","#laboratorio-de-trade");
    await region.scrollIntoViewIfNeeded();
    const cta=region.getByRole("link",{name:"Abrir Laboratório de Trade"});
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute("href",lab);
    await expect(page.locator("html")).toHaveAttribute("data-site-theme",theme);
    const dimensions=await region.evaluate(node => {
      const outer=node.getBoundingClientRect();
      const button=node.querySelector("a")!.getBoundingClientRect();
      return {left:outer.left,right:outer.right,buttonLeft:button.left,buttonRight:button.right,viewport:innerWidth};
    });
    expect(dimensions.left).toBeGreaterThanOrEqual(0);
    expect(dimensions.right).toBeLessThanOrEqual(dimensions.viewport+1);
    expect(dimensions.buttonLeft).toBeGreaterThanOrEqual(dimensions.left);
    expect(dimensions.buttonRight).toBeLessThanOrEqual(dimensions.right+1);
    await cta.click();
    await expect(page).toHaveURL(new RegExp(lab+"$"));
    await expect(page.getByRole("heading",{name:"Laboratório de Trade",exact:true})).toBeVisible();
    await expect(page.locator(".tl-terminal .vi-tools-kicker")).toContainText("Ichimoku");
    await expect(page.getByRole("link",{name:"Aprofunde a leitura do Ichimoku"})).toHaveAttribute("href",guide);
  });
}

for (const locale of SUPPORTED_LOCALES.filter(locale => locale !== "pt")) {
  test(`Guia ${locale} não encaminha ao piloto PT`, async ({page,context,baseURL}) => {
    await context.addCookies([{name:"varejo_language_gate_completed",value:"1",url:baseURL!}]);
    await page.route("**/api/**",route => route.abort());
    const path=verifiedLocalizedPath(guide,locale);
    expect(path).toBeTruthy();
    await page.goto(path!,{waitUntil:"domcontentloaded"});
    await expect(page.locator(".vi-ichimoku-guide")).toBeVisible();
    await expect(page.locator("#laboratorio-de-trade")).toHaveCount(0);
    await expect(page.locator('a[href="/ferramentas/laboratorio-de-trade"]')).toHaveCount(0);
    await expect(page).toHaveURL(url => url.pathname === path);
  });
}

const techniqueCases=[["ichimoku","Ichimoku"],["price","Price action"],["averages","Médias móveis"],["levels","Suporte e resistência"],["fibonacci","Fibonacci"],["bollinger","Bandas de Bollinger"],["pivot","Pivot Point"]] as const;
for(const width of [390,1280]){
  test(`Laboratório 84 desafios e sete técnicas ${width}px`,async({page,context,baseURL})=>{
    await page.setViewportSize({width,height:844});
    await context.addCookies([{name:"varejo_language_gate_completed",value:"1",url:baseURL!}]);
    await page.route("**/api/**",route=>route.abort());
    await page.goto(lab,{waitUntil:"domcontentloaded"});
    await expect(page.getByText("84 desafios de demonstração",{exact:true})).toBeVisible();
    await expect(page.getByText("7 técnicas",{exact:true})).toBeVisible();
    const terminal=page.locator(".tl-terminal");
    const allTitles=new Set<string>();
    for(const [key,label] of techniqueCases){
      if(width<800){
        const method=page.getByRole("combobox",{name:"Técnica"});
        await expect(method.locator("option")).toHaveCount(7);
        await method.selectOption(key);
        const challenge=page.getByRole("combobox",{name:"Desafio"});
        await expect(challenge.locator("option")).toHaveCount(12);
        for(const text of await challenge.locator("option").allTextContents())allTitles.add(text.replace(/^\d+\. /,""));
      }else{
        await page.locator(".tl-desktop-nav").getByRole("button",{name:label,exact:true}).click();
        const choices=page.locator(".tl-subtitle ~ button");
        await expect(choices).toHaveCount(12);
        for(const text of await choices.allTextContents())allTitles.add(text.replace(/^\d+\. /,""));
      }
      await expect(terminal.locator(".vi-tools-kicker")).toContainText(label);
      await expect(terminal.getByRole("button",{name:"Comprar",exact:true})).toBeDisabled();
      await expect(terminal.locator(".tl-review")).toHaveCount(0);
      if(key==="fibonacci"){
        await expect(terminal.getByTestId("trade-fibonacci-overlay")).toHaveCount(0);
        for(let i=0;i<17;i++)await terminal.getByRole("button",{name:"Próxima vela",exact:true}).click();
        await expect(terminal.getByTestId("trade-fibonacci-overlay")).toBeVisible();
        await expect(terminal.getByRole("button",{name:"Comprar",exact:true})).toBeEnabled();
        await terminal.getByRole("button",{name:"Comprar",exact:true}).click();
        await expect(terminal.getByRole("heading",{name:"Revisão da decisão"})).toBeVisible({timeout:10000});
        await expect(terminal.getByText(/Entrada .*Stop .*Alvo/)).toBeVisible();
      }
      if(key==="bollinger")await expect(terminal.getByTestId("trade-bollinger-overlay")).toBeVisible();
      if(key==="pivot")await expect(terminal.getByTestId("trade-pivot-overlay")).toBeVisible();
      const measure=await terminal.evaluate(node=>({right:node.getBoundingClientRect().right,viewport:innerWidth}));
      expect(measure.right).toBeLessThanOrEqual(measure.viewport+1);
    }
    expect(allTitles.size).toBe(84);
  });
}
