import { saveCommercialRule, saveEquityPublication } from "../../../../../src/partners/adminActions";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function CommercialRulesPage() {
  const db = createPublisherServiceClient();
  const settings = db ? (await db.from("partners_settings").select("*").eq("id", 1).maybeSingle()).data : null;
  const history = db ? (await db.from("partners_commission_rules").select("affiliate_percent, leader_percent, house_percent, created_at").order("created_at", { ascending: false }).limit(8)).data ?? [] : [];
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">Produtos e comissões</h2>
      <p className="text-sm text-paper/60">A regra nova não altera comissões já registradas. Não há repasse automático. Lastlink permanece como está.</p>
      <form action={saveCommercialRule} className="grid max-w-lg gap-3">
        <input name="affiliate" type="number" defaultValue={settings?.affiliate_percent ?? 40} className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="leader" type="number" defaultValue={settings?.leader_percent ?? 20} className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="house" type="number" defaultValue={settings?.house_percent ?? 40} className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="note" placeholder="Nota da versão" className="border border-white/15 bg-transparent px-3 py-2" />
        <button className="bg-white px-4 py-2 text-sm font-bold text-black">Salvar regra</button>
      </form>
      <form action={saveEquityPublication} className="grid max-w-lg gap-2 text-sm">
        <label><input type="checkbox" name="section" defaultChecked={settings?.equity_section_public !== false} /> Publicar seção societária</label>
        <label><input type="checkbox" name="simulator" defaultChecked={settings?.equity_simulator_public === true} /> Publicar simulador societário</label>
        <button className="border border-white/20 px-4 py-2">Salvar publicação societária</button>
      </form>
      <ul className="text-sm text-paper/60">
        {history.map((row) => <li key={row.created_at}>{row.created_at}: {row.affiliate_percent}/{row.leader_percent}/{row.house_percent}</li>)}
      </ul>
    </div>
  );
}
