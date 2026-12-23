"use client";

import { localizePublisherCategory } from "../../data/insights/categories";
import "./publisherPublicTheme.css";

import Link from "next/link";
import { PublisherCatalogNotice, type PublisherCatalogNoticeState } from "./PublisherCatalogNotice";
import Image from "next/image";
import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { SiteChrome, SupportFooter, fadeUp, useSiteLocale } from "../SiteSections";
import { isLimitedWebsiteLocale } from "../../i18n/locales";
import { WebsiteLanguageChannelLinks } from "../WebsiteLanguageChannelLinks";
import { FormigaChannelBanner } from "../banners/FormigaChannelBanner";
import type { Locale } from "../../i18n";
import { INSTITUTIONAL_CHARACTER_ART } from "../../data/institutionalCharacterArt";
import type { PublisherHubCopy } from "../../publisher/public/hubCopy";
import { dateLocaleForArticles } from "../../publisher/public/hubCopy";
import type { PublicArticleSummary } from "../../publisher/public/types";
import { getPublisherArticlePath } from "../../publisher/public/paths";
import { ArticleVideoThumb } from "./ArticleHeroVideo";
import { articleUsesVerticalLayout, hasArticleVideo } from "../../publisher/types/video";
import { PortalFeedVideoCard, PortalAutoplayChoice, type ActivePortalVideo } from "../../publisher/portal/FeaturedVideos";
import { LoboPortalBanner } from "../../publisher/portal/LoboPortalBanner";
import { DEFAULT_PORTAL_BLOCKS, type PortalBlock } from "../../publisher/portal/copy";
import type { PortalVideo } from "../../publisher/portal/playback";
import type { PortalBanner } from "../../publisher/portal/queries";
import { buildPortalFeed, PORTAL_FEED_PAGE_SIZE, type FeedPositions } from "../../publisher/portal/feed";
import { portalFeedCopy } from "../../publisher/portal/feedCopy";

import type { CatalogSearchArticle } from "../../publisher/public/catalogSearch";

const PAGE_SIZE = PORTAL_FEED_PAGE_SIZE;

function formatPublishedDate(value: string, locale: string) {
  const options = /^\d{4}-\d{2}-\d{2}$/.test(value) ? { timeZone: "UTC" } : undefined;
  return new Date(value).toLocaleDateString(locale, options);
}

