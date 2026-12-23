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
  const consent = page.getByRole("checkbox", { name: /Reproduzir vídeos automaticamente ao rolar/ });
  test.skip(await consent.count() === 0, "Preview requires configured public portal videos");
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
  await consent.uncheck();
  await expect(page.locator('[data-portal-video-playing="true"]')).toHaveCount(0);
});
