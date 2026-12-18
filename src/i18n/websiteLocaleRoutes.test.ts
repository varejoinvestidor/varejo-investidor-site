import { strict as assert } from "node:assert";
import { test } from "node:test";
import { WEBSITE_LOCALE_ROUTE_GROUPS, isVerifiedWebsiteLocaleRoute } from "./websiteLocaleRoutes";
import { verifiedLocalizedPath } from "./routing";

test("UK/MS rollout checks the exact path, not the translated first segment only", () => {
  for (const locale of ["uk", "ms"] as const) {
    assert.equal(verifiedLocalizedPath("/en", locale), `/${locale}`);
    assert.equal(verifiedLocalizedPath("/en/articles", locale), `/${locale}/artigos`);
    assert.equal(verifiedLocalizedPath("/en/about", locale), `/${locale}/sobre`);
    for (const path of ["/admin", "/artigos/sample/stale", "/artigos-english", "/ferramentas/ip", "/auth/login"]) {
      assert.equal(isVerifiedWebsiteLocaleRoute(locale, path), false);
      assert.equal(verifiedLocalizedPath(path, locale), null);
    }
    for (const path of WEBSITE_LOCALE_ROUTE_GROUPS.principal.filter((item) => !["/", "/artigos", "/sobre"].includes(item))) {
      assert.equal(verifiedLocalizedPath(path, locale), null);
    }
  }
  assert.equal(verifiedLocalizedPath("/servicos", "en"), "/en/servicos");
});
