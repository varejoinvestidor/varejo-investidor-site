import { EliteReportAdmin } from "../../../../src/elite/admin/EliteReportAdmin";
import { fetchStaffEliteEditPage } from "../../../../src/elite/admin/operationQueries";
import { parseOperationSearch, parseOperationPage } from "../../../../src/elite/admin/operationPaging";
import { requirePublisherManagerPage } from "../../../../src/publisher/admin/requireAdminPage";

export default async function AdminEliteReportPage({searchParams}:{searchParams?:{q?:string;page?:string}}) {
  await requirePublisherManagerPage();

  const data = await fetchStaffEliteEditPage(parseOperationSearch(searchParams?.q),parseOperationPage(searchParams?.page));

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl text-paper">Relatório Elite</h2>
      <EliteReportAdmin
        operations={data.operations}
        monthly={data.monthly}
        operationPage={data.page}
        loadError={data.error}
        coverage={data.coverage}
      />
    </div>
  );
}
