import { expect, test, type Locator, type Page } from "@playwright/test";

const FORMIGA = "https://whatsapp.com/channel/0029VbCvKci7IUYSbfKjGz0b";
const LOBO = "https://whatsapp.com/channel/0029VbDYtpI23n3g1vVJHp0v";
const OLD_ENGLISH = "0029VbBtwwfCXC3HTPFmzo0q";

type Event = { kind: string; elementKey?: string; locale?: string };

async function watch(page: Page) {
  const events: Event[] = [];
  // No test writes to a real analytics database or joins a WhatsApp channel.
  await page.context().route("https://whatsapp.com/channel/**", (route) => route.fulfill({ body: "Test channel" }));
  await page.route("**/api/analytics/event", async (route) => {
    events.push(route.request().postDataJSON() as Event);
    await route.fulfill({ status: 204 });
  });
  return events;
}

async function expectOneClick(
  page: Page,
  events: Event[],
  cta: Locator,
  href: string,
  key: string,
  nativeEvent?: "lobo_click" | "formiga_click",
) {
  await expect(cta).toHaveAttribute("href", href);
  const before = events.length;
  const [popup] = await Promise.all([page.waitForEvent("popup"), cta.click()]);
  await popup.waitForURL(href);
  await popup.close();
  await expect.poll(() => events.slice(before).filter((e) => e.kind === "click").length).toBe(1);
  // A duplicated generic beacon can arrive after the explicit named beacon.
  await expect.poll(() => events.slice(before).filter((e) => e.kind === "click").map(
    ({ elementKey, locale }) => [elementKey, locale],
  )).toEqual([[key, "ar"]]);
  if (nativeEvent) {
    await expect.poll(() => page.evaluate(() => (
      window as Window & { lastWhatsappPickerEvent?: string }
    ).lastWhatsappPickerEvent)).toBe(nativeEvent);
  }
}

test("Arabic home points Formiga and Lobo to separate Arabic destinations and records one click each", async ({ page }) => {
  const events = await watch(page);
  await page.goto("/ar");
  await expect.poll(() => events.some((event) => event.kind === "page_view")).toBe(true);
  await expect(page.locator("#home a[href*='" + OLD_ENGLISH + "']")).toHaveCount(0);

  await expectOneClick(page, events, page.locator("#home a[href='" + FORMIGA + "']"), FORMIGA, "home_formiga_click");
  await expectOneClick(page, events, page.locator("#home a[href='" + LOBO + "']"), LOBO, "home_lobo_click");
  await expectOneClick(page, events, page.locator("a[data-vi-no-track][href='" + FORMIGA + "']").filter({ hasText: /القناة/ }).last(), FORMIGA, "home_final_formiga_click");
  expect(events.filter((event) => event.kind === "click").map((event) => event.elementKey)).toEqual([
    "home_formiga_click", "home_lobo_click", "home_final_formiga_click",
  ]);
});

test("Arabic mobile menu points both levels to their own channels", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const events = await watch(page);
  await page.goto("/ar");
  await expect.poll(() => events.some((event) => event.kind === "page_view")).toBe(true);
  await page.locator(".mobile-menu-button").click();
  await expectOneClick(page, events, page.locator('[data-vi-track="nav_formiga_click"]'), FORMIGA, "nav_formiga_click");
  await expectOneClick(page, events, page.locator('[data-vi-track="nav_lobo_click"]'), LOBO, "nav_lobo_click");
});

test("WhatsApp picker still asks for a language, preserves its custom event and records repeated clicks separately", async ({ page }) => {
  const events = await watch(page);
  await page.addInitScript(() => {
    window.addEventListener("varejo:whatsapp-landing", (event) => {
      (window as Window & { lastWhatsappPickerEvent?: string }).lastWhatsappPickerEvent = (event as CustomEvent).detail.event;
    });
  });
  await page.goto("/canais-whatsapp");
  await expect(page.getByRole("heading", { name: "Escolha seu idioma", exact: true })).toBeVisible();
  await page.getByRole("button", { name: /العربية/ }).first().click();
  const formiga = page.locator('a[data-channel-level="formiga"]');
  const lobo = page.locator('a[data-channel-level="lobo"]');
  await expectOneClick(page, events, formiga, FORMIGA, "picker_formiga_click", "formiga_click");
  await expectOneClick(page, events, lobo, LOBO, "picker_lobo_click", "lobo_click");
  await expectOneClick(page, events, lobo, LOBO, "picker_lobo_click", "lobo_click");
});
