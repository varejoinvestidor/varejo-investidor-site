import type { Metadata } from "next";
import Link from "next/link";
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

export function ElitePublicReportShell({ locale }: { locale: ShellLocale }) {
  const copy = reportCopy[locale];
  const research = verifiedLocalizedPath("/sinais", locale);
  return (
    <DeskLayoutShell initialLocale={locale}>
      <main lang={localeToHtmlLang(locale)} className="mx-auto min-h-[60vh] w-full max-w-4xl px-5 py-16 text-ink md:px-8 md:py-24">
        <h1 className="font-serif text-4xl md:text-6xl">{copy.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/75">{copy.intro}</p>
        <section aria-labelledby="public-report-status" className="mt-8 rounded-2xl border border-ink/15 bg-paper p-6 md:p-8">
          <h2 id="public-report-status" className="text-xl font-semibold">{copy.heading}</h2>
          <p className="mt-3 leading-relaxed text-ink/75">{copy.description}</p>
          {research && <Link href={research} className="mt-5 inline-block font-semibold underline underline-offset-4">{copy.back}</Link>}
        </section>
      </main>
    </DeskLayoutShell>
  );
}
