import { headers } from "next/headers";
import { isSupportedLocale } from "../../../src/i18n/locales";
import { loadGlobalCountryPanel } from "../../../src/data/loadGlobalCountryPanel";
import { GlobalCountryPanel } from "./GlobalCountryPanel";

export default async function Page({ searchParams }: { searchParams: { pais?: string | string[] } }) {
  const requested = headers().get("x-varejo-locale");
  const locale = isSupportedLocale(requested) ? requested : "pt";
  const snapshot = await loadGlobalCountryPanel();
  return <GlobalCountryPanel snapshot={snapshot} initialCountry={typeof searchParams.pais === "string" ? searchParams.pais : undefined} initialLanguage={locale === "pt" || locale === "uk" || locale === "ms" ? locale : "en"} />;
}
