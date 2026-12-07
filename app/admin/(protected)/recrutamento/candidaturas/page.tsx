import Link from "next/link";
import { ApplicationsBoard } from "../../../../../src/careers/ApplicationsBoard";
import { careersDb } from "../../../../../src/careers/queries";
import { applicationApplicant } from "../../../../../src/careers/applicantSnapshot";

export default async function CandidaturasPage({ searchParams }: { searchParams?: { q?: string; stage?: string; view?: string } }) {
  const db = careersDb();
  const { data: apps } = db
    ? await db.from("careers_applications").select("id, protocol, stage, created_at, job_id, candidate_id, profile_snapshot").order("created_at", { ascending: false }).limit(300)
    : { data: [] };
  const candidateIds = Array.from(new Set((apps ?? []).map((row) => row.candidate_id)));
  const jobIds = Array.from(new Set((apps ?? []).map((row) => row.job_id)));
  const { data: people } = db && candidateIds.length ? await db.from("careers_candidates").select("id, full_name, email, anonymized_at").in("id", candidateIds) : { data: [] };
  const { data: jobs } = db && jobIds.length ? await db.from("careers_jobs").select("id, code").in("id", jobIds) : { data: [] };
  const q = (searchParams?.q ?? "").toLowerCase();
  const rows = (apps ?? [])
    .map((app) => {
      const person = applicationApplicant(app.profile_snapshot, (people ?? []).find((item) => item.id === app.candidate_id));
      const job = (jobs ?? []).find((item) => item.id === app.job_id);
      return { id: app.id as string, protocol: app.protocol as string, stage: app.stage as string, name: person?.full_name ?? "—", email: person?.email ?? "", job: job?.code ?? "", created_at: app.created_at as string };
    })
    .filter((row) => !searchParams?.stage || row.stage === searchParams.stage)
    .filter((row) => !q || `${row.name} ${row.email} ${row.protocol} ${row.job}`.toLowerCase().includes(q));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-3xl text-paper">Candidaturas</h2>
        <a href={`/api/careers/export?q=${encodeURIComponent(searchParams?.q ?? "")}&stage=${encodeURIComponent(searchParams?.stage ?? "")}`} className="text-sm underline">Exportar CSV</a>
      </div>
      <form className="flex gap-2">
        <input name="q" defaultValue={searchParams?.q} placeholder="Busca" className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" />
        <input name="stage" defaultValue={searchParams?.stage} placeholder="Etapa" className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" />
        <button className="rounded border border-line/25 px-3 text-xs font-bold uppercase">Filtrar</button>
        <Link href="/admin/recrutamento/candidaturas?view=kanban" className="px-2 py-2 text-xs uppercase">Kanban</Link>
        <Link href="/admin/recrutamento/candidaturas?view=table" className="px-2 py-2 text-xs uppercase">Tabela</Link>
      </form>
      {searchParams?.view === "kanban" ? <ApplicationsBoard rows={rows} /> : (
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-paper/50"><tr><th>Protocolo</th><th>Nome</th><th>Vaga</th><th>Etapa</th><th>Data</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-white/10">
                <td className="py-2"><Link className="underline" href={`/admin/recrutamento/candidaturas/${row.id}`}>{row.protocol}</Link></td>
                <td>{row.name}</td>
                <td>{row.job}</td>
                <td>{row.stage}</td>
                <td>{String(row.created_at).slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {rows.length === 0 ? <p className="text-sm text-paper/60">Nenhuma candidatura.</p> : null}
    </div>
  );
}