export function PublisherArtigosHub({
  articles,
  language,
  pageLocale,
  copy,
  notice,
  portal,
}: {
  articles: PublicArticleSummary[];
  language: string;
  pageLocale: Locale;
  copy: PublisherHubCopy;
  notice?: PublisherCatalogNoticeState;
  portal?: {
    videos: PortalVideo[];
    gallery?: PortalVideo[];
    banner: PortalBanner | null;
    bannerOff?: boolean;
    blocks: PortalBlock[];
    feedPositions?: FeedPositions;
    loboHref: string | null;
  };
}) {
  const { locale, t, changeLocale } = useSiteLocale();
  const [query, setQuery] = useState("");
  const [automatic, setAutomatic] = useState(false);
  const [active, setActive] = useState<ActivePortalVideo>(null);
  const playbackControls = { automatic, setAutomatic, active, setActive };
  const term = query.trim();
  const [remote, setRemote] = useState<{ term: string; language: string; results: CatalogSearchArticle[] } | null>(null);
  useEffect(() => {
    if (term.length < 2 || notice?.kind === "unavailable") return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: term, locale: language });
        const response = await fetch(`/api/artigos/search?${params}`, { signal: controller.signal });
        if (!response.ok) {
          if (!controller.signal.aborted) setRemote(null);
          return;
        }
        const data = await response.json() as { results: CatalogSearchArticle[] };
        if (!controller.signal.aborted) setRemote({ term, language, results: data.results });
      } catch {
        // The in-memory vitrine filter remains available.
      }
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [term, language, notice?.kind]);
  const archiveMatches = notice?.kind !== "unavailable" && remote?.term === term && remote.language === language ? remote.results : null;
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [category, setCategory] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const a of articles) {
      if (a.category_name?.trim()) set.add(a.category_name.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, dateLocaleForArticles(language)));
  }, [articles, language]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (category && a.category_name !== category) return false;
      if (!q) return true;
      return a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) || a.slug.includes(q);
    });
  }, [articles, category, query]);

  const completeMatches = archiveMatches?.filter((match) => !category
    || (match.category && localizePublisherCategory(pageLocale, match.category).toLowerCase() === localizePublisherCategory(pageLocale, category).toLowerCase()));
  const dateLocale = dateLocaleForArticles(language);
  const configured = portal?.blocks?.length ? portal.blocks : [...DEFAULT_PORTAL_BLOCKS];
  // The normal catalog is always present; historical "featured" config is ignored.
  const blocks = configured.filter(block => DEFAULT_PORTAL_BLOCKS.includes(block));
  if (!blocks.includes("list")) blocks.push("list");
  const show = (key: PortalBlock) => blocks.includes(key);
  const useVideos = show("videos") && !term && !category && !completeMatches;
  const feed = buildPortalFeed({
    articles: completeMatches ? [] : filtered,
    visible,
    pins: useVideos ? portal?.videos : [],
    gallery: useVideos ? portal?.gallery : [],
    language,
    positions: portal?.feedPositions,
  });
  const hasFeedVideo = feed.some(entry => entry.kind === "video");
  const feedCopy = portalFeedCopy(language);

  return (
    <>
      <SiteChrome t={t} locale={locale} onLocaleChange={changeLocale} />
      <main lang={pageLocale} dir={pageLocale === "ar" || pageLocale === "fa" || pageLocale === "ur" || pageLocale === "he" ? "rtl" : "ltr"} className="vi-public-articles vi-public-articles--hub insights-portal insights-portal--editorial flex min-h-screen flex-col bg-ink text-paper">
        {notice ? (
          <div style={{ order: Math.max(0, blocks.indexOf("header") + 1) }}>
            <PublisherCatalogNotice notice={notice} language={language} />
          </div>
        ) : null}
        {show("header") ? (
        <section style={{ order: blocks.indexOf("header") }} className="editorial-hub-intro border-b border-gold/[0.14] px-5 pb-10 pt-28 md:px-8 md:pb-12 md:pt-36">
          <motion.div variants={fadeUp} initial="hidden" animate="visible" className="editorial-hub-header mx-auto max-w-7xl">
            <div className="grid items-center gap-8 lg:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-gold">Varejo Investidor</p>
                <h1 className="mt-4 font-serif text-5xl tracking-[-0.05em] md:text-6xl">{copy.title}</h1>
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/[0.68]">{copy.subtitle}</p>
              </div>
              <Image
                {...INSTITUTIONAL_CHARACTER_ART.trio}
                alt={copy.title}
                priority
                sizes="(min-width: 1024px) 600px, 90vw"
                className="vi-articles-hero-art mx-auto block h-auto w-full max-w-[600px] object-contain"
              />
            </div>
          </motion.div>
        </section>
        ) : null}

        {show("categories") ? (
        <section style={{ order: blocks.indexOf("categories") }} className="border-b border-gold/[0.14] px-5 py-6 md:px-8">
          <div className="mx-auto max-w-7xl">
              <nav aria-label={copy.categories} className="editorial-category-rail flex min-w-0 gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  aria-pressed={category === null}
                  onClick={() => setCategory(null)}
                  className={`editorial-category-all shrink-0 border px-4 py-2 text-[10px] font-bold uppercase tracking-wider transition ${
                    category === null ? "border-gold bg-gold/15 text-gold" : "border-gold/20 text-paper/55 hover:border-gold/40"
                  }`}
                >
                  {copy.all}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={category === cat}
                    onClick={() => {
                      setCategory((current) => current === cat ? null : cat);
                      setVisible(PAGE_SIZE);
                    }}
                    className={`shrink-0 border px-4 py-2 text-[10px] font-bold uppercase tracking-wider transition ${
                      category === cat ? "border-gold bg-gold/15 text-gold" : "border-gold/20 text-paper/55 hover:border-gold/40"
                    }`}
                  >
                    {localizePublisherCategory(locale, cat)}
                  </button>
                ))}
              </nav>
          </div>
        </section>
        ) : null}

        {show("search") ? (
          <section style={{ order: blocks.indexOf("search") }} className="px-5 pt-8 md:px-8">
            <div className="mx-auto max-w-7xl">
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setVisible(PAGE_SIZE); }}
                maxLength={120}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="insight-search-input w-full max-w-md rounded border border-gold/[0.2] px-4 py-3 text-sm outline-none focus:border-gold/50"
              />
              {term.length >= 2 && completeMatches ? (
                <ul aria-live="polite" className="mt-4 grid gap-2">
                  {completeMatches.map((match) => <li key={match.slug} className="min-w-0 rounded border border-gold/20 p-3">
                    <Link prefetch={false} href={getPublisherArticlePath(language, match.slug)} className="font-semibold text-gold underline">{match.title}</Link>
                    {match.excerpt ? <p className="mt-1 line-clamp-2 text-sm text-paper/70">{match.excerpt}</p> : null}
                  </li>)}
                </ul>
              ) : null}
            </div>
          </section>
        ) : null}

        {show("banner") && !portal?.bannerOff ? (
          <div style={{ order: blocks.indexOf("banner") }}>
            <LoboPortalBanner language={language} banner={portal?.banner ?? null} href={portal?.banner ? null : portal?.loboHref ?? null} />
          </div>
        ) : null}

        {show("list") && !completeMatches ? (
        <section style={{ order: blocks.indexOf("list") }} className="border-t border-gold/[0.1] px-5 pb-24 pt-10 md:px-8">
          <div className="mx-auto max-w-7xl space-y-8">
            <h2 className="font-serif text-2xl tracking-tight text-paper md:text-3xl">{hasFeedVideo ? feedCopy.articlesAndVideos : feedCopy.articles}</h2>
            {hasFeedVideo ? <PortalAutoplayChoice language={language} controls={playbackControls} /> : null}

            {!articles.length && !notice ? <p className="text-paper/55">{copy.empty}</p> : null}

            <div className="editorial-magazine-grid">
              {feed.map((entry, index) => {
                if (entry.kind === "video") return <PortalFeedVideoCard key={`video:${entry.video.id}`} video={entry.video} language={language} pinned={entry.pinned} controls={playbackControls} />;
                const post = entry.article;
                const hasVideo = hasArticleVideo(post.videos);
                const verticalCard = hasVideo && articleUsesVerticalLayout(post.videos);
                const landscapeCard = hasVideo && !verticalCard;
                return (
                  <Link
                    key={`article:${post.id}`}
                    prefetch={false}
                    href={getPublisherArticlePath(language, post.slug)}
                    className={`insight-editorial-card group overflow-hidden border border-gold/[0.14] bg-paper/[0.02] transition hover:border-gold/35 ${
                      landscapeCard || index % 7 === 0 ? "editorial-card--span-2" : ""
                    } ${verticalCard ? "editorial-card--vertical-split flex flex-col md:grid md:grid-cols-[minmax(150px,200px)_1fr] md:items-stretch" : landscapeCard ? "editorial-card--video-landscape flex flex-col" : "flex flex-col"}`}
                  >
                    {hasVideo ? (
                      <div
                        className={
                          verticalCard
                            ? "flex items-center justify-center border-b border-gold/[0.12] bg-black/80 p-3 md:border-b-0 md:border-r"
                            : "editorial-video-landscape-stage"
                        }
                      >
                        <ArticleVideoThumb
                          videos={
                            verticalCard && post.videos.vertical
                              ? { ...post.videos, primary: "vertical" }
                              : post.videos
                          }
                          title={post.title}
                          cover={post.cover_image}
                        />
                      </div>
                    ) : post.cover_image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={post.cover_image} alt="" loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover" />
                    ) : null}
                    <div className="flex flex-1 flex-col p-5 md:p-6">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gold/80">
                        {post.category_name ? localizePublisherCategory(locale, post.category_name) : copy.editorial} · {formatPublishedDate(post.published_at, dateLocale)}{post.readingMinutes > 0 && ` · ${post.readingMinutes} ${copy.readingMinute}`}
                      </p>
                      <h3 className="mt-2 font-serif text-2xl tracking-tight group-hover:text-gold">{post.title}</h3>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-paper/60 line-clamp-4">{post.excerpt}</p>
                    </div>
                  </Link>
                );
              })}
            </div>

            {!completeMatches && visible < filtered.length ? (
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="vi-articles-more rounded border border-gold/30 px-6 py-2 text-xs font-bold uppercase tracking-wider text-gold"
              >
                {copy.loadMore}
              </button>
            ) : null}
          </div>
        </section>
        ) : null}

        <section style={{ order: 40 }} className="mx-auto w-full max-w-7xl border-t border-gold/[0.14] px-5 py-12 md:px-8 md:py-14">
          {isLimitedWebsiteLocale(language)
            ? <WebsiteLanguageChannelLinks locale={language} />
            : <FormigaChannelBanner language={locale.split("-")[0] || "pt"} className="w-full" />}
        </section>
        <div style={{ order: 50 }}><SupportFooter t={t} locale={locale} onLocaleChange={changeLocale} /></div>
      </main>
    </>
  );
}
