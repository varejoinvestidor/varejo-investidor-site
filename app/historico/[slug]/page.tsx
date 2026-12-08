import { notFound } from "next/navigation";
import { shareSummary } from "../../../src/seo/socialImage";
import HistoricalReportClient from "./HistoricalReportClient";
import MonthlyReportClient from "./MonthlyReportClient";
import { normalizedEliteReports } from "../../../src/data/eliteReports";
import { isAnnualHistoricoSlug, listHistoricoStaticSlugs, loadMonthReportPage } from "../../../src/elite/loadMonthReportPage";

export const revalidate = 120;

export async function generateStaticParams() {
  try {
    const slugs = await listHistoricoStaticSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    return normalizedEliteReports.map((report) => ({ slug: report.year }));
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  if (isAnnualHistoricoSlug(params.slug)) {
    const year = params.slug;
    if (!normalizedEliteReports.some((report) => report.year === year)) return { title: "Relatório Elite não encontrado", robots: { index: false } };
    return shareSummary(`/historico/${year}`, `Relatório Elite ${year} | Varejo Investidor`, `Consulte o desempenho consolidado, os resultados mensais e o histórico de sinais do Canal Elite em ${year}.`);
  }
  const data = await loadMonthReportPage(params.slug);
  if (!data) return { title: "Relatório mensal Elite | Varejo Investidor" };
  return shareSummary(`/historico/${params.slug}`, `${data.monthLabel}/${data.year} | Relatório mensal Elite | Varejo Investidor`, `Resultado consolidado e operações do Canal Elite em ${data.monthLabel}/${data.year}.`);
}

export default async function HistoricoSlugPage({ params }: { params: { slug: string } }) {
  if (isAnnualHistoricoSlug(params.slug)) {
    if (!normalizedEliteReports.some((report) => report.year === params.slug)) notFound();
    return <HistoricalReportClient year={params.slug} />;
  }

  const monthly = await loadMonthReportPage(params.slug);
  if (!monthly) notFound();

  return <MonthlyReportClient payload={monthly} />;
}
