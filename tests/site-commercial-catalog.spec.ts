import { expect, test } from "@playwright/test";
import { SUPPORTED_LOCALES, translations } from "../src/i18n";
import { ELITE_OFFERS } from "../src/data/eliteLastlinkPricingPt";
import { getWhatsAppChannelUrl } from "../src/data/whatsappChannels";

test("all 22 locales use canonical channel and offer data", () => {
  expect(SUPPORTED_LOCALES).toHaveLength(22);
  for (const locale of SUPPORTED_LOCALES) {
    const copy = translations[locale];
    expect(copy.freeChannel.link).toBe(getWhatsAppChannelUrl(locale, "formiga"));
    expect(copy.pricing.plans.map(({ brl, usd }) => ({ brl, usd }))).toEqual(
      ELITE_OFFERS.map(({ total, usd }) => ({ brl: total, usd })),
    );
    expect(getWhatsAppChannelUrl(locale, "lobo")).toMatch(/^https:\/\/whatsapp\.com\/channel\//);
  }
  expect(getWhatsAppChannelUrl("pt", "formiga")).not.toBe(getWhatsAppChannelUrl("pt", "lobo"));
  expect(new Set(ELITE_OFFERS.map((offer) => offer.stripeUrl)).size).toBe(4);
});

test("public Research CTAs open the correct channels", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "varejo_language_gate_completed", value: "1", url: baseURL! }]);
  await page.route("**/api/**", (route) => route.abort());
  await page.goto("/sinais", { waitUntil: "domcontentloaded" });
  const lobo = page.getByRole("link", { name: "Entrar no Canal Lobo", exact: true });
  expect(await lobo.count()).toBeGreaterThan(0);
  for (const link of await lobo.all()) {
    await expect(link).toHaveAttribute("href", getWhatsAppChannelUrl("pt", "lobo")!);
  }
  await expect(page.getByRole("link", { name: "CONHECER CANAL FORMIGA", exact: true })).toHaveAttribute(
    "href", getWhatsAppChannelUrl("pt", "formiga")!,
  );
});
