import { expect, test } from "@playwright/test";
import { eliteFaqCategories } from "../src/elite/faq/catalog";
import eliteFaqPt from "../src/elite/faq/pt.json";
import { eliteLocalWindows } from "../src/elite/faq/time";

test("Elite FAQ seed: 40 unique questions, eight topics and 12 priorities", () => {
  expect(eliteFaqPt).toHaveLength(40);
  expect(new Set(eliteFaqPt.map(item => item.slug)).size).toBe(40);
  expect(new Set(eliteFaqPt.map(item => item.category)).size).toBe(eliteFaqCategories.length);
  expect(eliteFaqPt.filter(item => item.priority)).toHaveLength(12);
  expect(eliteFaqPt.every(item => item.q && Array.from(item.a).length <= 600)).toBe(true);
});

test("reference windows reflect Paris daylight saving and date rollover", () => {
  expect(eliteLocalWindows(new Date("2026-01-15T14:00:00Z"), "Europe/Paris")).toEqual(["12:00 – 19:00", "01:00 (16/01) – 04:00 (16/01)"]);
  expect(eliteLocalWindows(new Date("2026-07-15T14:00:00Z"), "Europe/Paris")).toEqual(["13:00 – 20:00", "02:00 (16/07) – 05:00 (16/07)"]);
  expect(eliteLocalWindows(new Date("2026-07-15T14:00:00Z"), "America/Sao_Paulo")).toEqual(["08:00 – 15:00", "21:00 – 00:00 (16/07)"]);
});

for (const width of [390, 1280]) {
  test(`Elite FAQ at ${width}px in Portuguese`, async ({ page, context, baseURL }) => {
    await context.addCookies([{name: "varejo_language_selected",value: "true",url: baseURL!},
      {name: "varejo_language",value: "pt",url: baseURL!}]);
    await page.setViewportSize({width,height:900});
    await page.addInitScript((w) => { localStorage.setItem("varejo_language", "pt"); localStorage.setItem("varejo_site_theme", w < 800 ? "light" : "dark"); }, width);
    await page.goto("/sinais", { waitUntil:"domcontentloaded" });
    const faq=page.locator("#elite-faq");
    await expect(faq.getByRole("heading", { name: "Perguntas frequentes" })).toBeVisible({timeout:20000});
    await expect(faq.locator("article.elite-faq-item")).toHaveCount(40);
    expect(await faq.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(width < 800 ? "rgb(246, 248, 246)" : "rgb(16, 20, 21)");
    await expect(faq.locator('article button[aria-expanded="true"]')).toHaveCount(0);
    await expect(faq.getByRole("navigation").getByRole("button")).toHaveCount(9);
    const search=faq.getByRole("searchbox",{ name:"Buscar perguntas" });
    await search.fill("alavancagem");
    const q=faq.getByRole("button",{name:"O que é alavancagem e quais são seus riscos?", exact:true});
    await q.focus();
    await page.keyboard.press("Enter");
    await expect(q).toHaveAttribute("aria-expanded","true");
    await expect(faq.getByRole("region").filter({hasText:"margem"})).toBeVisible({timeout:20000});
    await search.fill("zzzz inexistente");
    await expect(faq.getByText(/Nenhuma pergunta encontrada/)).toBeVisible({timeout:20000});
    await search.fill("");
    await faq.getByRole("button",{name:"Metodologia Ichimoku"}).click();
    await expect(faq.locator(".elite-faq-item")).toHaveCount(5);
    await faq.getByLabel("Fuso horário para comparação").selectOption("Europe/Paris");
    await expect(faq.getByText(/Horário local \(Europe\/Paris\)/)).toBeVisible({timeout:20000});
    await expect(faq.getByText(/Exemplo hipotético/)).toBeVisible({timeout:20000});
    await expect(faq.getByRole("link",{name:"Ver planos do Canal Elite"})).toHaveAttribute("href","#elite-packages");
    await expect(faq.getByRole("link",{name:"Conhecer o Canal Lobo gratuito"})).toHaveAttribute("href","https://whatsapp.com/channel/0029VasGTTE6RGJD46g47c1h");
    await expect(faq.getByRole("link",{name:"Consultar relatórios históricos"})).toHaveAttribute("href","/relatorio-elite");
    const target=eliteFaqPt[0].slug;
    await page.goto(`/sinais#elite-faq-${target}`,{waitUntil:"domcontentloaded"});
    await expect(faq.locator(`#elite-faq-${target} button[aria-expanded="true"]`)).toBeVisible({timeout:20000});
    expect(await faq.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  });
}
