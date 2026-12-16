import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";
import { isRtlLocale, localeToHtmlLang, type Locale } from "../src/i18n/locales";

async function requestLocale(path: string, cookie?: string) {
  const response = await middleware(new NextRequest(`https://www.varejoinvestidor.com${path}`, {
    headers: { "accept-language": "he, ar;q=0.8", ...(cookie ? {cookie} : {}) },
  }));
  assert.equal(response.headers.get("set-cookie"), null);
  const locale = response.headers.get("x-middleware-request-x-varejo-locale") as Locale;
  return { lang: localeToHtmlLang(locale), dir: isRtlLocale(locale) ? "rtl" : "ltr" };
}

test("admin uses pt-BR and LTR regardless of saved public language, alias or browser language", async () => {
  for (const path of ["/admin", "/admin/login", "/admin/vi-administrador", "/he/admin/vi-administrador"]) {
    assert.deepEqual(await requestLocale(path, "varejo_language=he"), { lang: "pt-BR", dir: "ltr" });
  }
  assert.deepEqual(await requestLocale("/admin/vi-administrador"), { lang: "pt-BR", dir: "ltr" });
});

test("Hebrew and Arabic public routes remain RTL, without changing language cookies", async () => {
  for (const lang of ["he", "ar"]) {
    assert.deepEqual(await requestLocale(`/${lang}/artigos`, "varejo_language=pt"), { lang, dir: "rtl" });
  }
  assert.deepEqual(await requestLocale("/artigos", "varejo_language=he"), { lang: "pt-BR", dir: "ltr" });
});

test("auth routes keep their existing locale behavior", async () => {
  assert.deepEqual(await requestLocale("/auth/callback", "varejo_language=he"), { lang: "he", dir: "rtl" });
});
