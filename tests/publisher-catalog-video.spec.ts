import { test, expect } from "@playwright/test";

test("public article API does not substitute fixed archive if source fails", async ({ request }) => {
  const response = await request.get("/api/public/artigos");
  const body = await response.json();
  expect(["current", "snapshot", "unavailable"]).toContain(body.source);
  if (body.source === "unavailable") {
    expect(response.status()).toBe(503);
    expect(body.articles).toEqual([]);
    expect(response.headers()["cache-control"]).toContain("no-store");
  } else {
    expect(response.status()).toBe(200);
    expect(Array.isArray(body.articles)).toBe(true);
    expect(body.updatedAt).toBeTruthy();
  }
});

test("mobile video requires explicit media choice, is muted inline and unloads on scroll", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const requests: string[] = [];
  await page.route(/https:\/\/(?:www\.)?youtube-nocookie\.com\/embed\/|https:\/\/player\.vimeo\.com\/video\//, async route => {
    requests.push(route.request().url());
    await route.fulfill({ contentType: "text/html", body: "<html><body>Player fixture</body></html>" });
  });
  await page.goto("/artigos");
  const details=page.locator(".portal-media-preferences");
  if(await details.count()) await details.locator("summary").click();
  const preference = page.getByRole("checkbox", {name:/Reproduzir vídeos automaticamente ao rolar/});
  const consent = page.getByRole("checkbox", { name: /Permitir o carregamento de players externos/ });
  test.skip(await consent.count() === 0, "Preview requires configured public portal videos");
  await expect(preference).toBeChecked();
  await expect(consent).not.toBeChecked();
  const cards = page.locator("[data-portal-video-playing]");
  const first = cards.first();
  await first.scrollIntoViewIfNeeded();
  await expect(first).toHaveAttribute("data-portal-video-playing", "false");
  expect(requests).toEqual([]);
  await consent.check();
  await first.scrollIntoViewIfNeeded();
  await expect(first).toHaveAttribute("data-portal-video-playing", "true");
  await expect(page.locator('[data-portal-video-playing="true"]')).toHaveCount(1);
  const frame = first.locator("iframe");
  if (await frame.count()) {
    const src = new URL((await frame.getAttribute("src"))!);
    expect(src.searchParams.get("autoplay")).toBe("1");
    expect(src.searchParams.get("mute")).toBe("1");
    expect(src.searchParams.get("playsinline")).toBe("1");
  } else {
    const native = first.locator("video");
    await expect(native).toHaveJSProperty("muted", true);
    await expect(native).toHaveJSProperty("playsInline", true);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(first).toHaveAttribute("data-portal-video-playing", "false");
  await expect(first.locator("iframe, video")).toHaveCount(0);
  await preference.uncheck();
  await expect(page.locator('[data-portal-video-playing="true"]')).toHaveCount(0);
  await page.reload();
  await details.locator("summary").click();
  await expect(preference).not.toBeChecked();
  await expect(consent).toBeChecked();
  await consent.uncheck();
  await page.reload();
  await details.locator("summary").click();
  await expect(consent).not.toBeChecked();
});

test("the first article page integrates videos among articles without separate highlights", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/artigos");
  await expect(page.locator(".editorial-featured")).toHaveCount(0);
  const grid = page.locator(".editorial-magazine-grid");
  await expect(grid).toBeVisible();
  const items = grid.locator(":scope > a.insight-editorial-card");
  const linksBefore = await items.evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
  expect(linksBefore.length).toBeGreaterThan(0);
  expect(new Set(linksBefore).size).toBe(linksBefore.length);
  const pinned = grid.locator(":scope > [data-portal-video-pinned=true]");
  if (await pinned.count()) {
    expect(await pinned.count()).toBeLessThanOrEqual(2);
    const articleCounts = await pinned.evaluateAll(nodes => nodes.map(node => {
      let count = 0;
      for (let sibling = node.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
        if (sibling.matches("a.insight-editorial-card")) count++;
      }
      return count;
    }));
    expect(articleCounts.every(count => count >= 1 && count <= 8)).toBeTruthy();
  }
  const more = page.getByRole("button", { name: "Carregar mais" });
  if (await more.count()) {
    await more.click();
    const linksAfter = await items.evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
    expect(linksAfter.slice(0, linksBefore.length)).toEqual(linksBefore);
    expect(new Set(linksAfter).size).toBe(linksAfter.length);
  }
});

