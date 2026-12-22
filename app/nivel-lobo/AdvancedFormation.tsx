"use client";

import { FinanceCardMark } from "../../src/components/FinanceCardVisual";
import { formationTrackMarks } from "../../src/components/education/formationTrackMarks";
import { PatrimonyArchitecture } from "../../src/components/formation/PatrimonyArchitecture";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteChrome, SupportFooter, useSiteLocale } from "../../src/components/SiteSections";
import { getEducationTrack } from "../../src/data/educationTracks";
import { INSTITUTIONAL_CHARACTER_ART } from "../../src/data/institutionalCharacterArt";
import { FORMATION_CHARACTER_PACKAGES, formatFormationPrice, productsByTrack } from "../../src/data/formationPricing";
import { getFormationPricingUi } from "../../src/data/formationPricingUi";
import { getLevelCharacterCopy, getLevelPageUi, getOtherLevelLinks } from "../../src/data/institutionalLevelPages";
import { getLoboChannelButtonLabel, getLoboChannelUrlWithFallback } from "../../src/data/whatsappChannels";
import { isRtlLocale, localeToHtmlLang, translations, type SupportedLocale } from "../../src/i18n";
import { localeFromPublicPath, localizedPath } from "../../src/i18n/routing";
import { getNativeHarpiaLocale, getNativeLevelLocale } from "../../src/data/nativeLevelLocale";
import { getAdvancedEditorial, type AdvancedTrack } from "./editorialCopy";
import { loboRealLife } from "./loboRealLife";
import { harpiaRealLife } from "./harpiaRealLife";
import styles from "./advancedFormation.module.css";

const trackLocales = new Set<SupportedLocale>(["pt", "en", "es", "he"]);
const characterLocales = new Set<SupportedLocale>(["pt", "en", "es", "he", "hi", "ja"]);

const art = {
  lobo: { code: "L", image: { src: "/characters/lobo-xilo-partner-wolf.webp", width: 904, height: 1000 } },
  harpia: { code: "H", image: INSTITUTIONAL_CHARACTER_ART.harpia },
} as const;

