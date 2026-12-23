import { getSocialEvidence, growthFromMeasurements, platforms, socialLanguageLabel, socialProfiles, statuses, type Profile } from "../../../../../src/analytics/admin/social/registry";

const natural = new Intl.NumberFormat("pt-BR");
const signed = new Intl.NumberFormat("pt-BR", { signDisplay: "exceptZero" });
const percent = new Intl.NumberFormat("pt-BR", { style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 1 });
const languageOrder = new Intl.Collator("pt-BR");
const link = "inline-flex min-h-[44px] items-center text-sm font-semibold text-gold underline underline-offset-2";
const input = "min-h-[44px] w-full min-w-0 rounded-md border border-line/25 admin-control px-3 text-sm text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";

type Props = { searchParams?: Record<string, string | string[] | undefined> };
const param = (value?: string | string[]) => typeof value === "string" ? value : "";
const day = (iso: string) => iso.split("-").reverse().join("/");

function ProfileCard({ profile }: { profile: Profile }) {
  const evidence = getSocialEvidence(profile.id);
  const growth = growthFromMeasurements(evidence.measurements);
  return (
    <article className="grid min-w-0 gap-3 rounded-xl border border-line/20 bg-paper/[0.02] p-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-paper/70">{profile.platform} · {profile.languages.map(socialLanguageLabel).join(" / ")}</p>
        <h4 className="mt-1 break-words font-semibold text-paper">{profile.label}</h4>
        <a href={profile.url} target="_blank" rel="noopener noreferrer" className={link}>Abrir perfil ↗</a>
        <p className="text-xs text-paper/70">{profile.inventorySource}</p>
      </div>
      <dl className="grid min-w-0 gap-2 text-sm">
        <div><dt className="text-paper/70">Status da última verificação</dt><dd className="font-semibold text-paper">{statuses[evidence.status?.status ?? "unverified"]}</dd>
          {evidence.status && <dd className="text-xs text-paper/70">{day(evidence.status.day)} · {evidence.status.source.label}</dd>}</div>
        <div><dt className="text-paper/70">Seguidores · última medição</dt><dd className="font-semibold tabular-nums text-paper">{growth.latest ? natural.format(growth.latest.count) : "Não verificado"}</dd>
          {growth.latest && <dd className="text-xs text-paper/70">{day(growth.latest.day)} · {growth.latest.source.url
            ? <a href={growth.latest.source.url} target="_blank" rel="noopener noreferrer" className="text-gold underline">{growth.latest.source.label}</a>
            : growth.latest.source.label}</dd>}</div>
        <div><dt className="text-paper/70">Crescimento entre medições</dt>
          <dd className="font-semibold tabular-nums text-paper">{growth.delta !== undefined ? `${signed.format(growth.delta)}${growth.ratio === undefined ? "" : ` (${percent.format(growth.ratio)})`}` : "Sem duas medições comparáveis"}</dd>
          {growth.latest && growth.previous && <dd className="text-xs text-paper/70">{day(growth.previous.day)} → {day(growth.latest.day)}</dd>}</div>
        <div><dt className="text-paper/70">Última publicação confirmada no painel</dt>
          <dd>{evidence.publication ? <><time dateTime={evidence.publication.day} className="block text-paper">{day(evidence.publication.day)}</time>
            <a href={evidence.publication.url} target="_blank" rel="noopener noreferrer" className={link}>{evidence.publication.label} ↗</a></> : "Não verificado"}</dd></div>
      </dl>
    </article>
  );
}

export default function SocialAccountsPage({ searchParams }: Props) {
  const platform = param(searchParams?.plataforma);
  const language = param(searchParams?.idioma);
  const status = param(searchParams?.status);
  const languages = [...new Set(socialProfiles.flatMap((profile) => profile.languages))].sort(
    (a, b) => languageOrder.compare(socialLanguageLabel(a), socialLanguageLabel(b)),
  );
  const filtered = socialProfiles.filter((profile) => (!platform || profile.platform === platform)
    && (!language || profile.languages.includes(language))
    && (!status || (getSocialEvidence(profile.id).status?.status ?? "unverified") === status));
  const withMeasurement = filtered.filter((profile) => growthFromMeasurements(getSocialEvidence(profile.id).measurements).latest).length;

  return (
    <section lang="pt-BR" dir="ltr" aria-labelledby="social-title" className="min-w-0 space-y-5">
      <div>
        <h3 id="social-title" className="text-2xl font-bold text-paper">Redes sociais</h3>
        <p className="mt-2 max-w-3xl text-sm text-paper/75">Inventário dos perfis oficiais identificados. A série começa em 13/12/2026; sem estimar valores anteriores. O painel não atualiza os números automaticamente.</p>
        <p className="mt-1 max-w-3xl text-sm text-paper/70">Uma publicação confirmada aqui não garante que seja a última do feed. Os totais de seguidores não são somados, pois uma pessoa pode seguir vários perfis.</p>
      </div>
      <form className="grid gap-3 rounded-xl border border-line/20 p-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Filtrar redes sociais">
        <label className="grid gap-1 text-sm font-semibold text-paper">Plataforma
          <select className={input} name="plataforma" defaultValue={platform}><option value="">Todas</option>{platforms.map((value) => <option key={value}>{value}</option>)}</select>
        </label>
        <label className="grid gap-1 text-sm font-semibold text-paper">Idioma
          <select className={input} name="idioma" defaultValue={language}><option value="">Todos</option>{languages.map((value) => <option key={value} value={value}>{socialLanguageLabel(value)}</option>)}</select>
        </label>
        <label className="grid gap-1 text-sm font-semibold text-paper">Status
          <select className={input} name="status" defaultValue={status}><option value="">Todos</option>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        </label>
        <button className={input + " self-end font-semibold"} type="submit">Aplicar filtros</button>
      </form>
      <p className="text-sm font-semibold text-paper" role="status">{filtered.length} de {socialProfiles.length} perfis · {withMeasurement} com medição no filtro</p>
      {!filtered.length && <p className="text-sm text-paper/75">Nenhum perfil corresponde a estes filtros.</p>}
      {platforms.map((name) => {
        const group = filtered.filter((profile) => profile.platform === name);
        if (!group.length) return null;
        return (
          <section className="space-y-3" key={name}>
            <h4 className="font-semibold text-paper">{name} <span className="text-sm text-paper/65">({group.length})</span></h4>
            <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">{group.map((profile) => <ProfileCard key={profile.id} profile={profile} />)}</div>
          </section>
        );
      })}
    </section>
  );
}
