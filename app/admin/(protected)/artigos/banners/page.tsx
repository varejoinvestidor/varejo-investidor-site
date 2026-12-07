import { ArticlesPortalNav } from "../../../../../src/publisher/admin/ArticlesPortalNav";
import { requirePublisherManagerPage } from "../../../../../src/publisher/admin/requireAdminPage";
import { SUPPORTED_LOCALES } from "../../../../../src/i18n/locales";
import { portalCopy } from "../../../../../src/publisher/portal/copy";
import { dedicatedLoboChannel } from "../../../../../src/publisher/portal/queries";
import { savePortalBanner } from "../../../../../src/publisher/portal/actions";
import { createPublisherServiceClient } from "../../../../../src/publisher/supabase/service";

export default async function AdminArticleBannersPage(props: { searchParams?: Promise<{ language?: string }> }) {
  const searchParams = await props.searchParams;
  await requirePublisherManagerPage();
  const language = searchParams?.language || "pt";
  const copy = portalCopy(language);
  const db = createPublisherServiceClient();
  const current = db
    ? (await db.from("article_portal_banners").select("*").eq("language", language).eq("position", "lobo").maybeSingle()).data
    : null;
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <ArticlesPortalNav />
      <h2 className="font-serif text-3xl text-paper">Banners da página Artigos</h2>
      <p className="text-sm text-paper/60">Canal Nível Lobo. Sem canal próprio cadastrado, o banner fica oculto até esta configuração. Link oficial detectado: {dedicatedLoboChannel(language) ?? "nenhum"}.</p>
      <form className="flex flex-wrap gap-2 text-xs">
        {SUPPORTED_LOCALES.map((locale) => (
          <button key={locale} name="language" value={locale} className="border border-white/15 px-2 py-1">{locale}</button>
        ))}
      </form>
      <form action={savePortalBanner} className="grid gap-3">
        <input type="hidden" name="id" defaultValue={current?.id ?? ""} />
        <input type="hidden" name="language" value={language} />
        <input name="languages" placeholder="Aplicar também a outros idiomas, separados por vírgula" className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="internal_name" defaultValue={current?.internal_name ?? "Canal Nível Lobo"} className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="title" defaultValue={current?.title ?? copy.bannerTitle} className="border border-white/15 bg-transparent px-3 py-2" />
        <textarea name="subtitle" defaultValue={current?.subtitle ?? copy.bannerSubtitle} className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="extra" defaultValue={current?.extra ?? copy.bannerExtra} className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="cta" defaultValue={current?.cta ?? copy.bannerCta} className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="href" defaultValue={current?.href ?? dedicatedLoboChannel(language) ?? ""} placeholder="Link de destino https" className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="image_desktop" defaultValue={current?.image_desktop ?? ""} placeholder="Imagem desktop" className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="image_mobile" defaultValue={current?.image_mobile ?? ""} placeholder="Imagem mobile" className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="character_image" defaultValue={current?.character_image ?? "/characters/partners-etapa-lobo.webp"} className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="background" defaultValue={current?.background ?? "#050505"} className="border border-white/15 bg-transparent px-3 py-2" />
        <select name="status" defaultValue={current?.status ?? "published"} className="border border-white/15 bg-transparent px-3 py-2">
          <option value="draft">Rascunho</option>
          <option value="published">Publicado</option>
          <option value="archived">Desativado</option>
        </select>
        <input name="starts_at" type="datetime-local" defaultValue={current?.starts_at?.slice(0, 16) ?? ""} className="border border-white/15 bg-transparent px-3 py-2" />
        <input name="ends_at" type="datetime-local" defaultValue={current?.ends_at?.slice(0, 16) ?? ""} className="border border-white/15 bg-transparent px-3 py-2" />
        <label className="text-sm"><input type="checkbox" name="open_new_tab" defaultChecked={current?.open_new_tab !== false} /> Abrir em nova aba</label>
        <button className="bg-white px-4 py-2 text-sm font-bold text-black">Salvar banner</button>
      </form>
    </div>
  );
}
