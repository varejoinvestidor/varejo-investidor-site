import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function PrivateFaqReportsPage() {
  await requireStaffPage();
  const db = createPublisherServiceClient();
  const events = db ? (await db.from("institutional_faq_events").select("kind, question_slug, language").eq("product", "private").order("created_at", { ascending: false }).limit(500)).data ?? [] : [];
  const counts = new Map<string, number>();
  for (const event of events) {
    if (event.kind !== "open" || !event.question_slug) continue;
    counts.set(event.question_slug, (counts.get(event.question_slug) ?? 0) + 1);
  }
  const ranking = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15);
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Relatórios do FAQ Private</h2>
      <p className="text-sm text-paper/60">Aberturas de perguntas não são contratações. Pesquisas com sequências numéricas longas não são armazenadas.</p>
      <p className="text-sm">Eventos recentes: {events.length}</p>
      <ul className="text-sm">
        {ranking.length ? ranking.map(([slug, count]) => <li key={slug}>{count} · {slug}</li>) : <li>Ainda não há aberturas registradas.</li>}
      </ul>
    </div>
  );
}
