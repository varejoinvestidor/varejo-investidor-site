import type { MetadataRoute } from "next";
import { absoluteSiteUrl } from "../src/config/site";
import { eliteReportPaths } from "../src/data/eliteReportPaths";
import { insightPosts, getInsightsPath, insightsBasePath } from "../src/data/insightsContent";
import { getPlatformPath, indexablePlatformLocales, platformSlugs } from "../src/data/platformContent";
import type { Locale } from "../src/i18n";
import { localizedPath } from "../src/i18n/routing";
import { getPublisherSitemapEntries } from "../src/publisher/public/queries";

const localizedPages = [
  "/",
  "/sinais",
  "/educacao",
  "/servicos",
  "/sobre",
  "/select",
  "/private",
  "/partners",
  "/careers",
  "/nivel-formiga",
  "/nivel-lobo",
  "/nivel-harpia",
  "/mesa-proprietaria",
  "/eventos",
];

/** Mercados e ferramentas canônicas em português. As versões localizadas apontam o canonical para estas URLs. */
const portugueseOnlyPages = [
  "/forex",
  "/acoes",
  "/cripto",
  "/etfs",
  "/ouro",
  "/petroleo",
  "/commodities",
  "/fundos-imobiliarios",
  "/plataformas",
  "/ferramentas",
  "/ferramentas/calculadora-forex",
  "/ferramentas/calculadora-juros-compostos",
  "/ferramentas/raio-x-carteira-global",
  "/ferramentas/calendario-economico",
  "/ferramentas/painel-global",
];

const sitemapLocales: Locale[] = ["pt", "en", "es", "fr", "it", "de", "fa", "hi", "ar", "he", "tr", "id", "vi", "th", "ru", "ur", "bn", "ja", "ko", "zh", "pl", "tl"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls = new Map<string, MetadataRoute.Sitemap[number]>();
  const add = (path: string, lastModified?: string) => {
    const url = absoluteSiteUrl(path);
    if (!urls.has(url)) {
      const date = lastModified && Number.isFinite(Date.parse(lastModified)) ? lastModified : undefined;
      urls.set(url, date ? { url, lastModified: date } : { url });
    }
  };

  for (const locale of sitemapLocales) {
    for (const page of localizedPages) add(localizedPath(page, locale));
    const elite = eliteReportPaths[locale];
    if (elite) add(elite);
  }
  for (const page of portugueseOnlyPages) add(page);
  for (const path of Object.values(insightsBasePath)) add(path);

  for (const post of insightPosts) {
    if (post.status !== "published" || post.locale === "pt") continue;
    add(getInsightsPath(post.locale, post.slug), post.dateModified || post.date);
  }
  for (const locale of indexablePlatformLocales) {
    for (const slug of platformSlugs) add(getPlatformPath(locale, slug));
  }
  for (const entry of await getPublisherSitemapEntries()) {
    const date = entry.lastModified;
    urls.set(entry.url, date && Number.isFinite(date.getTime()) ? { url: entry.url, lastModified: date } : { url: entry.url });
  }

  try {
    const { listPublicJobs } = await import("../src/careers/queries");
    const bundle = await listPublicJobs();
    for (const job of bundle.jobs) {
      for (const locale of sitemapLocales) add(localizedPath(`/careers/${job.slug}`, locale));
    }
  } catch {
    // O catálogo de vagas depende do Supabase. O sitemap institucional continua sem ele.
  }

  return [...urls.values()];
}
