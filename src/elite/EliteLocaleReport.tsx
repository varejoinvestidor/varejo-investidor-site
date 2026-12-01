import EliteReportHubEntry from "../components/EliteReportHubEntry";
import type { Locale } from "../i18n";
import { loadPublicEliteHub } from "./loadPublicEliteHub";

export const eliteReportRevalidate = 60;

export async function EliteLocaleReport({ locale }: { locale: Locale }) {
  const hubData = await loadPublicEliteHub();
  return <EliteReportHubEntry initialLocale={locale} hubData={hubData} />;
}
