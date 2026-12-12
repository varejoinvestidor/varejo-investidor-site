import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_PREVIEW_COOKIE, accessDecision } from "../../../../src/publisher/admin/access";
import { AdminIcon } from "../../../../src/publisher/admin/AdminIcon";
import { getPublisherSession } from "../../../../src/publisher/supabase/server";
import { APP_ADMIN_PATH, APP_FEED_SETTINGS_KEY, appFeedOrderFromSetting } from "../../../../src/mobileApp/controlModel";
import { appFeedReadConfigured } from "../../../../src/mobileApp/settings";
import { AppControls } from "./AppControls";

export default async function AdminAplicativoPage() {
  const { supabase, user, profile } = await getPublisherSession();
  if (!user || !supabase) redirect("/admin/login?returnTo=/admin/aplicativo");
  if (profile?.role !== "admin" || !accessDecision(APP_ADMIN_PATH, "admin", cookies().get(ADMIN_PREVIEW_COOKIE)?.value).allowed) {
    redirect("/admin");
  }
  const { data, error } = await supabase.from("site_settings").select("value").eq("key", APP_FEED_SETTINGS_KEY).maybeSingle();

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <header>
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-gold"><AdminIcon name="app" /> Varejo Admin</p>
        <h1 className="font-serif text-3xl tracking-tight text-paper sm:text-4xl">Aplicativo</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper/65">
          Ajuste a vitrine pública em português e veja como ficam os avisos no celular. O painel não modifica cadastros, posições ou progresso do jogo.
        </p>
      </header>
      <AppControls current={appFeedOrderFromSetting(data?.value)} storageAvailable={!error && appFeedReadConfigured()} />
      <section className="grid gap-3 sm:grid-cols-2" aria-label="Painéis de conteúdo do app">
        <Link href="/admin/artigos" prefetch={false} className="rounded-xl border border-line/15 bg-paper/[0.02] p-4 hover:border-gold/40">
          <span className="flex items-center gap-2 font-semibold text-paper"><AdminIcon name="article" /> Gerenciar artigos</span>
          <span className="mt-1 block text-sm leading-relaxed text-paper/65">O app lê os artigos e vídeos públicos em português publicados no Publisher.</span>
        </Link>
        <Link href="/admin/relatorio-elite" prefetch={false} className="rounded-xl border border-line/15 bg-paper/[0.02] p-4 hover:border-gold/40">
          <span className="flex items-center gap-2 font-semibold text-paper"><AdminIcon name="research" /> Gerenciar relatórios</span>
          <span className="mt-1 block text-sm leading-relaxed text-paper/65">O app lê os resultados públicos do Relatório Elite. As operações privadas não são compartilhadas.</span>
        </Link>
      </section>
    </div>
  );
}
