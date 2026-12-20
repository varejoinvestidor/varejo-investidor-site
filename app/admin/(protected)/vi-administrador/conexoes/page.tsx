import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createPublisherServerClient } from "../../../../../src/publisher/supabase/server";
import { ADMIN_PREVIEW_COOKIE, effectiveAdminFunction } from "../../../../../src/publisher/admin/access";
import { getSocialEvidence, socialProfiles, type Platform } from "../../../../../src/analytics/admin/social/registry";

const rows: { title: string; platforms: Platform[]; scope: string }[] = [
  { title: "n8n", platforms: [], scope: "Sem registro de execução vinculada ao destino neste painel." },
  { title: "WhatsApp", platforms: ["WhatsApp"], scope: "Consulta a canais públicos não confirma a sessão de envio." },
  { title: "Meta", platforms: ["Facebook", "Instagram", "Threads"], scope: "Um comprovante de uma conta não verifica as outras." },
  { title: "Binance Square", platforms: ["Binance Square"], scope: "Contador indexado não confirma publicação ou credencial." },
  { title: "Supabase", platforms: [], scope: "A validação abaixo é apenas da sessão e do perfil deste Admin; não é uma verificação da infraestrutura." },
  { title: "Lastlink", platforms: [], scope: "Sem comprovante de conta ou processamento disponível neste painel." },
];

const dateLabel = (day: string) => day.slice(0, 10).split("-").reverse().join("/");
const localized = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

export default async function ConnectionsPage() {
  const db = createPublisherServerClient();
  if (!db) redirect("/admin/login");
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/admin/login?returnTo=/admin/vi-administrador/conexoes");
  const { data: profile } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin" || effectiveAdminFunction("admin", cookies().get(ADMIN_PREVIEW_COOKIE)?.value) !== "equipe") {
    redirect("/admin/acesso-bloqueado");
  }
  const checkedAt = new Date();

  return <div className="mx-auto max-w-6xl space-y-6">
    <header className="space-y-2">
      <Link className="text-sm text-paper underline underline-offset-4" href="/admin/vi-administrador">Voltar à visão geral</Link>
      <h1 className="font-serif text-3xl text-paper">Saúde das conexões</h1>
      <p className="text-sm text-paper/75">Somente leitura. N/D significa sem evidência disponível, não falha. Publicação confirmada não comprova que a credencial ainda funciona nem que a entrega ocorreu pelo n8n.</p>
    </header>
    <section aria-label="Serviços" className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((row) => {
        const supabase = row.title === "Supabase";
        const profiles = socialProfiles.filter((item) => row.platforms.includes(item.platform));
        const evidence = profiles.map((item) => getSocialEvidence(item.id));
        const lastChecked = evidence.flatMap((item) => item.status ? [item.status.day] : []).sort().pop();
        const lastPublished = evidence.flatMap((item) => item.publication ? [item.publication.day] : []).sort().pop();
        return <article key={row.title} className="min-w-0 rounded-xl border border-line/25 bg-paper/[0.02] p-4">
          <h2 className="text-lg font-semibold text-paper">{row.title}</h2>
          <dl className="mt-3 grid gap-2 break-words text-sm text-paper">
            <div><dt className="text-paper/75">Conta ou destino</dt><dd>{supabase ? "Perfil de direção validado" : profiles.length ? `${profiles.length} no inventário público` : "N/D"}</dd></div>
            <div><dt className="text-paper/75">Credencial ou sessão</dt><dd>{supabase ? "Sessão do Admin verificada" : "N/D"}</dd></div>
            <div><dt className="text-paper/75">Última verificação registrada</dt><dd>{supabase ? <time dateTime={checkedAt.toISOString()}>{localized.format(checkedAt)} BRT</time> : lastChecked ? <time dateTime={lastChecked}>{dateLabel(lastChecked)} · registro social</time> : "N/D"}</dd></div>
            <div><dt className="text-paper/75">Última entrega real confirmada</dt><dd>{lastPublished ? <time dateTime={lastPublished}>{dateLabel(lastPublished)} · registro social</time> : "N/D"}</dd></div>
          </dl>
          <p className="mt-3 text-xs text-paper/75">{row.scope}</p>
        </article>;
      })}
    </section>
  </div>;
}
