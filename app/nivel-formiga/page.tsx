import { headers } from "next/headers";
import { DEFAULT_LOCALE, isSupportedLocale } from "../../src/i18n";
import { FormigaFormation } from "./FormigaFormation";

export default async function NivelFormigaPage() {
  const requested = (await headers()).get("x-varejo-locale");
  return <FormigaFormation locale={isSupportedLocale(requested) ? requested : DEFAULT_LOCALE} />;
}
