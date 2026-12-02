import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function PrivateFaqHistoryPage() {
  await requireStaffPage();
  const db = createPublisherServiceClient();
  const rows = db ? (await db.from("institutional_faq_history").select("id, language, actor, created_at, snapshot").order("created_at", { ascending: false }).limit(40)).data ?? [] : [];
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Histórico do FAQ Private</h2>
      <ul className="space-y-2 text-sm">
        {rows.length ? rows.map((row) => (
          <li key={row.id} className="border border-white/10 px-3 py-2">{row.created_at} · {row.language} · {row.actor} · {row.snapshot?.status}</li>
        )) : <li>Nenhuma alteração registrada.</li>}
      </ul>
    </div>
  );
}
