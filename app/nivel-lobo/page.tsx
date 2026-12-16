import { headers } from "next/headers";
import { DEFAULT_LOCALE, isSupportedLocale } from "../../src/i18n";
import { AdvancedFormation } from "./AdvancedFormation";

export default async function FormationPage() {
  const requested = (await headers()).get("x-varejo-locale");
  return <AdvancedFormation level="lobo" locale={isSupportedLocale(requested) ? requested : DEFAULT_LOCALE} />;
}
