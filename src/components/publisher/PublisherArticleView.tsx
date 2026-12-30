"use client";

import "./publisherPublicTheme.css";

import Link from "next/link";
import type { ReactNode } from "react";
import { SiteChrome, SupportFooter, useSiteLocale } from "../SiteSections";
import { ArticleChannelFooterBanner } from "./ArticleChannelFooterBanner";
import { LoboChannelArticleBanner } from "./LoboChannelArticleBanner";
import { inlineBannerPresetsInContent, isInlineBannerPreset, hasExplicitArticleBanner } from "../../publisher/blocks/editorialBlocks";
import { inferChannelBannerPreset } from "../../publisher/types/banner";
import type { EditorialExamplesView } from "../../publisher/public/editorialExampleCatalog";
import { ArticleExercise } from "./ArticleExercise";
import { editorialTrio } from "../../publisher/public/editorialTrio";
import { MfoArticleExample } from "./MfoArticleExamples";
import { IchimokuCandleArticle } from "./IchimokuCandleArticle";
import { IchimokuCandleExercise } from "./IchimokuCandleExercises";
import { ichimokuArticlePilot } from "../../publisher/public/ichimokuArticlePilot";
import { getArticleSections, TipTapArticleBody } from "../../publisher/public/TipTapArticleBody";
import { estimateReadingTimeMinutes } from "../../publisher/public/tiptapPlainText";
import type { PublicArticleDetail, PublicArticleSummary } from "../../publisher/public/types";
import { getPublisherArticlePath, getPublisherHubPath } from "../../publisher/public/paths";
import { absoluteSiteUrl } from "../../config/site";
import { getSiteSocialLinksForLanguage, socialFollowLabel } from "../../config/siteSocialLinks";
import { ArticleBannerBlock, PublisherArticleBanners } from "./PublisherArticleBanners";
import { PublisherArticleContents } from "./PublisherArticleContents";
import { ArticleHeroVideo } from "./ArticleHeroVideo";
import { hasArticleVideo } from "../../publisher/types/video";
import { dateLocaleForArticles } from "../../publisher/public/hubCopy";
import { articleReaderCopy } from "../../publisher/public/articleReaderCopy";
import { localizePublisherCategory } from "../../data/insights/categories";
import { isRtlLocale, isLimitedWebsiteLocale, localeToHtmlLang } from "../../i18n/locales";
import { localizedPath } from "../../i18n/routing";
import { articleNextStep, relatedArticlesHeading } from "../../publisher/public/articleNextStep";