export function AdvancedFormation({ level, locale: initialLocale }: { level: AdvancedTrack; locale: SupportedLocale }) {
  const { changeLocale } = useSiteLocale();
  const pathname = usePathname();
  const [locale, setLocale] = useState(initialLocale);
  useEffect(() => {
    // The locale prefix can be removed by the internal rewrite.
    const routed = localeFromPublicPath(window.location.pathname) ?? initialLocale;
    setLocale(routed);
    document.documentElement.lang = localeToHtmlLang(routed);
    document.documentElement.dir = isRtlLocale(routed) ? "rtl" : "ltr";
  }, [initialLocale, pathname]);
  const t = translations[locale];
  const language = localeToHtmlLang(locale);
  const direction = isRtlLocale(locale) ? "rtl" : "ltr";
  const native = getNativeLevelLocale(locale);
  // Scope new locale coverage to Harpia. The legacy native flag also controls checkout routing.
  const harpia = level === "harpia" ? getNativeHarpiaLocale(locale) : null;
  const characterLanguage = native || harpia || characterLocales.has(locale) ? language : "en";
  const roadmapLanguage = native || harpia || trackLocales.has(locale) ? language : "en";
  const editorial = harpia?.editorial ?? native?.advanced[level] ?? getAdvancedEditorial(level, locale);
  const exercise = editorial ?? getAdvancedEditorial(level, "en")!;
  const copy = { ...getLevelCharacterCopy(level, locale), ...native?.principles[level], ...harpia?.principles };
  const ui = native?.ui ?? { ...getLevelPageUi(locale), ...(harpia && { viewEducation: harpia.viewEducation, otherLevels: harpia.otherLevels }) };
  const pricing = getFormationPricingUi(locale);
  const track = getEducationTrack(locale, level);
  const products = productsByTrack(level);
  const fullTrack = FORMATION_CHARACTER_PACKAGES.find(({ id }) => id === level);
  const money = (brl: number, usd: number) => formatFormationPrice(locale === "pt" ? brl : usd, locale);
  const isWolf = level === "lobo";
  const realityLanguage = locale === "pt" || locale === "es" ? locale : "en";
  const reality = harpia?.reality ?? native?.reality[level] ?? (isWolf ? loboRealLife : harpiaRealLife)[realityLanguage];
  const realityLabels = harpia ? [harpia.labels.realityAction, harpia.labels.realityProgress, harpia.labels.realityLink] : native ? [native.ui.realityAction, native.ui.realityProgress, native.ui.realityLink] : realityLanguage === "pt" ? ["O que fazer na prática", "Como perceber a evolução", "A realidade do nível"] : realityLanguage === "es" ? ["Qué hacer en la práctica", "Cómo reconocer el progreso", "La realidad del nivel"] : ["What to do in practice", "What progress looks like", "What this level is really like"];
  const levelLabel = isWolf ? ui.levelLobo : harpia?.title ?? ui.levelHarpia;
  const mascot = art[level];
  const educationHref = localizedPath("/educacao", locale);
  const commercialHref = localizedPath(isWolf ? "/sinais" : "/servicos", locale);
  const primaryHref = native ? (isWolf ? localizedPath("/canais-whatsapp", locale) : "#vida-real") : isWolf ? getLoboChannelUrlWithFallback(locale) : commercialHref;
  const primaryLabel = native ? (isWolf ? native.ui.channelDirectory : native.ui.realityLink) : isWolf ? getLoboChannelButtonLabel(locale) : harpia?.primaryCta ?? copy.primaryCta;

  return (
    <main className={styles.page} data-formation-track={level} lang={language} dir={direction}>
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />

      <section className={styles.hero} aria-labelledby={level + "-title"}>
        <div className={`${styles.wrap} ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <p className={styles.eyebrow}>{levelLabel}</p>
            <h1 id={level + "-title"} lang={characterLanguage} dir="auto">{editorial?.headline ?? copy.heroTitle}</h1>
            <p className={styles.lead} lang={characterLanguage} dir="auto">{editorial?.intro ?? copy.heroSubtitle}</p>
            <div className={styles.actions}>
              <a className={styles.primary} href={primaryHref} target={isWolf && !native ? "_blank" : undefined} rel={isWolf && !native ? "noopener noreferrer" : undefined}>
                {primaryLabel}
              </a>
              <a className={styles.secondary} href="#vida-real" lang={native || harpia ? language : realityLanguage}>{realityLabels[2]}</a>
              <a className={styles.secondary} href="#arquitetura-patrimonial" lang={native || harpia ? language : realityLanguage}>{harpia?.labels.wealthArchitecture ?? native?.ui.wealthArchitecture ?? (realityLanguage === "pt" ? "Arquitetura patrimonial" : realityLanguage === "es" ? "Arquitectura patrimonial" : "Wealth architecture")}</a>
              <a className={styles.secondary} href="#trilha">{ui.formationTitle}</a>
            </div>
          </div>
          <figure className={styles.portrait} aria-hidden="true">
            <div className={styles.portraitTags}><span>VI / {mascot.code}</span><span>01–05</span></div>
            <div className={styles.portraitGrid} />
            <span className={styles.watermark}>{mascot.code}</span>
            <Image {...mascot.image} unoptimized={level === "lobo"} alt=""
              sizes="(min-width: 1160px) 480px, (min-width: 800px) 42vw, 90vw" priority className={styles.mascot} />
          </figure>
        </div>
      </section>

      <section className={styles.section} aria-labelledby={level + "-concept"}>
        <div className={`${styles.wrap} ${styles.twoCols}`}>
          <div>
            <p className={styles.eyebrow}>{ui.philosophyTitle}</p>
            <h2 id={level + "-concept"} lang={characterLanguage} dir="auto">{copy.conceptTitle}</h2>
            <div className={styles.prose} lang={characterLanguage} dir="auto">
              {copy.philosophyParagraphs.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
          <aside className={styles.principle}>
            <p className={styles.eyebrow}>{ui.coreMessageLabel}</p>
            <blockquote lang={characterLanguage} dir="auto">{copy.coreMessage}</blockquote>
          </aside>
        </div>
      </section>

      <section id="vida-real" className={`${styles.section} ${styles.reality}`} aria-labelledby={`${level}-reality-title`} lang={native || harpia ? language : realityLanguage === "pt" ? "pt-BR" : realityLanguage} dir="ltr">
        <div className={styles.wrap}>
          <header className={styles.sectionHeading}>
            <p className={styles.eyebrow}>{reality.kicker}</p>
            <h2 id={`${level}-reality-title`}>{reality.title}</h2>
            <p>{reality.intro}</p>
          </header>
          <ol className={styles.realityGrid}>
            {reality.cases.map((item, index) => (
              <li className={styles.realityCard} key={item.title}>
                <span className={styles.realityIndex} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.challenge}</p>
                <div className={styles.realityAction}><strong>{realityLabels[0]}</strong><p>{item.action}</p></div>
              </li>
            ))}
          </ol>
          <aside className={`${styles.principle} ${styles.realityProgress}`}>
            <h3>{realityLabels[1]}</h3>
            <p>{reality.progress}</p>
          </aside>
        </div>
      </section>

      <PatrimonyArchitecture level={level} locale={locale} />

      <section id="trilha" className={`${styles.section} ${styles.curriculum}`} aria-labelledby={level + "-roadmap"}>
        <div className={styles.wrap}>
          <div className={styles.sectionHeading}>
            <p className={styles.eyebrow}>{ui.formationTitle}</p>
            <h2 id={level + "-roadmap"}>{native?.ui.levelsCount ?? pricing.levelsCount}</h2>
            <p lang={characterLanguage} dir="auto">{copy.evolutionText}</p>
          </div>
          <ol className={styles.stages}>
            {track.levels.map(([code, phase, objective], index) => {
              const product = products.find(({ level: number }) => number === index + 1);
              const [phaseLabel, objectiveLabel] = harpia?.stages[index] ?? native?.tracks[level].levels[index] ?? [phase, objective];
              return (
                <li className={styles.stage} key={code}>
                  <span className={styles.stepCode} aria-hidden="true">{mascot.code}{index + 1}</span>
                  <div className={styles.stageCopy}>
                    <h3 lang={roadmapLanguage} dir="auto">{phaseLabel}</h3>
                    <p lang={roadmapLanguage} dir="auto">{objectiveLabel}</p>
                    {editorial && <p className={styles.outcome}>{editorial.outcomes[index]}</p>}
                  </div>
                  {product && (
                    <div className={styles.stagePrice}>
                      <span>{money(product.priceCents, product.priceUsdCents)}</span>
                      {!native && product.checkoutUrl && <a href={product.checkoutUrl} target="_blank" rel="noopener noreferrer">{pricing.buyLevel}</a>}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {fullTrack && (
            <div className={styles.package}>
              <div className="flex min-w-0 items-center gap-3"><FinanceCardMark kind={formationTrackMarks[level]} className="!size-9 [&>svg]:size-5" /><div><p className={styles.eyebrow}>{native?.ui.area2 ?? pricing.area2}</p><p>{levelLabel} · {native?.ui.levelsCount ?? pricing.levelsCount}</p></div></div>
              <strong>{money(fullTrack.priceCents, fullTrack.priceUsdCents)}</strong>
              {!native && fullTrack.checkoutUrl ? (
                <a className={styles.secondary} href={fullTrack.checkoutUrl} target="_blank" rel="noopener noreferrer">{pricing.buyPackage}</a>
              ) : <Link className={styles.secondary} href={educationHref}>{ui.viewEducation}</Link>}
            </div>
          )}
        </div>
      </section>

      <section className={styles.section} aria-labelledby={level + "-case"}>
        <div className={`${styles.wrap} ${styles.exercise}`} lang={editorial ? language : "en"} dir="ltr">
          <div className={styles.sectionHeading}>
            <p className={styles.eyebrow}>{exercise.explore}</p>
            <h2 id={level + "-case"}>{exercise.caseTitle}</h2>
            <p>{exercise.caseIntro}</p>
          </div>
          <ol className={styles.caseSteps}>
            {exercise.caseSteps.map(([title, description], index) => (
              <li key={title}><span className={styles.eyebrow}>{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{description}</p></li>
            ))}
          </ol>
          <p className={styles.caseNote}>{exercise.caseNote}</p>
        </div>
      </section>

      <section className={styles.close} aria-label={ui.otherLevels}>
        <div className={styles.wrap}>
          <p className={styles.eyebrow}>{ui.compareProgression}</p>
          <div className={styles.actions}>
            <a className={styles.primary} href={primaryHref} target={isWolf && !native ? "_blank" : undefined} rel={isWolf && !native ? "noopener noreferrer" : undefined}>{primaryLabel}</a>
            {isWolf && <Link className={styles.secondary} href={commercialHref}>{native?.ui.elite ?? copy.primaryCta}</Link>}
            <Link className={styles.secondary} href={educationHref}>{ui.viewEducation}</Link>
            {getOtherLevelLinks(locale, level).map((link) => (
              <Link className={styles.secondary} key={link.id} href={localizedPath(link.href, locale)}>{native ? ({ formiga: native.ui.levelFormiga, lobo: native.ui.levelLobo, harpia: native.ui.levelHarpia })[link.id] : harpia && link.id === "formiga" ? harpia.levelFormiga : link.label}</Link>
            ))}
          </div>
        </div>
      </section>

      <SupportFooter locale={locale} t={t} onLocaleChange={changeLocale} />
    </main>
  );
}
