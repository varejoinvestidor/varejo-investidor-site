import { EliteAdminSubnav } from "../../../../../src/elite/admin/EliteAdminSubnav";
import { ElitePerformanceAdmin } from "../../../../../src/elite/admin/ElitePerformanceAdmin";
import { fetchStaffElitePerformanceData } from "../../../../../src/elite/admin/operationQueries";
import {buildEliteAdminPerformanceSnapshot} from "../../../../../src/elite/admin/performanceSnapshot";
import {parseOperationPage} from "../../../../../src/elite/admin/operationPaging";
import { requirePublisherManagerPage } from "../../../../../src/publisher/admin/requireAdminPage";

import { redirect } from "next/navigation";
import { generateSignalArticle } from "../../../../../src/publisher/articles/actions";

export default async function AdminEliteDesempenhoPage({ searchParams }: { searchParams: { erro?: string;page?:string } }) {
  await requirePublisherManagerPage();

  const data = await fetchStaffElitePerformanceData();
  const snapshot=!data.error?buildEliteAdminPerformanceSnapshot(data.operations,data.monthly,parseOperationPage(searchParams.page)):null;

  return (
    <div className="mx-auto w-full min-w-0 max-w-[96rem] space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-gold">Relatório Elite</p>
        <h2 className="font-serif text-3xl text-paper md:text-4xl">Desempenho dos sinais</h2>
        <p className="max-w-2xl text-sm leading-6 text-paper/65">Confira os resultados públicos e prepare um relatório com os sinais do período para os clientes.</p>
      </header>
      <EliteAdminSubnav />
      <form className="admin-panel grid min-w-0 gap-4 p-4 sm:p-6" action={async (form) => {
        "use server";
        const result = await generateSignalArticle(String(form.get("period")), String(form.get("date")));
        if (result.ok && result.data) redirect(`/admin/artigos/${result.data.id}`);
        redirect(`/admin/relatorio-elite/desempenho?erro=${encodeURIComponent(result.ok ? "Falha ao criar artigo." : result.error)}`);
      }}>
        <div>
          <h3 className="text-base font-semibold text-paper">Gerar artigo de resultados</h3>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-paper/65">Cria um rascunho com saldo em pips, taxa de acerto por ativo e a lista dos sinais públicos do período. Nada é publicado automaticamente.</p>
        </div>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
          <label className="grid min-w-0 gap-2 text-sm font-semibold text-paper">Período
            <select className="min-h-11 w-full min-w-0 rounded-lg border border-paper/20 admin-control px-3 text-paper" name="period">
              {["Semanal", "Mensal", "Trimestral", "Semestral", "Anual"].map(label => <option key={label} value={label.toLowerCase()}>{label}</option>)}
            </select>
          </label>
          <label className="grid min-w-0 gap-2 text-sm font-semibold text-paper">Data dentro do período
            <input className="min-h-11 w-full min-w-0 rounded-lg border border-paper/20 admin-control px-3 text-paper" type="date" name="date" required defaultValue={new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" })} />
          </label>
          <button className="min-h-11 rounded-lg bg-gold px-5 py-2 text-sm font-bold text-ink sm:col-span-2 lg:col-span-1" type="submit">Gerar artigo</button>
        </div>
        {searchParams.erro && <p role="alert" className="w-full text-fall">{searchParams.erro}</p>}
      </form>
      <ElitePerformanceAdmin
        snapshot={snapshot}
        monthly={data.monthly}
        loadError={data.error}
      />
    </div>
  );
}
