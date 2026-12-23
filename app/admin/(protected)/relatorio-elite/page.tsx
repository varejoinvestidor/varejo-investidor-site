import { EliteReportAdmin } from "../../../../src/elite/admin/EliteReportAdmin";
import { fetchStaffEliteData } from "../../../../src/elite/queries";
import { requirePublisherManagerPage } from "../../../../src/publisher/admin/requireAdminPage";

export default async function AdminEliteReportPage() {
  await requirePublisherManagerPage();

  const data = await fetchStaffEliteData();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-3xl text-paper">Relatório Elite</h2><a className="rounded border border-line/30 px-4 py-2 text-sm font-semibold text-paper" href="/admin/relatorio-elite/research">Conferência de resultados</a></div>
      <EliteReportAdmin
        operations={data.operations}
        monthly={data.monthly}
        totalOperations={data.totalOperations}
        loadError={data.error}
      />
    </div>
  );
}
