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
import { FORMATION_CHARACTER_PACKAGES, formatFormationPrice, productsByTrack } from "../../src/data/formationPricing";
import { getFormationPricingUi } from "../../src/data/formationPricingUi";
import { getLevelCharacterCopy, getLevelPageUi } from "../../src/data/institutionalLevelPages";
import { getFormigaChannelUrl } from "../../src/data/whatsappChannels";
import { isRtlLocale, localeToHtmlLang, translations, type SupportedLocale } from "../../src/i18n";
import { localeFromPublicPath, localizedPath } from "../../src/i18n/routing";
import { getNativeLevelLocale } from "../../src/data/nativeLevelLocale";
import { formigaCopy } from "./formigaCopy";
import { FormigaRealLife } from "./FormigaRealLife";
import styles from "./formiga.module.css";

const trackLocales = new Set<SupportedLocale>(["pt", "en", "es", "he"]);
const characterLocales = new Set<SupportedLocale>(["pt", "en", "es", "he", "hi", "ja"]);
const assets = productsByTrack("formiga");
const fullTrack = FORMATION_CHARACTER_PACKAGES.find(({ id }) => id === "formiga");

export function FormigaFormation({ locale: initialLocale }: { locale: SupportedLocale }) {
  const { changeLocale } = useSiteLocale();
  const pathname = usePathname();
  const [locale, setLocale] = useState(initialLocale);
  useEffect(() => {
    // Localized public URLs can be internally rewritten to the unprefixed route.
    const routed = localeFromPublicPath(window.location.pathname) ?? initialLocale;
    setLocale(routed);
    document.documentElement.lang = localeToHtmlLang(routed);
    document.documentElement.dir = isRtlLocale(routed) ? "rtl" : "ltr";
  }, [initialLocale, pathname]);
  const t = translations[locale];
  const native = getNativeLevelLocale(locale);
  const custom = native?.formiga ?? formigaCopy[locale];
  const language = localeToHtmlLang(locale);
  const direction = isRtlLocale(locale) ? "rtl" : "ltr";
  const characterLanguage = native || characterLocales.has(locale) ? language : "en";
  const roadmapLanguage = native || trackLocales.has(locale) ? language : "en";
  const copy = { ...getLevelCharacterCopy("formiga", locale), ...native?.principles.formiga };
  const ui = native?.ui ?? getLevelPageUi(locale);
  const pricing = getFormationPricingUi(locale);
  const track = getEducationTrack(locale, "formiga");
  const ctaLabel = custom?.close.cta ?? t.freeChannel.button;
  const channelHref = native ? localizedPath("/canais-whatsapp", locale) : getFormigaChannelUrl(locale, t.freeChannel.link);
  const educationHref = localizedPath("/educacao", locale);
  const money = (brl: number, usd: number) => formatFormationPrice(locale === "pt" ? brl : usd, locale);
  const exerciseNumber = new Intl.NumberFormat(language, {
    ...(native || locale === "pt" ? { style: "currency", currency: "BRL" } : locale === "en" ? { style: "currency", currency: "USD" } : {}),
    maximumFractionDigits: 0,
  });

  return (
    <main className={styles.page} lang={language} dir={direction}>
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
      <section className={styles.hero} aria-labelledby="formiga-title">
        <div className={styles.wrap}>
          <div className={styles.heroGrid}>
            <div className={styles.heroText}>
              <p className={styles.eyebrow}><span aria-hidden="true" />{ui.levelFormiga}</p>
              <h1 id="formiga-title" lang={characterLanguage} dir="auto">{custom?.title ?? copy.heroTitle}</h1>
              <p className={styles.lead} lang={characterLanguage} dir="auto">{custom?.intro ?? copy.heroSubtitle}</p>
              <div className={styles.actions}>
                <a className={styles.primary} href={channelHref} target={native ? undefined : "_blank"} rel={native ? undefined : "noopener noreferrer"}><WhatsAppMark />{ctaLabel}</a>
                <a className={styles.secondary} href="#arquitetura-patrimonial" lang={native ? language : locale === "pt" || locale === "es" ? locale : "en"}>{native?.ui.wealthArchitecture ?? (locale === "pt" ? "Arquitetura patrimonial" : locale === "es" ? "Arquitectura patrimonial" : "Wealth architecture")}</a>
                <a className={styles.secondary} href="#trilha-formiga">{native?.ui.fiveStages ?? (locale === "pt" ? "Ver as cinco etapas" : custom ? copy.secondaryCta : ui.formationTitle)}</a>
              </div>
            </div>
            <figure className={styles.portrait} aria-hidden="true">
              <div className={styles.portraitTags}><span>VI / F</span><span>01—05</span></div>
              <div className={styles.portraitGrid} />
              <span className={styles.watermark}>F</span>
              <Image
                src="/characters/partners-etapa-formiga.webp"
                alt=""
                width={1312}
                height={1199}
                sizes="(min-width: 1160px) 480px, (min-width: 800px) 42vw, 90vw"
                priority
                className={styles.mascot}
              />
            </figure>
          </div>
        </div>
      </section>

      <section className={styles.content} aria-labelledby="formiga-philosophy">
        <div className={`${styles.wrap} ${styles.philosophy}`}>
          <div>
            <p className={styles.eyebrow}><span aria-hidden="true" />{ui.philosophyTitle}</p>
            <h2 id="formiga-philosophy" lang={characterLanguage} dir="auto">{custom?.philosophyTitle ?? copy.conceptTitle}</h2>
            <div lang={characterLanguage} dir="auto" className={styles.paragraphs}>
              {copy.philosophyParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>
          <aside className={styles.principle}>
            <p className={styles.eyebrow}><span aria-hidden="true" />{ui.coreMessageLabel}</p>
            <blockquote lang={characterLanguage} dir="auto">{copy.coreMessage}</blockquote>
            <p lang={characterLanguage} dir="auto">{copy.evolutionText}</p>
          </aside>
        </div>
      </section>

      <FormigaRealLife locale={locale} />
      <PatrimonyArchitecture level="formiga" locale={locale} />

      <section id="trilha-formiga" className={`${styles.content} ${styles.curriculum}`} aria-labelledby="formiga-roadmap">
        <div className={styles.wrap}>
          <div className={styles.sectionHeading}>
            <p className={styles.eyebrow}><span aria-hidden="true" />{ui.formationTitle}</p>
            <h2 id="formiga-roadmap">{custom?.formationTitle ?? native?.ui.levelsCount ?? pricing.levelsCount}</h2>
            <p lang={custom ? language : characterLanguage} dir="auto">{custom?.formationIntro ?? copy.conceptIntro}</p>
          </div>
          <ol className={styles.stages} aria-labelledby="formiga-roadmap">
            {track.levels.map(([code, phase, objective], index) => {
              const product = assets[index];
              const [phaseLabel, objectiveLabel] = native?.tracks.formiga.levels[index] ?? [phase, objective];
              return (
                <li className={styles.stage} key={code}>
                  <span className={styles.stageIndex} aria-hidden="true">{code}</span>
                  <h3 lang={roadmapLanguage} dir="auto">{phaseLabel}</h3>
                  <p lang={roadmapLanguage} dir="auto">{objectiveLabel}</p>
                  {custom?.takeaways[index] ? <p className={styles.takeaway}>{custom.takeaways[index]}</p> : null}
                  {product ? (
                    <div className={styles.stagePrice}>
                      <span>{money(product.priceCents, product.priceUsdCents)}</span>
                      {!native && product.checkoutUrl ? <a href={product.checkoutUrl} target="_blank" rel="noopener noreferrer">{pricing.buyLevel}</a> : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
          {fullTrack ? (
            <div className={styles.package}>
              <div className="flex min-w-0 items-center gap-3"><FinanceCardMark kind={formationTrackMarks["formiga"]} className="!size-9 [&>svg]:size-5" /><div><p className={styles.eyebrow}>{native?.ui.levelsCount ?? pricing.levelsCount}</p><p>{ui.levelFormiga}</p></div></div>
              <strong>{money(fullTrack.priceCents, fullTrack.priceUsdCents)}</strong>
              {!native && fullTrack.checkoutUrl ? (
                <a className={styles.secondary} href={fullTrack.checkoutUrl} target="_blank" rel="noopener noreferrer">{pricing.buyPackage}</a>
              ) : <Link className={styles.secondary} href={educationHref}>{ui.viewEducation}</Link>}
            </div>
          ) : null}
        </div>
      </section>

      {custom ? (
        <section className={styles.content} aria-labelledby="formiga-practice">
          <div className={`${styles.wrap} ${styles.exercise}`}>
            <div>
              <p className={styles.eyebrow}><span aria-hidden="true" />{custom.practice.eyebrow}</p>
              <h2 id="formiga-practice">{custom.practice.title}</h2>
              <div className={styles.paragraphs}>
                <p>{custom.practice.intro}</p>
                <p>{custom.practice.next}</p>
              </div>
            </div>
            <div className={styles.ledger}>
              <dl>
                {[3000, 2700, 300].map((amount, index) => (
                  <div key={amount}><dt>{custom.practice.totals[index]}</dt><dd>{exerciseNumber.format(amount)}</dd></div>
                ))}
              </dl>
              <p>{custom.practice.reflection}</p>
              <small>{custom.practice.note}</small>
            </div>
          </div>
        </section>
      ) : (
        <section className={styles.content} aria-labelledby="formiga-competencies">
          <div className={styles.wrap}>
            <h2 id="formiga-competencies">{getLevelPageUi(locale).competenciesTitle}</h2>
            <ul className={styles.competencies} lang={characterLanguage} dir="auto">
              {copy.competencies.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </section>
      )}

      <section className={styles.closer} aria-labelledby="formiga-whatsapp">
        <div className={`${styles.wrap} ${styles.closeGrid}`}>
          <div>
            <p className={styles.eyebrow}><span aria-hidden="true" />{native?.ui.channelEyebrow ?? t.freeChannel.eyebrow}</p>
            <h2 id="formiga-whatsapp">{custom?.close.title ?? t.freeChannel.title}</h2>
            <p>{custom?.close.text ?? t.freeChannel.text}</p>
          </div>
          <div className={styles.actions}>
            <a className={styles.primary} href={channelHref} target={native ? undefined : "_blank"} rel={native ? undefined : "noopener noreferrer"}><WhatsAppMark />{ctaLabel}</a>
            <Link className={styles.secondary} href={localizedPath("/nivel-lobo", locale)}>{ui.levelLobo}</Link>
          </div>
        </div>
      </section>
      <SupportFooter t={t} locale={locale} onLocaleChange={changeLocale} />
    </main>
  );
}

function WhatsAppMark() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.5 11.75a8.5 8.5 0 0 1-12.4 7.55L3.5 20.5l1.2-4.45a8.5 8.5 0 1 1 15.8-4.3Z" />
      <path d="M9 8.5c-.25.1-.65.5-.65 1.15 0 1.8 2.38 4.6 4.9 5.2.8.2 1.3-.02 1.6-.45.16-.24.37-.7.35-.84l-1.75-.9-.63.67c-.95-.25-2.13-1.4-2.45-2.33l.56-.58L10.2 8.5Z" />
    </svg>
  );
}
