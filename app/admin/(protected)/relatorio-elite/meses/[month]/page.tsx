import Link from "next/link";
import { notFound } from "next/navigation";
import { EliteReportAdmin } from "../../../../../../src/elite/admin/EliteReportAdmin";
import { fetchStaffEliteEditPage } from "../../../../../../src/elite/admin/operationQueries";
import {parseOperationSearch,parseOperationPage} from "../../../../../../src/elite/admin/operationPaging";
import { monthLabelFromIndex } from "../../../../../../src/elite/reportMonth";
import { requirePublisherManagerPage } from "../../../../../../src/publisher/admin/requireAdminPage";

export const dynamic = "force-dynamic";

export default async function MonthlyAdminPage({ params,searchParams }: { params: { month: string };searchParams?:{q?:string;page?:string} }) {
  await requirePublisherManagerPage();
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)) notFound();
  const [year, month] = params.month.split("-").map(Number);
  const data=await fetchStaffEliteEditPage(parseOperationSearch(searchParams?.q),parseOperationPage(searchParams?.page),{year,monthIndex:month-1});
  return (
    <div className="space-y-6">
      <Link href="/admin/relatorio-elite" className="text-gold hover:underline">Voltar aos relatórios</Link>
      <h2 className="font-serif text-3xl text-paper">Sinais de {monthLabelFromIndex(month - 1)}/{year}</h2>
      <p className="text-paper/65">{data.error?"N/D":data.page.totalOperations} sinais cadastrados neste mês. Use Editar para alterar uma operação.</p>
      <EliteReportAdmin operations={data.operations} monthly={data.monthly} operationPage={data.page} operationPageBase={`/admin/relatorio-elite/meses/${params.month}`} loadError={data.error} />
    </div>
  );
}
