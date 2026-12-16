import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function PartnersReportsPage() {
  const db = createPublisherServiceClient();
  async function count(table: string, filter?: { column: string; value: string }) {
    if (!db) return null;
    let query = db.from(table).select("*", { count: "exact", head: true });
    if (filter) query = query.eq(filter.column, filter.value);
    const { count: value, error } = await query;
    if (error) return null;
    return value ?? 0;
  }
  const cards = [
    ["Afiliados cadastrados", await count("partnership_partners", { column: "kind", value: "affiliate" })],
    ["Líderes cadastrados", await count("partnership_partners", { column: "kind", value: "leader" })],
    ["Solicitações", await count("partner_interest")],
    ["Interesse societário", await count("partner_interest", { column: "category", value: "economic" })],
    ["Projetos de escritório", await count("partner_interest", { column: "category", value: "office" })],
    ["Mercados ativos", await count("partners_markets", { column: "status", value: "active" })],
  ] as const;
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">Relatórios</h2>
      <p className="text-sm text-paper/60">Vendas, receita elegível e comissões pagas só aparecem quando a integração correspondente tiver registros. Números ausentes não são estimados.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map(([label, value]) => (
          <article key={label} className="border border-white/10 p-4">
            <p className="text-xs uppercase text-paper/50">{label}</p>
            <p className="mt-2 text-2xl">{value === null ? "—" : value}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