test("theme tiles remain visible without horizontal overflow on desktop/mobile and RTL", async ({page}) => {
  for (const width of [390,430,1280]) {
    await page.setViewportSize({width,height:844});
    for (const path of ["/artigos","/ar/artigos"]) {
      await page.goto(path);
      const grid = page.locator(".editorial-category-grid");
      await expect(grid).toBeVisible();
      const metrics = await grid.evaluate(node => ({scroll:node.scrollWidth,client:node.clientWidth,display:getComputedStyle(node).display}));
      expect(metrics.display).toBe("grid");
      expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+2);
      await expect(grid.getByRole("button").first()).toBeVisible();
      if(path.startsWith("/ar/")) await expect(page.locator("main.vi-public-articles--hub")).toHaveAttribute("dir","rtl");
      const hero = page.locator(".editorial-hub-intro--compact");
      await expect(hero).toBeVisible();
      await expect(hero.locator("img")).toHaveCount(0);
    }
  }
});

test("dense cards preserve ordering, compact portrait and no stretching at desktop and mobile", async ({page}) => {
  for (const width of [390,430,1280,1363]) {
    await page.setViewportSize({width, height:900});
    await page.goto("/artigos");
    const grid=page.locator(".editorial-magazine-grid");
    await expect(grid).toBeVisible();
    const metrics=await grid.evaluate(node=>({scroll:node.scrollWidth,client:node.clientWidth,align:getComputedStyle(node).alignItems,
      portrait:Array.from(node.querySelectorAll(".portal-video-frame--short")).map(element=>({height:element.getBoundingClientRect().height,width:element.getBoundingClientRect().width}))}));
    expect(metrics.scroll).toBeLessThanOrEqual(metrics.client+2);
    expect(metrics.align).toBe("start");
    for(const portrait of metrics.portrait) {
      expect(portrait.height).toBeLessThanOrEqual(251);
      expect(portrait.width).toBeLessThanOrEqual(141);
    }
  }
});

test("catalog section spacing is compact in computed styles on desktop and mobile", async ({page}) => {
  for(const width of [390,430,1280,1363]) {
    await page.setViewportSize({width,height:900});
    await page.goto("/artigos");
    const styles=await page.locator("main.vi-public-articles--hub").evaluate(node=>{
      const hero=node.querySelector(".editorial-hub-intro--compact")!;
      return {
        heroBottom:parseFloat(getComputedStyle(hero).paddingBottom),
        content:[...node.querySelectorAll(".editorial-hub-categories,.editorial-hub-search,.editorial-hub-feed")].map(section=>({top:parseFloat(getComputedStyle(section).paddingTop),bottom:parseFloat(getComputedStyle(section).paddingBottom)}))
      };
    });
    expect(styles.heroBottom).toBeLessThanOrEqual(24);
    for(const section of styles.content) {
      expect(section.top).toBeLessThanOrEqual(24);
      expect(section.bottom).toBeLessThanOrEqual(24);
    }
  }
});

test("public header contains no video preferences; controls are contextual",async({page})=>{
  await page.goto("/artigos");
  await expect(page.locator(".editorial-hub-feed > div > .portal-playback-options")).toHaveCount(0);
  const details=page.locator(".portal-media-preferences");
  if(await details.count()) {
    await expect(details).toHaveCount(1);
    await expect(details).toHaveJSProperty("open",false);
    await expect(page.locator(".editorial-magazine-grid iframe, .editorial-magazine-grid video")).toHaveCount(0);
  }
});
