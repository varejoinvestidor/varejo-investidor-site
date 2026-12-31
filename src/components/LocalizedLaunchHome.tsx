"use client";

import Link from "next/link";
import { HomeFounder } from "./HomeFounder";
import { HomeMethodology } from "./HomeMethodology";
import { WebsiteLanguageChannelLinks } from "./WebsiteLanguageChannelLinks";
import { homeHeadline } from "../i18n/homeHeadline";
import type { LimitedWebsiteLocale } from "../i18n/locales";
import { getPublisherHubPath } from "../publisher/public/paths";
import { SiteChrome, SupportFooter, useSiteLocale } from "./SiteSections";

const launchCopy = {
  uk: {
    title: "Світові ринки для роздрібних інвесторів",
    description: "Varejo Investidor: фінансова освіта та аналіз світових ринків.",
    articles: "Переглянути статті",
    notice: "Сторінки й матеріали виходять українською поступово. У каталозі показано доступні переклади.",
    languages: "Вибрати іншу мову",
  },
  ms: {
    title: "Pasaran global untuk pelabur runcit",
    description: "Varejo Investidor: pendidikan kewangan dan analisis pasaran global.",
    articles: "Lihat artikel",
    notice: "Halaman dan bahan diterbitkan dalam bahasa Melayu secara berperingkat. Katalog memaparkan terjemahan yang tersedia.",
    languages: "Pilih bahasa lain",
  },
} satisfies Record<LimitedWebsiteLocale, Record<"title" | "description" | "articles" | "notice" | "languages", string>>;

export default function LocalizedLaunchHome({ launchLocale }: { launchLocale: LimitedWebsiteLocale }) {
  const { t, changeLocale } = useSiteLocale();
  const copy = launchCopy[launchLocale];
  return (
    <>
      <SiteChrome locale={launchLocale} t={t} onLocaleChange={changeLocale} />
      <main className="page-content px-5 pb-20 pt-36 md:px-8">
        <section className="mx-auto max-w-4xl">
          <p className="text-sm font-bold">Varejo Investidor</p>
          <h1 className="mt-4 font-serif text-4xl md:text-6xl">{homeHeadline[launchLocale]}</h1>
          <p className="mt-5 max-w-2xl text-lg">{copy.description}</p>
          <p className="mt-4 max-w-2xl text-sm">{copy.notice}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href={getPublisherHubPath(launchLocale)} className="rounded-md border border-current px-4 py-3 font-semibold">{copy.articles}</Link>
            <Link href="/idioma" className="px-4 py-3 underline">{copy.languages}</Link>
          </div>
          <WebsiteLanguageChannelLinks locale={launchLocale} />
        </section>
        <HomeFounder locale={launchLocale} />
        <HomeMethodology locale={launchLocale} />
      </main>
      <SupportFooter locale={launchLocale} t={t} onLocaleChange={changeLocale} />
    </>
  );
}