export function PublisherArticleView({
  article,
  related = [],
  relatedSlot,
  authorCardSlot,
  authorAvatarSlot,
  bulk,
  countryMap,
}: {
  article: PublicArticleDetail;
  related?: PublicArticleSummary[];
  relatedSlot?: ReactNode;
  authorCardSlot?: ReactNode;
  authorAvatarSlot?: ReactNode;
  bulk?: EditorialExamplesView;
  countryMap?: ReactNode;
}) {
  const { locale, t, changeLocale } = useSiteLocale();
  const lang = article.language || "pt";
  const reading = estimateReadingTimeMinutes(article.content, lang);
  const nextStep = articleNextStep(lang, article.slug);
  const exercisePet = lang === "pt" && article.slug === "forex-o-mercado-das-moedas-e-a-disputa-invisivel-entre-economias" ? "lobo"
    : lang === "pt" && article.slug === "o-tamanho-da-sua-base-define-o-tamanho-da-sua-aposentadoria" ? "formiga" : undefined;
  const copy = articleReaderCopy(lang);
  const url = absoluteSiteUrl(getPublisherArticlePath(lang, article.slug));
  const hubPath = getPublisherHubPath(lang);
  const videoLabels = copy.video;
  const shareLabel = copy.share;
  const excerpt = article.excerpt?.trim();
  const showExcerpt = !!excerpt && excerpt !== article.subtitle?.trim();
  const siteSocials = getSiteSocialLinksForLanguage(lang);
  const verticalAside = hasArticleVideo(article.videos) && Boolean(article.videos.vertical);

  const ichimoku = ichimokuArticlePilot(lang, article.slug, article.content, article.cover_image);
  const trio = editorialTrio(lang, article.slug, article.content, article.cover_image);
  const displayDocument = ichimoku?.content ?? trio?.content ?? article.content;
  const sections = getArticleSections(displayDocument);
  const contents = <PublisherArticleContents sections={sections} language={lang} />;
  const hasContents = sections.length >= 2;
  const nativeBannerPresets = inlineBannerPresetsInContent(article.content);
  const legacyBanners = article.banners.filter((banner) => {
    const preset = banner.preset ?? inferChannelBannerPreset(banner);
    return !isInlineBannerPreset(preset) || !nativeBannerPresets.has(preset);
  });
  // Banners explicitly placed within the text take precedence over duplicate legacy or fallback banners.
  const articleMain = (
    <>
      <PublisherArticleContents sections={sections} language={lang} mobile />
      <PublisherArticleBanners banners={legacyBanners} placement="top" language={lang} />
      {showExcerpt ? (
        <p className="border-b border-gold/[0.12] pb-8 text-xl leading-[1.85] text-paper/[0.82]">{excerpt}</p>
      ) : null}
      <div className={showExcerpt ? "mt-8" : "mt-10"}>
        <TipTapArticleBody
          document={displayDocument}
          sections={hasContents ? sections : undefined}
          language={lang}
          exampleSlots={ichimoku?.examples.map(({anchor,kind}) => ({
            anchor, node:kind === "candles" ? <IchimokuCandleArticle /> : <IchimokuCandleExercise kind={kind} />,
          })) ?? trio?.examples.map(({ anchor, kind }) => ({ anchor, node: <MfoArticleExample kind={kind} /> })) ??
            bulk?.examples.map(({ anchor, exercise }, index) => ({ anchor, node: <ArticleExercise exercise={exercise} index={index} language={lang} articleSlug={article.slug} treasuryBalance={bulk.treasury && exercise.kind === "scenario"} pet={exercise.kind === "scenario" ? exercisePet : undefined} map={exercise.kind === "visual" ? countryMap : undefined} /> }))}
          inlineSlots={legacyBanners
            .filter((b) => b.placement === "inline")
            .map((b) => ({
              position: b.inline_position ?? 50,
              node: <ArticleBannerBlock key={b.id} banner={b} language={lang} compact />,
            }))}
        />
      </div>
      {bulk?.fallback ? (
        <div lang="pt-BR" className="mt-10" data-editorial-video-examples>
          <h2 className="font-serif text-3xl">Três exemplos para praticar</h2>
          {bulk.fallback.map((exercise,index)=><ArticleExercise key={exercise.id} exercise={exercise} index={index} />)}
        </div>
      ) : null}
      {article.sources.length ? (
        <div className="mt-14 border-t border-gold/[0.14] pt-10">
          <h2 className="font-serif text-3xl tracking-[-0.04em]">
            {copy.sources}
          </h2>
          <ul className="mt-5 space-y-3">
            {article.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="article-content-link">
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {article.references_text ? (
        <div className="mt-10 border-t border-gold/[0.14] pt-8 text-sm leading-relaxed text-paper/60 whitespace-pre-wrap">
          {article.references_text}
        </div>
      ) : null}
      {authorCardSlot ?? <PublisherArticleAuthorCard presentation={article} language={lang} />}

      <PublisherArticleBanners banners={legacyBanners} placement="bottom" language={lang} />
      {!isLimitedWebsiteLocale(lang) && !hasExplicitArticleBanner(article.content, legacyBanners) && !nativeBannerPresets.has("lobo") && <LoboChannelArticleBanner slug={article.slug} language={lang} banners={legacyBanners} />}
      <div className="insight-share mt-12">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold">{shareLabel}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
                {
                  name: "X",
                  href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(article.title)}`,
                },
                { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${article.title} ${url}`)}` },
              ].map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-gold/[0.22] bg-paper/[0.04] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-paper/[0.72] transition hover:border-gold hover:text-gold"
                >
                  {item.name}
                </a>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold">{socialFollowLabel(lang)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {siteSocials.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-gold/[0.22] bg-paper/[0.04] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-paper/[0.72] transition hover:border-gold hover:text-gold"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      <SiteChrome t={t} locale={locale} onLocaleChange={changeLocale} />
      <main lang={localeToHtmlLang(lang)} dir={isRtlLocale(lang) ? "rtl" : "ltr"} className="vi-public-articles vi-public-articles--post insight-article min-h-screen bg-ink text-paper">
        <article>
          <section className="vi-articles-post-intro relative overflow-hidden border-b border-gold/[0.14] px-5 pb-12 pt-28 md:px-8 md:pb-16 md:pt-36">
            <div className="relative mx-auto max-w-5xl">
              <nav aria-label={copy.breadcrumb} className="text-[10px] font-bold uppercase tracking-[0.16em] text-paper/[0.45]">
                <Link href={localizedPath("/", lang)}>Varejo Investidor</Link>
                <span className="mx-2 text-gold/60">/</span>
                <Link href={hubPath}>{copy.articles}</Link>
              </nav>
              {article.cover_image ? (
                <figure data-editorial-top-cover className="vi-editorial-cover mt-5 w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={article.cover_image} alt={article.title} fetchPriority="high"
                    className="mx-auto block h-auto max-w-full object-contain" />
                </figure>
              ) : null}
              <div className="vi-editorial-headline mx-auto max-w-3xl">
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.28em] text-gold">
                {article.category_name ? localizePublisherCategory(lang, article.category_name) : copy.editorial} ·{" "}
                <time dateTime={article.published_at}>{new Date(article.published_at).toLocaleDateString(
                  dateLocaleForArticles(lang), { timeZone: "UTC" },
                )}</time>{" "}
                {reading > 0 ? <> · {reading} {copy.readingMinute}</> : null}
              </p>
              <h1 className="mt-5 font-serif text-5xl leading-[0.96] tracking-[-0.05em] text-paper md:text-7xl">{article.title}</h1>
              {article.subtitle ? (
                <p className="mt-5 font-serif text-2xl leading-snug tracking-[-0.03em] text-gold md:text-3xl">{article.subtitle}</p>
              ) : null}
              <div className="mt-5 flex items-center justify-center gap-3 text-sm text-paper/[0.72]">
                {authorAvatarSlot ?? (article.author_avatar_url ? <PublisherArticleAuthorAvatar presentation={article} /> : null)}
                <span>{article.author_name}</span>
              </div>
              </div>

            </div>
          </section>

          {verticalAside ? (
            <section className="px-5 pb-12 md:px-8 md:pb-16">
              <div className="article-split-main mx-auto grid max-w-7xl gap-8 pt-8 md:grid-cols-[minmax(260px,380px)_1fr] md:items-start">
                <div className="min-w-0">
                  <ArticleHeroVideo videos={article.videos} labels={videoLabels} language={lang} layout="aside" />
                  {hasContents && <aside className="mt-6 hidden xl:block">{contents}</aside>}
                </div>
                <div className="min-w-0 max-w-3xl md:max-w-none">{articleMain}</div>
              </div>
              {article.videos.horizontal ? (
                <div className="mx-auto mt-10 max-w-3xl border-t border-gold/[0.12] pt-10">
                  <ArticleHeroVideo videos={article.videos} labels={videoLabels} language={lang} formats="horizontal" />
                </div>
              ) : null}
            </section>
          ) : hasArticleVideo(article.videos) ? (
            <ArticleHeroVideo videos={article.videos} labels={videoLabels} language={lang} />
          ) : null}

          {!verticalAside ? (
            <section className="px-5 pb-12 md:px-8 md:pb-16">
              <div className={hasContents ? "mx-auto max-w-3xl xl:grid xl:max-w-6xl xl:grid-cols-[minmax(0,1fr)_15rem] xl:items-start xl:gap-10" : "mx-auto max-w-3xl"}>
                <div className="min-w-0">{articleMain}</div>
                {hasContents && <aside className="hidden xl:sticky xl:top-28 xl:block">{contents}</aside>}
              </div>
            </section>
          ) : null}

          {nextStep ? (
            <section className="border-t border-gold/[0.14] px-5 py-10 md:px-8" aria-labelledby="article-next-step">
              <div className="mx-auto max-w-3xl">
                <h2 id="article-next-step" className="font-serif text-2xl tracking-tight">Próximo passo</h2>
                <p className="mb-4 mt-2 text-sm leading-6 text-paper/75">{nextStep.detail}</p>
                <Link prefetch={false} href={nextStep.href} className="vi-site-btn vi-site-btn-secondary inline-flex min-h-11 items-center border px-4 py-2 text-sm font-bold">
                  {nextStep.label}
                </Link>
              </div>
            </section>
          ) : null}

          {relatedSlot ?? <PublisherArticleRelatedSection items={related} language={lang} />}

        </article>

        {!isLimitedWebsiteLocale(lang) && !hasExplicitArticleBanner(article.content, legacyBanners) && <ArticleChannelFooterBanner slug={article.slug} language={lang} banners={legacyBanners} />}
        <SupportFooter t={t} locale={locale} onLocaleChange={changeLocale} />
      </main>
    </>
  );
}

export function PublisherArticleAuthorAvatar({presentation}:{presentation:Pick<PublicArticleDetail,"author_avatar_url">}) {
  return presentation.author_avatar_url ? <img src={presentation.author_avatar_url} alt="" width={40} height={40} loading="lazy" decoding="async" className="size-10 shrink-0 rounded-full object-cover" /> : null;
}
export function PublisherArticleAuthorCard({presentation,language}:{presentation:Pick<PublicArticleDetail,"author_avatar_url"|"author_card">;language:string}) {
  const article=presentation, lang=language;
  return article.author_card && article.author_avatar_url ? (
        <section className="my-12 border-t border-gold/20 pt-8" aria-labelledby="article-author-heading">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-5 rounded-lg border border-gold/20 bg-paper/5 p-6 md:flex-nowrap">
            <img src={article.author_avatar_url} width={72} height={72} alt="" loading="lazy" decoding="async" className="size-[72px] shrink-0 rounded-full object-cover" />
            <div className="min-w-0"><h2 id="article-author-heading" className="text-sm font-bold text-gold">{AUTHOR_CARD_TITLES[lang] ?? AUTHOR_CARD_TITLES.en}</h2>
              <p className="mt-1 break-words font-serif text-2xl text-paper">{article.author_card.name}</p>
              {article.author_card.description ? <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-paper/75">{article.author_card.description}</p> : null}
            </div>
          </div>
        </section>
  ) : null;
}
export function PublisherArticleRelatedSection({items,language}:{items:PublicArticleSummary[];language:string}) {
  if (!items.length) return null;
  const watchLabel = articleReaderCopy(language).video.watch;
  return <section className="border-t border-gold/[0.14] px-5 py-14 md:px-8"><div className="mx-auto max-w-5xl">
    <h2 className="font-serif text-3xl tracking-tight">{relatedArticlesHeading(language)}</h2>
    <RelatedArticleList items={items} hrefFor={slug=>getPublisherArticlePath(language,slug)} watchLabel={watchLabel} />
  </div></section>;
}

const AUTHOR_CARD_TITLES: Record<string, string> = {
  pt: "Sobre o autor", en: "About the author", es: "Sobre el autor", fr: "À propos de l’auteur",
  de: "Über den Autor", it: "Informazioni sull’autore", ar: "نبذة عن المؤلف", fa: "درباره نویسنده",
  hi: "लेखक के बारे में", ur: "مصنف کے بارے میں", bn: "লেখক পরিচিতি", tr: "Yazar hakkında",
  ru: "Об авторе", id: "Tentang penulis", vi: "Về tác giả", th: "เกี่ยวกับผู้เขียน",
  tl: "Tungkol sa may-akda", zh: "关于作者", ja: "著者について", ko: "저자 소개",
  pl: "O autorze", he: "על המחבר", uk: "Про автора", ms: "Tentang penulis",
};

function relatedMedia(item: PublicArticleSummary) {
  const videoId = item.videos?.vertical || item.videos?.horizontal;
  if (item.cover_image && !/ytimg\.com|youtube(?:-nocookie)?\.com/i.test(item.cover_image)) return { src: item.cover_image, video: Boolean(videoId) };
  return null;
}

function RelatedArticleList({
  items,
  hrefFor,
  watchLabel,
}: {
  items: PublicArticleSummary[];
  hrefFor: (slug: string) => string;
  watchLabel: string;
}) {
  const featuredIndex = Math.max(
    0,
    items.findIndex((item) => relatedMedia(item)),
  );
  const featured = items[featuredIndex] ?? items[0];
  const rest = items.filter((item) => item.id !== featured.id);
  const media = relatedMedia(featured);

  return (
    <div className="mt-8 grid gap-4">
      <Link prefetch={false} href={hrefFor(featured.slug)} className="vi-articles-related grid overflow-hidden border border-gold/[0.22] hover:border-gold/50 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        {media ? (
          <span className="relative block min-h-[14rem] bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media.src} alt="" loading="lazy" decoding="async" className="h-full min-h-[14rem] w-full object-cover" />
            {media.video ? (
              <span className="absolute bottom-3 left-3 bg-black/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-paper">
                {watchLabel}
              </span>
            ) : null}
          </span>
        ) : null}
        <span className="block p-5 md:p-7">
          <p className="font-serif text-2xl leading-tight text-paper md:text-3xl">{featured.title}</p>
          {featured.excerpt ? <p className="mt-3 text-sm leading-6 text-paper/60">{featured.excerpt.slice(0, 180)}</p> : null}
        </span>
      </Link>
      {rest.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {rest.map((item) => (
            <li key={item.id}>
              <Link prefetch={false} href={hrefFor(item.slug)} className="vi-articles-related block border border-gold/[0.14] p-5 hover:border-gold/40">
                <p className="font-serif text-xl text-paper">{item.title}</p>
                {item.excerpt ? <p className="mt-2 text-sm leading-6 text-paper/55">{item.excerpt.slice(0, 120)}</p> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
