import type { Metadata } from "next";
import Link from "next/link";
import {unstable_noStore as noStore} from "next/cache";
import {loadPublicEliteHub} from "./loadPublicEliteHub";
import {projectEliteResearch} from "./reportPreview.mjs";
import EliteResearchEmbedded from "../components/EliteResearchEmbedded";
import EliteLimitedActive from "../components/EliteLimitedActive";
import { DeskLayoutShell } from "../../app/mesa-proprietaria/layout-shell";
import { localeToHtmlLang } from "../i18n/locales";
import { verifiedLocalizedPath } from "../i18n/routing";

type ShellLocale = "uk" | "ms";

const reportCopy = {
  uk: {
    title: "Звіт Elite",
    intro: "Звіти Varejo Investidor Elite описують історію сигналів і результати за конкретний період.",
    heading: "Повна версія звіту українською ще не доступна",
    description: "На цій сторінці немає історії ордерів, результатів або матеріалів для учасників Elite.",
    back: "Дізнатися про Elite",
  },
  ms: {
    title: "Laporan Elite",
    intro: "Laporan Varejo Investidor Elite menerangkan sejarah isyarat dagangan dan prestasi dalam tempoh tertentu.",
    heading: "Laporan penuh dalam bahasa Melayu belum tersedia",
    description: "Halaman ini tidak memaparkan sejarah pesanan, hasil dagangan atau kandungan khusus ahli Elite.",
    back: "Kenali Elite",
  },
} satisfies Record<ShellLocale, Record<"title" | "intro" | "heading" | "description" | "back", string>>;

export function eliteShellMetadata(locale: ShellLocale): Metadata {
  const copy = reportCopy[locale];
  return {
    title: `${copy.title} | Varejo Investidor`,
    description: copy.intro,
    alternates: { canonical: `/${locale}/elite-report` },
    robots: { index: false, follow: false },
  };
}

export async function ElitePublicReportShell({ locale }: { locale: ShellLocale }) {
  noStore();const data=await loadPublicEliteHub();let report:ReturnType<typeof projectEliteResearch>|null=null;try{report=projectEliteResearch(data);}catch{}
  const copy = reportCopy[locale];
  const research = verifiedLocalizedPath("/sinais", locale);
  return (
    <DeskLayoutShell initialLocale={locale}>
      <main lang={localeToHtmlLang(locale)} className="mx-auto min-h-[60vh] w-full max-w-7xl px-3 py-6 text-ink md:px-8 md:py-24">
        <h1 className="font-serif text-2xl md:text-6xl">{copy.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/75 md:mt-5 md:text-lg">{copy.intro}</p>
        <EliteResearchEmbedded locale={locale} report={report} autoRefresh />
        <EliteLimitedActive locale={locale} source={data.source} operations={data.source.state==='current'?data.activeOperations?.map(({signalNumber,asset,direction})=>({signalNumber,asset,direction})):undefined} last={data.latestOfficialSignalNumber}/>
        {research && <Link href={research} className="mt-5 inline-block font-semibold underline underline-offset-4">{copy.back}</Link>}
      </main>
    </DeskLayoutShell>
  );
}
