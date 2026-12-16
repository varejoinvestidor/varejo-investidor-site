import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function SelectFaqReportsPage() {
  await requireStaffPage();
  const db = createPublisherServiceClient();
  const events = db ? (await db.from("institutional_faq_events").select("kind, question_slug").eq("product", "select").order("created_at", { ascending: false }).limit(400)).data ?? [] : [];
  const counts = new Map<string, number>();
  for (const event of events) {
    if (event.kind === "open" && event.question_slug) counts.set(event.question_slug, (counts.get(event.question_slug) ?? 0) + 1);
  }
  const ranking = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Relatórios do FAQ Select</h2>
      <p className="text-sm text-paper/60">Aberturas não são contratações. Eventos recentes: {events.length}.</p>
      <ul className="text-sm">{ranking.length ? ranking.map(([slug, count]) => <li key={slug}>{count} · {slug}</li>) : <li>Ainda não há aberturas registradas.</li>}</ul>
    </div>
  );
}
