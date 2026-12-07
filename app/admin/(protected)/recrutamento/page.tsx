import { seedCatalogAction } from "../../../../src/careers/actions";
import { careersDb, careersSchemaReady } from "../../../../src/careers/queries";

export default async function RecrutamentoOverview(
  props: {
    searchParams?: Promise<{ country?: string; department?: string; mode?: string; job?: string; from?: string; to?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const ready = await careersSchemaReady();
  const db = careersDb();
  const cards = [
    ["Vagas abertas", 0],
    ["Vagas encerradas", 0],
    ["Candidaturas", 0],
    ["Novas candidaturas", 0],
    ["Em análise", 0],
    ["Entrevistas agendadas", 0],
    ["Propostas enviadas", 0],
    ["Contratados", 0],
    ["Talentos cadastrados", 0],
  ] as [string, number][];
  const byCountry: { label: string; value: number }[] = [];
  const byMonth: { label: string; value: number }[] = [];
  if (ready && db) {
    const { data: jobs } = await db.from("careers_jobs").select("id,status,department_id,work_mode");
    const { data: apps } = await db.from("careers_applications").select("id,stage,created_at,job_id,candidate_id");
    const { data: candidates } = await db.from("careers_candidates").select("id,residence_country");
    const { count: talents } = await db.from("careers_talent_pool").select("id", { count: "exact", head: true });
    let jobRows = jobs ?? [];
    if (searchParams?.department) jobRows = jobRows.filter((job) => job.department_id === searchParams.department);
    if (searchParams?.mode) jobRows = jobRows.filter((job) => job.work_mode === searchParams.mode);
    if (searchParams?.job) jobRows = jobRows.filter((job) => job.id === searchParams.job);
    const jobIds = new Set(jobRows.map((job) => job.id));
    let applications = (apps ?? []).filter((app) => jobIds.has(app.job_id));
    if (searchParams?.from) applications = applications.filter((app) => app.created_at >= searchParams.from!);
    if (searchParams?.to) applications = applications.filter((app) => app.created_at <= `${searchParams.to}T23:59:59`);
    const candidateIds = new Set(applications.map((app) => app.candidate_id));
    const countryRows = (candidates ?? []).filter((row) => candidateIds.has(row.id));
    if (searchParams?.country) {
      const allowed = new Set(countryRows.filter((row) => row.residence_country === searchParams.country).map((row) => row.id));
      applications = applications.filter((app) => allowed.has(app.candidate_id));
    }
    const weekAgo = Date.now() - 7 * 86400000;
    cards[0][1] = jobRows.filter((job) => job.status === "published" || job.status === "scheduled").length;
    cards[1][1] = jobRows.filter((job) => job.status === "closed" || job.status === "archived").length;
    cards[2][1] = applications.length;
    cards[3][1] = applications.filter((app) => new Date(app.created_at).getTime() >= weekAgo).length;
    cards[4][1] = applications.filter((app) => app.stage === "analysis" || app.stage === "screening").length;
    cards[5][1] = applications.filter((app) => app.stage === "interview_initial" || app.stage === "interview_technical").length;
    cards[6][1] = applications.filter((app) => app.stage === "offer").length;
    cards[7][1] = applications.filter((app) => app.stage === "hired").length;
    cards[8][1] = talents ?? 0;
    const countryCount = new Map<string, number>();
    for (const row of countryRows) {
      const key = row.residence_country || "—";
      countryCount.set(key, (countryCount.get(key) ?? 0) + 1);
    }
    for (const [label, value] of countryCount) byCountry.push({ label, value });
    const monthCount = new Map<string, number>();
    for (const app of applications) {
      const label = String(app.created_at).slice(0, 7);
      monthCount.set(label, (monthCount.get(label) ?? 0) + 1);
    }
    for (const [label, value] of [...monthCount.entries()].sort()) byMonth.push({ label, value });
  }
  const maxCountry = Math.max(1, ...byCountry.map((row) => row.value));
  const maxMonth = Math.max(1, ...byMonth.map((row) => row.value));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-serif text-3xl text-paper">Recrutamento</h2>
        <form action={seedCatalogAction}>
          <button className="rounded border border-line/25 px-3 py-2 text-xs font-bold uppercase">Preparar catálogo</button>
        </form>
      </div>
      {!ready ? (
        <p className="rounded border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-paper/80">
          As tabelas de carreiras ainda não existem no banco. Aplique a migration e use Preparar catálogo. Nenhum número foi inventado.
        </p>
      ) : null}
      <form className="flex flex-wrap gap-2">
        <input name="country" placeholder="País (ISO)" defaultValue={searchParams?.country} className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" />
        <input name="department" placeholder="Departamento (id)" defaultValue={searchParams?.department} className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" />
        <input name="job" placeholder="Vaga (id)" defaultValue={searchParams?.job} className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" />
        <input name="mode" placeholder="Modalidade" defaultValue={searchParams?.mode} className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" />
        <input type="date" name="from" defaultValue={searchParams?.from} className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" />
        <input type="date" name="to" defaultValue={searchParams?.to} className="rounded border border-line/20 bg-transparent px-3 py-2 text-sm" />
        <button className="rounded border border-line/25 px-3 py-2 text-xs font-bold uppercase">Filtrar</button>
      </form>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="admin-panel p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-paper/55">{label}</p>
            <p className="mt-2 text-2xl text-paper">{ready ? value : "—"}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="admin-panel p-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-paper/60">Candidaturas por país</h3>
          <div className="mt-4 space-y-2">
            {byCountry.length === 0 ? <p className="text-sm text-paper/50">Sem candidaturas no filtro.</p> : null}
            {byCountry.map((row) => (
              <div key={row.label}>
                <div className="flex justify-between text-xs text-paper/70"><span>{row.label}</span><span>{row.value}</span></div>
                <div className="mt-1 h-2 bg-white/10"><div className="h-2 bg-[#0f8f56]" style={{ width: `${(row.value / maxCountry) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
        <section className="admin-panel p-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-paper/60">Evolução mensal</h3>
          <div className="mt-4 space-y-2">
            {byMonth.length === 0 ? <p className="text-sm text-paper/50">Sem série no período.</p> : null}
            {byMonth.map((row) => (
              <div key={row.label}>
                <div className="flex justify-between text-xs text-paper/70"><span>{row.label}</span><span>{row.value}</span></div>
                <div className="mt-1 h-2 bg-white/10"><div className="h-2 bg-[#3dce8a]" style={{ width: `${(row.value / maxMonth) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
