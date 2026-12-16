import { saveCorporateMember } from "../../../../../src/partners/adminActions";
import { requireAdminPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function CorporatePage() {
  await requireAdminPage();
  const db = createPublisherServiceClient();
  const entity = db ? (await db.from("partners_corporate_entities").select("*").eq("id", 1).maybeSingle()).data : null;
  const members = db ? (await db.from("partners_corporate_members").select("name, stake_percent, created_at").order("created_at")).data ?? [] : [];
  const sum = members.reduce((total, member) => total + Number(member.stake_percent), 0);
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">Estrutura societária</h2>
      <p className="text-sm text-paper/60">Sociedade independente prevista com {entity?.stake_percent ?? 20}% do Varejo Investidor. Status: {entity?.status ?? "structuring"}. Este painel não transfere quotas nem emite documento.</p>
      <p className="text-sm">Soma das participações individuais na sociedade independente: {sum}% de 100%.</p>
      <form action={saveCorporateMember} className="grid max-w-lg gap-2">
        <input name="name" required placeholder="Nome" className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="stake_percent" type="number" step="0.01" min="0" max="100" required placeholder="% na sociedade independente" className="border border-white/15 bg-transparent px-3 py-2" />
        <textarea name="notes" placeholder="Observação interna" className="border border-white/15 bg-transparent px-3 py-2" />
        <button className="bg-white px-4 py-2 text-sm font-bold text-black">Registrar sócio aprovado</button>
      </form>
      <ul className="text-sm">{members.map((member) => <li key={`${member.name}-${member.created_at}`}>{member.name}: {member.stake_percent}% da sociedade independente, equivalente a {(Number(member.stake_percent) * Number(entity?.stake_percent ?? 20) / 100).toLocaleString("pt-BR")}% indiretos no Varejo Investidor.</li>)}</ul>
    </div>
  );
}
