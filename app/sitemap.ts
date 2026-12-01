import type { MetadataRoute } from "next";
import { absoluteSiteUrl } from "../src/config/site";
import { eliteReportPaths } from "../src/data/eliteReportPaths";
import { insightPosts, getInsightsPath, insightsBasePath } from "../src/data/insightsContent";
import { getPlatformPath, platformSlugs } from "../src/data/platformContent";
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
  "/nivel-formiga",
  "/nivel-lobo",
  "/nivel-harpia",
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
  "/ferramentas/calculadora-forex",
  "/ferramentas/calculadora-juros-compostos",
  "/ferramentas/raio-x-carteira-global",
  "/ferramentas/calendario-economico",
];

const sitemapLocales: Locale[] = ["pt", "en", "es", "fr", "it", "de", "fa", "hi", "ar", "he", "tr", "id", "vi", "th", "ru", "ur", "bn", "ja", "ko", "zh", "pl", "tl"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls = new Map<string, MetadataRoute.Sitemap[number]>();
  const add = (path: string, priority = 0.7) => {
    const url = absoluteSiteUrl(path);
    if (!urls.has(url)) {
      urls.set(url, { url, lastModified: new Date(), changeFrequency: "weekly", priority });
    }
  };

  for (const locale of sitemapLocales) {
    for (const page of localizedPages) add(localizedPath(page, locale), page === "/" ? 1 : 0.8);
    const elite = eliteReportPaths[locale];
    if (elite) add(elite, 0.75);
  }
  for (const page of portugueseOnlyPages) add(page, 0.75);
  for (const path of Object.values(insightsBasePath)) add(path, 0.72);

  for (const post of insightPosts) {
    if (post.status !== "published" || post.locale === "pt") continue;
    add(getInsightsPath(post.locale, post.slug), 0.7);
  }
  for (const locale of sitemapLocales) {
    for (const slug of platformSlugs) add(getPlatformPath(locale, slug), 0.72);
  }
  for (const entry of await getPublisherSitemapEntries()) {
    urls.set(entry.url, {
      url: entry.url,
      lastModified: entry.lastModified,
      changeFrequency: "weekly",
      priority: entry.url.endsWith("/artigos") ? 0.82 : 0.74,
    });
  }

  return [...urls.values()];
}
