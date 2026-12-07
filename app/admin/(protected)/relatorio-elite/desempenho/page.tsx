import { EliteAdminSubnav } from "../../../../../src/elite/admin/EliteAdminSubnav";
import { ElitePerformanceAdmin } from "../../../../../src/elite/admin/ElitePerformanceAdmin";
import { fetchStaffEliteData } from "../../../../../src/elite/queries";
import { requirePublisherManagerPage } from "../../../../../src/publisher/admin/requireAdminPage";

import { redirect } from "next/navigation";
import { generateSignalArticle } from "../../../../../src/publisher/articles/actions";

export default async function AdminEliteDesempenhoPage(props: { searchParams: Promise<{ erro?: string }> }) {
  const searchParams = await props.searchParams;
  await requirePublisherManagerPage();

  const data = await fetchStaffEliteData();

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl text-paper">Relatório Elite, Desempenho</h2>
      <EliteAdminSubnav />
      <form className="admin-panel flex flex-wrap items-end gap-4 p-5" action={async (form) => {
        "use server";
        const result = await generateSignalArticle(String(form.get("period")), String(form.get("date")));
        if (result.ok && result.data) redirect(`/admin/artigos/${result.data.id}`);
        redirect(`/admin/relatorio-elite/desempenho?erro=${encodeURIComponent(result.ok ? "Falha ao criar artigo." : result.error)}`);
      }}>
        <label>Período<select className="block bg-ink p-2" name="period">
          {["Semanal", "Mensal", "Trimestral", "Semestral", "Anual"].map(label => <option key={label} value={label.toLowerCase()}>{label}</option>)}
        </select></label>
        <label>Data dentro do período<input className="block bg-ink p-2" type="date" name="date" required defaultValue={new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" })} /></label>
        <button className="rounded bg-gold px-4 py-2 text-ink" type="submit">Gerar artigo</button>
        {searchParams.erro && <p role="alert" className="w-full text-fall">{searchParams.erro}</p>}
      </form>
      <ElitePerformanceAdmin
        operations={data.operations}
        monthly={data.monthly}
        totalOperations={data.totalOperations}
        loadError={data.error}
      />
    </div>
  );
}
