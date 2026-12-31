import { strict as assert } from "node:assert";
import { test } from "node:test";
import { WEBSITE_LOCALE_ROUTE_GROUPS, isVerifiedWebsiteLocaleRoute } from "./websiteLocaleRoutes";
import { localeFromPublicPath, TRADE_LAB_PATH, verifiedLocalizedPath } from "./routing";
import { SUPPORTED_LOCALES } from "./locales";

test("UK/MS rollout checks the exact path, not the translated first segment only", () => {
  for (const locale of ["uk", "ms"] as const) {
    assert.equal(verifiedLocalizedPath("/en", locale), `/${locale}`);
    assert.equal(verifiedLocalizedPath("/en/articles", locale), `/${locale}/artigos`);
    assert.equal(verifiedLocalizedPath("/en/about", locale), `/${locale}/sobre`);
    assert.equal(verifiedLocalizedPath("/canais-whatsapp", locale), `/${locale}/canais-whatsapp`);
    assert.equal(verifiedLocalizedPath("/en/signals", locale), `/${locale}/sinais`);
    assert.equal(verifiedLocalizedPath("/en/services", locale), `/${locale}/servicos`);
    assert.equal(verifiedLocalizedPath("/en/education", locale), `/${locale}/educacao`);
    assert.equal(verifiedLocalizedPath("/plataformas", locale), `/${locale}/plataformas`);
    assert.equal(verifiedLocalizedPath("/platforms/ctrader", locale), `/${locale}/platforms/ctrader`);
    assert.equal(verifiedLocalizedPath("/platforms/unknown", locale), null);
    for (const market of ["forex", "acoes", "cripto", "etfs", "ouro", "petroleo", "commodities"]) {
      assert.equal(verifiedLocalizedPath("/" + market, locale), `/${locale}/${market}`);
    }
    assert.equal(verifiedLocalizedPath("/fundos-imobiliarios", locale), `/${locale}/fundos-imobiliarios`);
    assert.equal(verifiedLocalizedPath("/eventos", locale), `/${locale}/eventos`);
    assert.equal(verifiedLocalizedPath("/careers", locale), `/${locale}/careers`);
    assert.equal(verifiedLocalizedPath("/careers/slug", locale), `/${locale}/careers/slug`);
    assert.equal(verifiedLocalizedPath("/careers/slug/invalid", locale), null);
    for (const path of ['/select', '/private', '/ferramentas', '/ferramentas/calculadora-forex', '/ferramentas/calculadora-juros-compostos', '/ferramentas/raio-x-carteira-global', '/ferramentas/ichimoku']) { assert.equal(verifiedLocalizedPath(path, locale), `/${locale}${path}`); }
    assert.equal(verifiedLocalizedPath("/ferramentas/painel-global", locale), `/${locale}/ferramentas/painel-global`);
    assert.equal(verifiedLocalizedPath("/ferramentas/calendario-economico", locale), `/${locale}/ferramentas/calendario-economico`);
    assert.equal(verifiedLocalizedPath("/elite-report", locale), `/${locale}/elite-report`);
    assert.equal(verifiedLocalizedPath("/relatorio-elite", locale), null);
    for (const level of ["formiga", "lobo", "harpia"]) assert.equal(verifiedLocalizedPath(`/nivel-${level}`, locale), `/${locale}/nivel-${level}`);
    for (const path of ["/admin", "/artigos/sample/stale", "/artigos-english", "/ferramentas/ip", "/auth/login"]) {
      assert.equal(isVerifiedWebsiteLocaleRoute(locale, path), false);
      assert.equal(verifiedLocalizedPath(path, locale), null);
    }
    for (const path of WEBSITE_LOCALE_ROUTE_GROUPS.principal.filter((item) => !["/", "/artigos", "/sobre", "/canais-whatsapp", "/sinais", "/servicos", "/educacao", "/select", "/private", "/partners"].includes(item))) {
      assert.equal(verifiedLocalizedPath(path, locale), null);
    }
  }
  assert.equal(verifiedLocalizedPath("/servicos", "en"), "/en/servicos");
});

test("WhatsApp directory has an explicit canonical public locale", () => {
  assert.equal(localeFromPublicPath("/canais-whatsapp"), "pt");
  assert.equal(localeFromPublicPath("/en/canais-whatsapp"), "en");
  assert.equal(localeFromPublicPath("/fil/canais-whatsapp"), "tl");
  assert.equal(localeFromPublicPath("/ar/canais-whatsapp"), "ar");
});


test("the Portuguese trade lab is not advertised as a translation", () => {
  assert.equal(verifiedLocalizedPath(TRADE_LAB_PATH, "pt"), TRADE_LAB_PATH);
  for (const locale of SUPPORTED_LOCALES.filter(locale => locale !== "pt")) {
    assert.equal(verifiedLocalizedPath(TRADE_LAB_PATH, locale), null);
  }
});
