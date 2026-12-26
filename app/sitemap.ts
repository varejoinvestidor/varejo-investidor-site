import type { MetadataRoute } from "next";
import { unstable_noStore } from "next/cache";
import { absoluteSiteUrl } from "../src/config/site";
import { eliteReportPaths } from "../src/data/eliteReportPaths";
import { getInsightsPath, insightsBasePath } from "../src/data/insightsContent";
import { getPlatformPath, indexablePlatformLocales, platformSlugs } from "../src/data/platformContent";
import { isLimitedWebsiteLocale, isLimitedWebsitePath, SUPPORTED_LOCALES } from "../src/i18n/locales";
import { marketSearchLocales, resourceSearchLocales } from "../src/seo/localizedSearch";
import { localizedPath } from "../src/i18n/routing";
import { allArchivePosts } from "../src/data/insights/contingencyArchive";
import { isSupabaseConfigured } from "../src/publisher/env";
import { getPublisherSitemapEntries } from "../src/publisher/public/queries";

// Revalidate the complete XML route as well as the batched Publisher index.
export const revalidate = 300;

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

const markets = ["/forex", "/acoes", "/cripto", "/etfs", "/ouro", "/petroleo", "/commodities"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls = new Map<string, MetadataRoute.Sitemap[number]>();
  const add = (path: string, lastModified?: string) => {
    const url = absoluteSiteUrl(path);
    if (!urls.has(url)) {
      const date = lastModified && Number.isFinite(Date.parse(lastModified)) ? lastModified : undefined;
      urls.set(url, date ? { url, lastModified: date } : { url });
    }
  };

  for (const locale of SUPPORTED_LOCALES) {
    for (const page of localizedPages) {
      if (!isLimitedWebsiteLocale(locale) || isLimitedWebsitePath(page, locale)) add(localizedPath(page, locale));
    }
    const elite = eliteReportPaths[locale];
    if (elite) add(elite);
  }
  add("/fundos-imobiliarios"); // Brazilian funds; archive the Portuguese reference and reviewed native guides.
  for (const page of markets) for (const locale of marketSearchLocales) add(localizedPath(page, locale));
  for (const locale of ["uk", "ms"] as const) {
    const canonicalNativePages = [
      ...markets, "/fundos-imobiliarios", "/plataformas", "/ferramentas", "/ferramentas/calculadora-forex",
      "/ferramentas/calculadora-juros-compostos", "/ferramentas/raio-x-carteira-global", "/ferramentas/ichimoku",
      "/ferramentas/calendario-economico", "/ferramentas/painel-global",
    ];
    for (const path of canonicalNativePages) {
      if (isLimitedWebsitePath(path, locale)) add(localizedPath(path, locale));
    }
  }
  for (const [page, locales] of Object.entries(resourceSearchLocales)) {
    for (const locale of locales) add(localizedPath(page, locale));
  }
  for (const path of Object.values(insightsBasePath)) add(path);

  const today = new Date().toISOString().slice(0, 10);
  for (const post of allArchivePosts()) {
    // This editorial archive remains public even when the Publisher cannot connect.
    if (post.date > today) continue; // The registry already filters publication status.
    add(getInsightsPath(post.locale, post.slug), post.dateModified || post.date);
  }
  for (const locale of indexablePlatformLocales) {
    for (const slug of platformSlugs) add(getPlatformPath(locale, slug));
  }
  try {
    for (const entry of await getPublisherSitemapEntries()) {
      const date = entry.lastModified;
      // When Publisher has a valid timestamp it supersedes the bundled archive copy.
      if (date && Number.isFinite(date.getTime())) urls.set(entry.url, { url: entry.url, lastModified: date });
      else if (!urls.has(entry.url)) urls.set(entry.url, { url: entry.url });
    }
  } catch {
    // Keep verified routes available, but do not freeze this incomplete response.
    unstable_noStore();
    console.warn("[sitemap] Publisher index unavailable");
    // An incomplete XML during a configured-origin outage is not a fresh, complete sitemap.
    if (isSupabaseConfigured()) throw new Error("Publisher sitemap temporarily unavailable");
  }

  try {
    const { listPublicJobs } = await import("../src/careers/queries");
    const bundle = await listPublicJobs();
    for (const job of bundle.jobs) {
      for (const locale of SUPPORTED_LOCALES) if (!isLimitedWebsiteLocale(locale)) add(localizedPath(`/careers/${job.slug}`, locale));
    }
  } catch {
    // O catálogo de vagas depende do Supabase. O sitemap institucional continua sem ele.
  }

  return [...urls.values()];
}
