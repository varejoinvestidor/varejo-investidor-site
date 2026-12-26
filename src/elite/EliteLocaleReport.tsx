import { unstable_noStore as noStore } from "next/cache";
import EliteReportHubEntry from "../components/EliteReportHubEntry";
import type { Locale } from "../i18n";
import { loadPublicEliteHub } from "./loadPublicEliteHub";
import { buildEliteReportPageData } from "./eliteReportPageData";

export const eliteReportRevalidate = 60;

export async function EliteLocaleReport({ locale }: { locale: Locale }) {
  // Keep the rendered live state out of the Full Route Cache; the shared Data Cache remains.
  noStore();
  const hubData = await loadPublicEliteHub();
  return <EliteReportHubEntry initialLocale={locale} hubData={buildEliteReportPageData(hubData)} />;
}
