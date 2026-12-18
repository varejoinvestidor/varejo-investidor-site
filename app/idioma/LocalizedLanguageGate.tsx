import { Suspense } from "react";
import { headers } from "next/headers";
import { LanguageGateScreen } from "../../src/components/LanguageGateScreen";
import { LANGUAGE_CATALOG } from "../../src/i18n/languageCatalog";
import { suggestLocaleFromRequestHeaders } from "../../src/i18n/suggestLocale";
import { getIdiomaPageTitle } from "../../src/i18n/languageGateCopy";
import "../language-gate.css";

type NativeLocale = "uk" | "ms";

export const gateMetadata = (locale: NativeLocale) => ({
  title: getIdiomaPageTitle(locale),
  robots: { index: false, follow: true },
  alternates: { canonical: `/${locale}/idioma` },
});

export default function LocalizedLanguageGate({ locale }: { locale: NativeLocale }) {
  const initial = suggestLocaleFromRequestHeaders(headers());
  const name = LANGUAGE_CATALOG.find((item) => item.locale === initial.locale)?.nativeName ?? initial.locale;
  return <Suspense fallback={<main className="language-gate-loading grid min-h-screen place-items-center" lang={locale}>Varejo Investidor</main>}>
    <LanguageGateScreen fixedUiLocale={locale} initial={{ ...initial, uiLocale: locale }} countryLabel={null} languageName={name} />
  </Suspense>;
}
