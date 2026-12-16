import { saveMarket } from "../../../../../src/partners/adminActions";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function MarketsPage() {
  const db = createPublisherServiceClient();
  const rows = db ? (await db.from("partners_markets").select("country_code, status, note").order("country_code")).data ?? [] : [];
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">Mercados e países</h2>
      <p className="text-sm text-paper/60">Sem registro, o site não afirma operação comercial no país.</p>
      <form action={saveMarket} className="grid max-w-lg gap-2">
        <input name="country_code" required maxLength={2} placeholder="BR" className="border border-white/15 bg-transparent px-3 py-2" />
        <select name="status" className="border border-white/15 bg-transparent px-3 py-2">
          <option value="interest">Interesse</option>
          <option value="developing">Em desenvolvimento</option>
          <option value="active">Ativo</option>
        </select>
        <input name="note" placeholder="Observação" className="border border-white/15 bg-transparent px-3 py-2" />
        <button className="bg-white px-4 py-2 text-sm font-bold text-black">Salvar mercado</button>
      </form>
      <ul className="text-sm">{rows.map((row) => <li key={row.country_code}>{row.country_code} · {row.status}{row.note ? ` · ${row.note}` : ""}</li>)}</ul>
    </div>
  );
}
