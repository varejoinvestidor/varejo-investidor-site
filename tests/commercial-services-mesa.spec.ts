import { test, expect } from "@playwright/test";

const newServices = [
  ["mentoria-4h", "C9DD01F15", "R$ 4.000,00"],
  ["mentoria-10h", "CEFD9737B", "R$ 7.000,00"],
  ["consultoria-gold", "C3BECB4ED", "R$ 18.000,00"],
  ["consultoria-platinum", "CC2ACF68C", "R$ 29.000,00"],
] as const;

for (const width of [390, 1280]) {
  test(`PT Mesa ebook banner and direct service checkout URLs at ${width}px`, async ({ page }) => {
    await page.setViewportSize({width, height: 900});
    await page.goto("/mesa-proprietaria", { waitUntil: "domcontentloaded" });
    const card=page.locator("#vivendo-de-mesa-proprietaria");
    await expect(card).toBeVisible();
    await expect(card.getByRole("heading",{name:"Vivendo de Mesa Proprietária"})).toBeVisible();
    await expect(card.getByText("R$ 79,90",{exact:true})).toBeVisible();
    const cover = card.getByRole("img", {name:"Capa do ebook Vivendo de Mesa Proprietária"});
    const payment = card.locator("[data-mesa-purchase]");
    await expect(cover).toBeVisible();
    await expect(cover).toHaveAttribute("width","768");
    await expect(cover).toHaveAttribute("height","1200");
    await expect.poll(() => cover.evaluate(el => { const img = el as HTMLImageElement; return img.complete && img.naturalWidth > 0; })).toBeTruthy();
    await expect(payment.locator(":scope > *")).toHaveCount(3);
    await expect(payment.getByText("Pagamento único",{exact:true})).toBeVisible();
    await expect(payment).toHaveCSS("background-color","rgba(0, 0, 0, 0)");
    await expect(card).toHaveCSS("background-color","rgb(255, 255, 255)");
    const heading=card.getByRole("heading",{name:"Vivendo de Mesa Proprietária"});
    const cb=await cover.boundingBox(), hb=await heading.boundingBox(), pb=await payment.boundingBox();
    expect(cb && hb && pb).toBeTruthy();
    if (width===390) {
      expect(cb!.y+cb!.height).toBeLessThan(hb!.y);
      expect(hb!.y+hb!.height).toBeLessThan(pb!.y);
    } else {
      expect(cb!.x+cb!.width).toBeLessThan(hb!.x);
      expect(hb!.x+hb!.width).toBeLessThan(pb!.x+1);
    }

    await expect(card.getByRole("link",{name:"Compre agora"})).toHaveAttribute("href","https://lastlink.com/p/C31E62179/checkout-payment/");
    await expect(card.locator("a[href]")).toHaveCount(1);
    await expect(card.getByText(/110 páginas/)).toBeVisible();
    await expect(card.getByText("Disponível em breve",{exact:true})).toHaveCount(0);
    expect(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
    await page.getByRole("button",{name:"Escuro",exact:true}).last().click();
    expect(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
    await expect(card.getByText("R$ 79,90",{exact:true})).toBeVisible();
    await expect(card).toHaveCSS("background-color","rgb(5, 5, 5)");
    await expect(payment).toHaveCSS("background-color","rgba(0, 0, 0, 0)");
    await page.goto("/servicos",{waitUntil:"domcontentloaded"});
    for (const [id,code,price] of newServices) {
      const box=page.locator("article").filter({has:page.locator(`#${id}`)});
      await expect(box).toHaveCount(1);
      await expect(box.getByText(price,{exact:true})).toBeVisible();
      await expect(box.locator(`a[href="https://lastlink.com/p/${code}"]`)).toHaveCount(1);
    }
    for(const code of ["CD2963C67","C06E583A1","C5FB7AC16","C8CE5F9DB"]) {
      await expect(page.locator(`a[href*="${code}"]`)).toHaveCount(0);
    }
  });
}
for (const locale of ["en","ar","hi"]) {
  test(`Mesa localization ${locale} without Portuguese offer fallback`,async({page})=>{
    await page.setViewportSize({width:390,height:844});
    const r=await page.goto(`/${locale}/mesa-proprietaria`,{waitUntil:"domcontentloaded"});
    expect(r?.ok()).toBeTruthy();
    await expect(page.locator("main[lang]")).toHaveAttribute("lang",locale);
    await expect(page.locator("#vivendo-de-mesa-proprietaria")).toHaveCount(0);
  });
}
