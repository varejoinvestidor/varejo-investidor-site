import { withEstablishedLocaleCopy, type EstablishedLocale } from "../../src/i18n/locales";
import Link from "next/link";
import { EditorialCardIllustration } from "../../src/components/EditorialCardIllustration";
import { eliteReportPaths } from "../../src/data/eliteReportPaths";
import { isLimitedWebsiteLocale, isSupportedLocale, type SupportedLocale } from "../../src/i18n/locales";
import { localizedPath, verifiedLocalizedPath } from "../../src/i18n/routing";
import { pt, type AboutEcosystemCopy } from "./ecosystem-copy";
import { eu } from "./ecosystem-eu";
import { asia } from "./ecosystem-asia";
import { other } from "./ecosystem-other";
import nativeAbout from "../../src/data/aboutRollout.json";


const copy: Record<SupportedLocale, AboutEcosystemCopy> = withEstablishedLocaleCopy({ pt, ...eu, ...asia, ...other } satisfies Record<EstablishedLocale, AboutEcosystemCopy>);
const cards = [
  { href: "/educacao", art: "study" },
  { href: "/sinais", art: "analysis" },
  { href: "/select", art: "select" },
  { href: "/private", art: "institutions" },
] as const;

export function EcosystemSection({ locale }: { locale: string }) {
  const language = isSupportedLocale(locale) ? locale : "pt";
  const rolloutLocale = isLimitedWebsiteLocale(language) ? language : null;
  const t = rolloutLocale ? nativeAbout[rolloutLocale].ecosystem : copy[language];
  return (
    <section id="ecossistema" aria-labelledby="ecossistema-title" className="border-y border-ink/[0.08] bg-paper px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <h2 id="ecossistema-title" className="text-balance font-serif text-4xl leading-[1.05] tracking-[-0.04em] md:text-6xl">{t.title}</h2>
          <p className="mt-5 text-lg leading-8 text-ink/[0.72]">{t.intro}</p>
        </div>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ href, art }, i) => {
            const [title, body, link] = t.steps[i];
            const destination = verifiedLocalizedPath(href, language);
            return (
              <li key={href} className="terminal-module flex min-w-0 flex-col border border-ink/[0.1] bg-white p-5 shadow-fine">
                <EditorialCardIllustration name={art} compact />
                <h3 className="text-balance font-serif text-3xl leading-[1.05]">{title}</h3>
                <p className="mb-5 mt-3 leading-7 text-ink/[0.74]">{body}</p>
                {destination ? <Link href={destination} className="mt-auto w-fit py-2 font-semibold text-ink underline decoration-gold underline-offset-4">{link}</Link> : null}
              </li>
            );
          })}
        </ol>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          <article className="min-w-0 border border-ink/[0.1] p-5 md:p-7">
            <h3 className="font-serif text-2xl leading-tight">{t.methodTitle}</h3>
            <p className="mt-3 leading-7 text-ink/[0.74]">{t.method}</p>
          </article>
          <article className="min-w-0 border border-ink/[0.1] p-5 md:p-7">
            <h3 className="font-serif text-2xl leading-tight">
              {rolloutLocale ? t.proofTitle : <Link href={eliteReportPaths[language]} className="text-ink underline decoration-gold underline-offset-4">{t.proofTitle}</Link>}
            </h3>
            <p className="mt-3 leading-7 text-ink/[0.74]">{t.proof}</p>
          </article>
          <article className="min-w-0 border border-gold/[0.35] p-5 md:p-7">
            <h3 className="font-serif text-2xl leading-tight">{t.accessTitle}</h3>
            <p className="mt-3 leading-7 text-ink/[0.74]">{t.access}</p>
            {rolloutLocale ? <a href="#about-channels" className="mt-3 inline-block py-2 font-semibold text-ink underline decoration-gold underline-offset-4">{t.accessCta}</a> : <Link href={localizedPath("/canais-whatsapp", language)} className="mt-3 inline-block py-2 font-semibold text-ink underline decoration-gold underline-offset-4">{t.accessCta}</Link>}
          </article>
        </div>
      </div>
    </section>
  );
}
