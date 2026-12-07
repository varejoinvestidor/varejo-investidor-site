import Link from "next/link";
import { notFound } from "next/navigation";
import { EliteReportAdmin } from "../../../../../../src/elite/admin/EliteReportAdmin";
import { fetchStaffEliteData } from "../../../../../../src/elite/queries";
import { monthLabelFromIndex, parseReportMonth } from "../../../../../../src/elite/reportMonth";
import { requirePublisherManagerPage } from "../../../../../../src/publisher/admin/requireAdminPage";

export const dynamic = "force-dynamic";

export default async function MonthlyAdminPage(props: { params: Promise<{ month: string }> }) {
  const params = await props.params;
  await requirePublisherManagerPage();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)) notFound();
  const [year, month] = params.month.split("-").map(Number);
  const data = await fetchStaffEliteData();
  const operations = data.operations.filter(operation => {
    const report = parseReportMonth(operation.report_month);
    return report?.year === year && report.month_index === month - 1;
  });
  const monthly = data.monthly.filter(report => report.year === year && report.month_index === month - 1);
  return (
    <div className="space-y-6">
      <Link href="/admin/relatorio-elite" className="text-gold hover:underline">Voltar aos relatórios</Link>
      <h2 className="font-serif text-3xl text-paper">Sinais de {monthLabelFromIndex(month - 1)}/{year}</h2>
      <p className="text-paper/65">{operations.length} sinais cadastrados neste mês. Use Editar para alterar uma operação.</p>
      <EliteReportAdmin operations={operations} monthly={monthly} totalOperations={operations.length} loadError={data.error} />
    </div>
  );
}
