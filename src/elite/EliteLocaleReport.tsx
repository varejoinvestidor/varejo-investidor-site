import { headers } from "next/headers";
import { getEliteReportLocale } from "../data/eliteReportPaths";
import EliteReportHubEntry from "../components/EliteReportHubEntry";
import type { Locale } from "../i18n";
import { loadPublicEliteHub } from "./loadPublicEliteHub";

export const eliteReportRevalidate = 60;

export async function EliteLocaleReport({ locale }: { locale: Locale }) {
  const pathname = (await headers()).get("x-varejo-pathname");
  const reportLocale = (pathname ? getEliteReportLocale(pathname) : undefined) ?? locale;
  const hubData = await loadPublicEliteHub();
  return <EliteReportHubEntry initialLocale={reportLocale} hubData={hubData} />;
}
