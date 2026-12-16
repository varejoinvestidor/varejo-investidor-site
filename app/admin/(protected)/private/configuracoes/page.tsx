import { requireStaffPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function PrivateFaqSettingsPage() {
  await requireStaffPage();
  const db = createPublisherServiceClient();
  const settings = db ? (await db.from("institutional_faq_settings").select("product, search_enabled, section_visible, cta_url").eq("product", "private").maybeSingle()).data : null;
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-3xl">Configurações do FAQ Private</h2>
      <p className="max-w-3xl text-sm leading-7 text-paper/70">Patrimônio de referência: US$ 1 milhão. Relatórios mensais. Custódia na instituição escolhida pelo cliente. O atendimento usa o canal já publicado na página Private. Não há taxa de 0,70%, performance de 30% ou referência de 14% neste módulo.</p>
      <ul className="text-sm leading-7">
        <li>Pesquisa: {settings?.search_enabled === false ? "desligada" : "ligada"}</li>
        <li>Seção: {settings?.section_visible === false ? "oculta" : "visível"}</li>
        <li>Destino do CTA: {settings?.cta_url || "canal oficial já usado na página Private"}</li>
      </ul>
    </div>
  );
}
