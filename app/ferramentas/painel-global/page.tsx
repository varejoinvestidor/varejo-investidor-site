import type { Metadata } from "next";
import { headers } from "next/headers";
import { isSupportedLocale } from "../../../src/i18n/locales";
import { buildPageMetadata } from "../../../src/data/localeMetadata";
import { loadGlobalCountryPanel } from "../../../src/data/loadGlobalCountryPanel";
import { GlobalCountryPanel } from "./GlobalCountryPanel";

export function generateMetadata(): Metadata {
  const requested = headers().get("x-varejo-locale");
  const locale = isSupportedLocale(requested) ? requested : "pt";
  return buildPageMetadata("/ferramentas/painel-global", locale, {
    title: locale === "pt" ? "Painel Global: indicadores por país | Varejo Investidor" : "Global Dashboard: indicators by country | Varejo Investidor",
    description: locale === "pt"
      ? "Explore países no globo, compare indicadores econômicos e fiscais e consulte o período e a fonte de cada dado."
      : "Explore countries on the globe, compare economic and fiscal indicators, and see the reference period and source for each figure.",
  });
}

export default async function Page({ searchParams }: { searchParams: { pais?: string | string[] } }) {
  const requested = headers().get("x-varejo-locale");
  const locale = isSupportedLocale(requested) ? requested : "pt";
  const snapshot = await loadGlobalCountryPanel();
  return <GlobalCountryPanel snapshot={snapshot} initialCountry={typeof searchParams.pais === "string" ? searchParams.pais : undefined} initialLanguage={locale === "pt" ? "pt" : "en"} />;
}
