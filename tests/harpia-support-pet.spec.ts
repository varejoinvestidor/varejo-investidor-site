import { expect, test } from "@playwright/test";

test("Harpia support opens only the official WhatsApp destination and can be dismissed", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL! }]);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const pet = page.locator("[data-harpia-support]");
  await expect(pet).toBeVisible();
  await expect(pet.getByRole("link")).toHaveAttribute("href", "https://wa.me/5519983393147");
  await expect(pet.getByRole("link")).toContainText("Falar com suporte");
  await pet.getByRole("button", { name: "Fechar atendimento da Harpia" }).click();
  await expect(pet).toHaveCount(0);
  await page.goto("/en", { waitUntil: "domcontentloaded" });
  await expect(pet).toHaveCount(0);
});

test("Harpia support is localized, fits a mobile viewport and respects reduced motion", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL! }]);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ar", { waitUntil: "domcontentloaded" });
  const pet = page.locator("[data-harpia-support]");
  await expect(pet.getByRole("link")).toContainText("تحدث مع الدعم");
  await expect(pet).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const box = await pet.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360);
  const animation = await pet.locator("span[aria-hidden='true']").first().evaluate(el => getComputedStyle(el).animationName);
  expect(animation).toBe("none");
});
