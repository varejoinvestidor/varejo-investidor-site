import LocalizedPartners from "../../src/components/partners/LocalizedPartners";
import { localizedPartnersCopy } from "../../src/components/partners/localizedPartnersCopy";
import { loadPartnersPublicSettings } from "../../src/partners/publicSettings";
import { buildPageMetadata } from "../../src/data/localeMetadata";

type NativeLocale = "uk" | "ms";

export function nativePartnersMetadata(locale: NativeLocale) {
  const copy = localizedPartnersCopy[locale];
  return buildPageMetadata("/partners", locale, { title: `${copy.badge} | Varejo Investidor`, description: copy.description });
}

export default async function NativePartnersPageView({ locale }: { locale: NativeLocale }) {
  const settings = await loadPartnersPublicSettings(locale);
  return <LocalizedPartners locale={locale} settings={settings} />;
}
