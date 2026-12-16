import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function SelectFaqHistoryPage() {
  await requireStaffPage();
  const db = createPublisherServiceClient();
  const rows = db ? (await db.from("institutional_faq_audit_logs").select("id, action, actor, created_at").eq("product", "select").order("created_at", { ascending: false }).limit(40)).data ?? [] : [];
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Histórico do FAQ Select</h2>
      <ul className="text-sm">{rows.length ? rows.map((row) => <li key={row.id}>{row.created_at} · {row.action} · {row.actor}</li>) : <li>Nenhuma alteração registrada.</li>}</ul>
    </div>
  );
}
