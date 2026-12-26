import { SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { savePartnersHero } from "../../../../../src/partners/adminActions";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function PartnersContentPage({ searchParams }: { searchParams?: { language?: string } }) {
  const language = SUPPORTED_LOCALES.find(l=>l===searchParams?.language)||"pt";
  const db = createPublisherServiceClient();
  const current = db ? (await db.from("partners_page_content").select("*").eq("language", language).maybeSingle()).data : null;
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl">Conteúdo da página</h2>
      {language==="pt"&&<p className="text-sm text-paper/70">A reestruturação de dezembro possui uma nova redação padrão. Textos anteriores permanecem guardados e só substituem o novo texto após revisão e publicação aqui.</p>}
      <form className="flex flex-wrap gap-2 text-xs">
        {SUPPORTED_LOCALES.map((locale) => <button key={locale} name="language" value={locale} className="border border-white/15 px-2 py-1">{locale}</button>)}
      </form>
      <form action={savePartnersHero} className="grid max-w-2xl gap-3">
        <input type="hidden" name="language" value={language} />
        <input name="hero_title" defaultValue={current?.hero_title ?? ""} placeholder="Título" className="border border-white/15 bg-transparent px-3 py-2" />
        <textarea name="hero_subtitle" defaultValue={current?.hero_subtitle ?? ""} placeholder="Subtítulo" className="border border-white/15 bg-transparent px-3 py-2" />
        <div className="flex gap-2">
          <button name="status" value="draft" className="border border-white/20 px-4 py-2 text-sm">Rascunho</button>
          <button name="status" value="published" className="bg-white px-4 py-2 text-sm font-bold text-black">Publicar</button>
        </div>
      </form>
    </div>
  );
}
