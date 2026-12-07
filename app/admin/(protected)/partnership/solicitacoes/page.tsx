import { saveInterestStatus } from "../../../../../src/partners/adminActions";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

const STATUSES = ["received", "review", "contacted", "meeting", "documents", "approved", "formalization", "active", "declined", "archived"];

export default async function ApplicationsPage(props: { searchParams?: Promise<{ category?: string; status?: string }> }) {
  const searchParams = await props.searchParams;
  const db = createPublisherServiceClient();
  let query = db?.from("partner_interest").select("id, category, name, email, country, language, status, created_at").order("created_at", { ascending: false }).limit(200);
  if (searchParams?.category) query = query?.eq("category", searchParams.category);
  if (searchParams?.status) query = query?.eq("status", searchParams.status);
  const rows = query ? (await query).data ?? [] : [];
  const columns = ["received", "review", "approved", "declined"];
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">Solicitações</h2>
      <form className="flex gap-2 text-sm">
        <input name="category" placeholder="Modalidade" defaultValue={searchParams?.category} className="border border-white/15 bg-transparent px-2 py-1" />
        <input name="status" placeholder="Status" defaultValue={searchParams?.status} className="border border-white/15 bg-transparent px-2 py-1" />
        <button className="border border-white/20 px-3">Filtrar</button>
      </form>
      <div className="grid gap-3 md:grid-cols-4">
        {columns.map((status) => (
          <div key={status} className="border border-white/10 p-3">
            <p className="text-xs uppercase text-paper/50">{status}</p>
            <p className="mt-2 text-2xl">{rows.filter((row) => (row.status ?? "received") === status).length}</p>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-white/10">
                <td className="py-2">{row.category}</td>
                <td>{row.name}</td>
                <td>{row.country}</td>
                <td>{row.language}</td>
                <td>
                  <form action={saveInterestStatus} className="flex gap-2">
                    <input type="hidden" name="id" value={row.id} />
                    <select name="status" defaultValue={row.status ?? "received"} className="border border-white/15 bg-transparent px-2 py-1">
                      {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                    <button className="text-xs uppercase">Salvar</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
