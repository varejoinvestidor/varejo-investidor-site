"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { LocaleFlagIcon } from "../../src/components/LocaleFlagIcon";
import { SiteChrome, SupportFooter, useSiteLocale } from "../../src/components/SiteSections";

import {
  whatsappChannels,
  whatsappGateUiCopy,
  whatsappLandingCopy,
  whatsappLandingLocales,
  WHATSAPP_LANGUAGE_GATE,
  type WhatsAppChannelLevel,
  type WhatsAppLandingLocale,
} from "../../src/data/whatsappChannels";
import { isSupportedLocale, localeToHtmlLang, translations, type Locale } from "../../src/i18n";
import { persistLanguageChoice } from "../../src/i18n/languageCatalog";
import styles from "./whatsappChrome.module.css";
import { nativeDirectory, type NativeChannelCard } from "./nativeChannels";
import { websiteLanguageChannelLinks } from "../../src/components/WebsiteLanguageChannelLinks";
import type { LimitedWebsiteLocale } from "../../src/i18n/locales";
import { localizedPath } from "../../src/i18n/routing";
import { ELITE_LASTLINK_URL, whatsappFormigaBenefits, whatsappJourneyCopy } from "../../src/data/whatsappJourney";

const WHATSAPP_CHARACTER_IMAGES: Record<WhatsAppChannelLevel, string> = {
  formiga: "/banners/artes/formiga-harpia-v2-dark.webp",
  lobo: "/banners/artes/lobo-harpia-v2-dark.webp",
};

const STORAGE_KEY = "varejo_whatsapp_landing_language";
const RTL_LOCALES = new Set<WhatsAppLandingLocale>(["ar", "fa", "ur", "he"]);

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function isLandingLocale(value: string | null | undefined): value is WhatsAppLandingLocale {
  return Boolean(value && whatsappLandingLocales.some((item) => item.locale === value));
}

function flagLocale(locale: WhatsAppLandingLocale): Locale {
  return locale === "pt-pt" ? "pt" : locale;
}

function dispatchLandingEvent(
  event: "language_detected" | "language_changed" | "formiga_click" | "lobo_click" | "elite_checkout_click",
  payload: Record<string, string>,
) {
  if (typeof window === "undefined") return;
  const detail = { event, ...payload };
  window.dispatchEvent(new CustomEvent("varejo:whatsapp-landing", { detail }));
  const dataLayer = (window as Window & { dataLayer?: Record<string, string>[] }).dataLayer;
  if (Array.isArray(dataLayer)) dataLayer.push(detail);
}

function ChannelCard({
  level,
  locale,
  reduceMotion,
  native,
}: {
  level: WhatsAppChannelLevel;
  locale: WhatsAppLandingLocale;
  reduceMotion: boolean | null;
  native?: { card: NativeChannelCard; href?: string; label?: string; interfaceLocale: LimitedWebsiteLocale };
}) {
  const copy = whatsappLandingCopy[locale];
  const levelCopy = native?.card ?? copy[level];
  const href = native ? native.href : whatsappChannels[locale]?.[level];
  const available = Boolean(href);
  const isLobo = level === "lobo";

  function handleClick() {
    dispatchLandingEvent(level === "formiga" ? "formiga_click" : "lobo_click", {
      language: locale,
      ...(native ? { interfaceLanguage: native.interfaceLocale } : {}),
      level,
    });
  }

  const characterSrc = WHATSAPP_CHARACTER_IMAGES[level];
  const { copy: journey, lang } = whatsappJourneyCopy(locale);
  const nativeCopy = native ? nativeDirectory[native.interfaceLocale] : undefined;
  const benefits = native && nativeCopy
    ? { heading: nativeCopy.receives, items: native.card.items, lang: native.interfaceLocale }
    : isLobo ? { heading: journey.receives, items: journey.lobo, lang } : whatsappFormigaBenefits(locale);

  return (
    <motion.article
      id={level}
      aria-labelledby={level + "-title"}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.4, ease: EASE_OUT }}
      className={`whatsapp-channel-card group relative mx-auto w-full max-w-md overflow-hidden border p-5 shadow-[0_28px_90px_rgba(0,0,0,0.28)] transition duration-300 hover:-translate-y-1 sm:max-w-none sm:p-6 lg:p-7 ${
        isLobo
          ? "border-[#c6994a]/40 bg-gradient-to-br from-[#c6994a]/[0.09] via-white/[0.03] to-transparent hover:border-[#c6994a]/60"
          : "border-[#1f9d5b]/30 bg-gradient-to-br from-[#128c4a]/[0.08] via-white/[0.03] to-transparent hover:border-[#26c76f]/45"
      }`}
    >
      <div
        className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${isLobo ? "via-[#c6994a]/55" : "via-[#26c76f]/45"} to-transparent`}
      />
      <div className="whatsapp-channel-card-body text-center">
        <span lang={native?.interfaceLocale ?? lang} className="whatsapp-journey-badge">{isLobo ? "02" : "01"} · {nativeCopy?.free ?? journey.free}</span>
        <div className="whatsapp-channel-figure relative mx-auto w-full max-w-[10.5rem] sm:max-w-[13rem] lg:max-w-[14rem]">
          <Image
            src={characterSrc}
            alt={levelCopy.title}
            width={640}
            height={360}
            sizes="(max-width: 640px) 46vw, 224px"
            className="mx-auto h-auto max-h-[min(11rem,34vw)] w-full object-contain object-bottom sm:max-h-[min(12.5rem,38vw)]"
            priority={level === "formiga"}
          />
        </div>
        <p className="whatsapp-landing-accent mt-3 text-[10px] font-black uppercase tracking-[0.28em] text-[#c6994a]">Varejo Investidor</p>
        <h2 id={level + "-title"} className="mt-2 font-serif text-3xl leading-none tracking-[-0.045em] text-white sm:text-[2rem] lg:text-4xl">{levelCopy.title}</h2>
        {available ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClick}
            data-channel-level={level}
            className={`whatsapp-channel-card-cta mt-5 flex min-h-[3.25rem] max-w-sm items-center justify-center px-5 py-3.5 text-center text-xs font-black uppercase tracking-[0.16em] text-white transition ${
              isLobo ? "bg-[#c6994a] text-black hover:bg-[#d8ad52]" : "bg-[#0f8f56] hover:bg-[#16a767]"
            }`}
          >
            {native ? native.label : copy[level].button}
          </a>
        ) : (
          <div className="whatsapp-channel-card-cta whatsapp-channel-unavailable mt-5 max-w-sm border border-[#c6994a]/20 bg-[#c6994a]/8 px-5 py-4 text-sm font-semibold text-[#e6d5b5]">
            {levelCopy.unavailable}
          </div>
        )}
        <p className="whatsapp-landing-muted mt-3 max-w-md text-sm leading-7 text-white/68 sm:text-base sm:leading-8">{levelCopy.description}</p>
        <div lang={benefits.lang} className="whatsapp-journey-receives mt-4 w-full flex-1 text-start">
          <h3 className="whatsapp-journey-label">{benefits.heading}</h3>
          <ul>
            {benefits.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>
    </motion.article>
  );
}

function LanguageOptionButton({
  locale,
  label,
  short,
  rtl,
  selected,
  onSelect,
}: {
  locale: WhatsAppLandingLocale;
  label: string;
  short: string;
  rtl?: boolean;
  selected: boolean;
  onSelect: (locale: WhatsAppLandingLocale) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(locale)}
      className={`language-gate-option flex w-full items-center gap-3 border px-4 py-3 text-left transition ${
        selected
          ? "border-gold bg-gold/[0.14] text-white"
          : "border-white/10 bg-white/[0.03] text-white/82 hover:border-gold/[0.35] hover:bg-white/[0.06]"
      }`}
      aria-pressed={selected}
      dir={rtl ? "rtl" : "ltr"}
    >
      <LocaleFlagIcon locale={flagLocale(locale)} className="h-4 w-5 shrink-0 overflow-hidden rounded-[2px] shadow-[0_0_0_1px_rgba(255,255,255,0.14)]" />
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{label}</span>
      <span className="whatsapp-landing-code shrink-0 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">{short}</span>
    </button>
  );
}

function LanguageSearchGrid({
  activeLocale,
  search,
  onSearchChange,
  searchPlaceholder,
  gateTitle,
  onSelect,
  listClassName = "mt-3 max-h-[min(52vh,26rem)] overflow-y-auto overscroll-contain pr-1",
}: {
  activeLocale: WhatsAppLandingLocale | null;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  gateTitle: string;
  onSelect: (locale: WhatsAppLandingLocale) => void;
  listClassName?: string;
}) {
  const filteredLocales = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return whatsappLandingLocales;
    return whatsappLandingLocales.filter(
      (item) =>
        item.label.toLowerCase().includes(query) ||
        item.short.toLowerCase().includes(query) ||
        item.locale.toLowerCase().includes(query),
    );
  }, [search]);

  return (
    <>
      <label className="sr-only" htmlFor="whatsapp-lang-search">
        {searchPlaceholder}
      </label>
      <input
        id="whatsapp-lang-search"
        type="search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={searchPlaceholder}
        autoComplete="off"
        className="whatsapp-landing-search w-full border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-gold/[0.45] focus:ring-1 focus:ring-gold/[0.35]"
      />
      <div className={listClassName} role="list" aria-label={gateTitle}>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {filteredLocales.map((item) => (
            <LanguageOptionButton
              key={item.locale}
              locale={item.locale}
              label={item.label}
              short={item.short}
              rtl={item.rtl}
              selected={activeLocale === item.locale}
              onSelect={onSelect}
            />
          ))}
        </div>
        {filteredLocales.length === 0 ? (
          <p className="whatsapp-landing-muted py-8 text-center text-sm text-white/50">{WHATSAPP_LANGUAGE_GATE.emptySearch}</p>
        ) : null}
      </div>
      <p className="whatsapp-landing-muted mt-3 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
        {whatsappLandingLocales.length} {WHATSAPP_LANGUAGE_GATE.languagesCount}
      </p>
    </>
  );
}

function CompactLanguageSelector({
  activeLocale,
  search,
  onSearchChange,
  searchPlaceholder,
  gateTitle,
  expanded,
  onToggleExpanded,
  onCloseExpanded,
  onSelect,
  reduceMotion,
}: {
  activeLocale: WhatsAppLandingLocale;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  gateTitle: string;
  expanded: boolean;
  onToggleExpanded: () => void;
  onCloseExpanded: () => void;
  onSelect: (locale: WhatsAppLandingLocale) => void;
  reduceMotion: boolean | null;
}) {
  const activeMeta = whatsappLandingLocales.find((item) => item.locale === activeLocale);

  function handleSelect(nextLocale: WhatsAppLandingLocale) {
    onSelect(nextLocale);
    onSearchChange("");
    onCloseExpanded();
  }

  return (
    <motion.div
      layout
      initial={reduceMotion ? false : { opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.38, ease: EASE_OUT }}
      className="language-gate-compact language-gate-panel mx-auto w-full max-w-xl border border-gold/[0.28] bg-[#050505]/95 p-3 backdrop-blur-md sm:p-3.5"
    >
      <button
        type="button"
        className="language-gate-compact-trigger flex w-full items-center gap-3 border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-left transition hover:border-gold/[0.35] hover:bg-white/[0.06]"
        aria-expanded={expanded}
        aria-controls="whatsapp-lang-compact-menu"
        onClick={onToggleExpanded}
      >
        {activeMeta ? (
          <>
            <LocaleFlagIcon
              locale={flagLocale(activeMeta.locale)}
              className="h-5 w-6 shrink-0 overflow-hidden rounded-[2px] shadow-[0_0_0_1px_rgba(255,255,255,0.14)]"
            />
            <span className="min-w-0 flex-1">
              <span className="whatsapp-landing-muted block text-xs">{flagLocale(activeLocale) === "pt" ? "Idioma do canal" : gateTitle}</span>
              <span className="block truncate text-sm font-semibold text-white">{activeMeta.label}</span>
            </span>
            <span className="whatsapp-landing-code shrink-0 text-[10px] font-black uppercase tracking-[0.2em] text-gold/80">{activeMeta.short}</span>
          </>
        ) : null}
        <span
          className={`whatsapp-landing-chevron grid h-8 w-8 shrink-0 place-items-center border border-white/10 text-xs text-white/70 transition ${expanded ? "rotate-180 border-gold/30 bg-gold/10" : ""}`}
          aria-hidden="true"
        >
          ▾
        </span>
      </button>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            id="whatsapp-lang-compact-menu"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="pt-3">
              <LanguageSearchGrid
                activeLocale={activeLocale}
                search={search}
                onSearchChange={onSearchChange}
                searchPlaceholder={searchPlaceholder}
                gateTitle={gateTitle}
                onSelect={handleSelect}
                listClassName="language-gate-compact-menu mt-3 overflow-y-auto overscroll-contain pr-1"
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}

function JourneyNavigation({ locale }: { locale: WhatsAppLandingLocale }) {
  const { copy, lang } = whatsappJourneyCopy(locale);
  const levels = whatsappLandingCopy[locale];

  return (
    <nav className="whatsapp-journey-nav" lang={lang} aria-label={copy.journey}>
      <p className="whatsapp-journey-label">{copy.journey}</p>
      <ol>
        <li><a href="#formiga"><span>01</span>{levels.formiga.title}</a></li>
        <li><a href="#lobo"><span>02</span>{levels.lobo.title}</a></li>
        <li><a href="#elite-harpia"><span>03</span>Elite Harpia</a></li>
      </ol>
    </nav>
  );
}

function EliteJourneyCard({ locale }: { locale: WhatsAppLandingLocale }) {
  const { copy, lang } = whatsappJourneyCopy(locale);
  const plansHref = localizedPath("/sinais", flagLocale(locale));

  return (
    <div className="mt-5 sm:mt-6" lang={lang} dir="ltr">
      <article id="elite-harpia" className="whatsapp-journey-elite" aria-labelledby="elite-harpia-title">
        <div className="whatsapp-journey-elite-copy">
          <span className="whatsapp-journey-badge">03 · {copy.paid}</span>
          <p className="whatsapp-journey-label mt-4">Elite Harpia</p>
          <h2 id="elite-harpia-title" className="mt-2 font-serif text-3xl leading-tight sm:text-4xl">{copy.eliteHeadline}</h2>
          <p className="whatsapp-landing-muted mt-4 max-w-2xl text-base leading-7">{copy.eliteDescription}</p>
          <div className="whatsapp-journey-receives mt-4">
            <h3 className="whatsapp-journey-label">{copy.receives}</h3>
            <ul>{copy.eliteBenefits.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <p className="whatsapp-landing-muted mt-4 text-sm leading-6">{copy.risk}</p>
        </div>
        <Image
          src="/banners/artes/elite-harpia-v2-dark.webp"
          alt="Harpia"
          width={640}
          height={420}
          sizes="(max-width: 768px) 72vw, 340px"
          className="whatsapp-journey-elite-image"
        />
      </article>
      <section className="whatsapp-journey-checkout mt-4" aria-labelledby="elite-checkout-title">
        <div className="min-w-0">
          <p className="whatsapp-journey-label">Lastlink · Brasil</p>
          <h2 id="elite-checkout-title" className="mt-1 font-serif text-2xl">{copy.checkoutTitle}</h2>
          <p className="whatsapp-landing-muted mt-2 text-sm leading-6">{copy.checkoutDescription}</p>
        </div>
        <div className="whatsapp-journey-checkout-actions">
          <a
            href={ELITE_LASTLINK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-journey-pay"
            onClick={() => dispatchLandingEvent("elite_checkout_click", { language: locale, level: "elite-harpia" })}
          >
            {copy.checkoutButton}
          </a>
          <a className="whatsapp-journey-plans" href={plansHref}>{copy.plans}</a>
        </div>
      </section>
    </div>
  );
}

export default function WhatsAppChannelsLanding() {
  const reduceMotion = useReducedMotion();
  const [selectedLocale, setSelectedLocale] = useState<WhatsAppLandingLocale | null>(null);
  const [suggestedLocale, setSuggestedLocale] = useState<WhatsAppLandingLocale | null>(null);
  const [search, setSearch] = useState("");
  const [compactPickerOpen, setCompactPickerOpen] = useState(false);

  const activeLocale = selectedLocale;
  const activeCopy = activeLocale ? whatsappLandingCopy[activeLocale] : null;
  const pageDir = activeLocale && RTL_LOCALES.has(activeLocale) ? "rtl" : "ltr";
  const channelsRevealed = Boolean(activeLocale);
  const chromeLocale = activeLocale ? flagLocale(activeLocale) : "pt";
  const chromeCopy = translations[chromeLocale];

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem("varejo_language");
    const normalized = saved === "pt-pt" ? "pt" : saved;
    if (isLandingLocale(normalized)) {
      setSelectedLocale(normalized);
      if (normalized !== saved) window.localStorage.setItem(STORAGE_KEY, normalized);
      dispatchLandingEvent("language_detected", { language: normalized, source: "storage" });
      return;
    }

    const controller = new AbortController();
    void fetch("/api/geo/suggest", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (data?.source !== "default" && isLandingLocale(data?.locale)) setSuggestedLocale(data.locale);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    document.documentElement.lang = localeToHtmlLang(chromeLocale);
    document.documentElement.dir = pageDir;
  }, [chromeLocale, pageDir]);

  function handleLanguageSelect(nextLocale: Locale | WhatsAppLandingLocale) {
    if (!isLandingLocale(nextLocale)) return;
    setSelectedLocale(nextLocale);
    setSearch("");
    setCompactPickerOpen(false);
    window.localStorage.setItem(STORAGE_KEY, nextLocale);
    const siteLocale = flagLocale(nextLocale);
    if (isSupportedLocale(siteLocale)) persistLanguageChoice(siteLocale);
    dispatchLandingEvent(activeLocale ? "language_changed" : "language_detected", { language: nextLocale });
  }

  const suggestedMeta = whatsappLandingLocales.find(({ locale }) => locale === suggestedLocale);
  const gateUi = activeLocale ? whatsappGateUiCopy[activeLocale] : null;
  const gateTitle = gateUi?.gateTitle ?? WHATSAPP_LANGUAGE_GATE.title;
  const gateSubtitle = gateUi?.gateSubtitle ?? WHATSAPP_LANGUAGE_GATE.subtitle;
  const searchPlaceholder = gateUi?.searchPlaceholder ?? WHATSAPP_LANGUAGE_GATE.searchPlaceholder;
  const channelsEyebrow = activeLocale ? whatsappGateUiCopy[activeLocale].channelsEyebrow : "Formiga / Lobo";

  return (
    <>
      <SiteChrome locale={chromeLocale} t={chromeCopy} onLocaleChange={handleLanguageSelect} />
      <main
        lang={localeToHtmlLang(chromeLocale)}
        dir={pageDir}
        className={`whatsapp-channels-landing relative min-h-screen overflow-hidden bg-[#050505] text-white ${styles.main}`}
      >
      <div className="language-gate-grid pointer-events-none absolute inset-0 opacity-35" aria-hidden="true" />
      <div className="language-gate-glow pointer-events-none absolute -left-32 top-16 h-96 w-96 rounded-full bg-gold/[0.08] blur-3xl" aria-hidden="true" />
      <div className="language-gate-glow pointer-events-none absolute -right-24 bottom-0 h-[26rem] w-[26rem] rounded-full bg-[#128c4a]/[0.07] blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col px-5 sm:px-8 lg:px-10">
        <section className={`flex flex-1 flex-col ${channelsRevealed ? "py-6 sm:py-8" : "py-10 sm:py-14"}`}>
          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">
            <AnimatePresence mode="wait">
              {!channelsRevealed ? (
                <motion.div
                  key="language-gate"
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -16, scale: 0.98 }}
                  transition={{ duration: reduceMotion ? 0 : 0.35, ease: EASE_OUT }}
                  className="w-full"
                >
                  <div className="text-center">
                    <p className="whatsapp-landing-accent text-xs font-black uppercase tracking-[0.34em] text-[#c6994a]">WhatsApp</p>
                    <h1 className="mt-5 text-balance font-serif text-4xl leading-[1.02] tracking-[-0.055em] text-white sm:text-5xl lg:text-6xl">
                      {gateTitle}
                    </h1>
                    <p className="whatsapp-landing-muted mx-auto mt-5 max-w-2xl text-base leading-8 text-white/64 sm:text-lg sm:leading-9">{gateSubtitle}</p>
                  </div>

                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.4, ease: EASE_OUT, delay: reduceMotion ? 0 : 0.05 }}
                    className="language-gate-panel mx-auto mt-8 max-w-3xl border border-gold/[0.22] bg-[#050505]/90 p-4 shadow-premium backdrop-blur-md md:p-5"
                  >
                    {suggestedMeta ? (
                      <div className={styles.suggestion}>
                        <p className="whatsapp-landing-muted mb-2 text-sm">Idioma sugerido</p>
                        <LanguageOptionButton
                          {...suggestedMeta}
                          selected={false}
                          onSelect={handleLanguageSelect}
                        />
                      </div>
                    ) : null}
                    <LanguageSearchGrid
                      activeLocale={activeLocale}
                      search={search}
                      onSearchChange={setSearch}
                      searchPlaceholder={searchPlaceholder}
                      gateTitle={gateTitle}
                      onSelect={handleLanguageSelect}
                    />
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  key="channels-layout"
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.32, ease: EASE_OUT }}
                  className="flex w-full flex-1 flex-col"
                >
                  <CompactLanguageSelector
                    activeLocale={activeLocale!}
                    search={search}
                    onSearchChange={setSearch}
                    searchPlaceholder={searchPlaceholder}
                    gateTitle={gateTitle}
                    expanded={compactPickerOpen}
                    onToggleExpanded={() => setCompactPickerOpen((open) => !open)}
                    onCloseExpanded={() => setCompactPickerOpen(false)}
                    onSelect={handleLanguageSelect}
                    reduceMotion={reduceMotion}
                  />

                  <motion.div
                    key={activeLocale}
                    initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.45, ease: EASE_OUT, delay: reduceMotion ? 0 : 0.06 }}
                    className="mx-auto mt-6 w-full max-w-6xl sm:mt-8"
                  >
                    <div className="mb-5 text-center sm:mb-6">
                      <p className="whatsapp-landing-accent text-xs font-black uppercase tracking-[0.28em] text-[#c6994a]">{channelsEyebrow}</p>
                      <h1 className="mt-2 font-serif text-2xl tracking-[-0.04em] text-white sm:mt-3 sm:text-3xl lg:text-4xl">{activeCopy?.title}</h1>
                      <p className="whatsapp-landing-muted mx-auto mt-2 max-w-2xl text-sm leading-7 text-white/58 sm:mt-3 sm:text-base">{activeCopy?.subtitle}</p>
                    </div>
                    <JourneyNavigation locale={activeLocale!} />
                    <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2 lg:items-stretch lg:gap-6">
                      <ChannelCard level="formiga" locale={activeLocale!} reduceMotion={reduceMotion} />
                      <ChannelCard level="lobo" locale={activeLocale!} reduceMotion={reduceMotion} />
                    </div>
                    <EliteJourneyCard locale={activeLocale!} />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

      </div>
      </main>
      <SupportFooter locale={chromeLocale} t={chromeCopy} onLocaleChange={handleLanguageSelect} />
    </>
  );
}


/** Native website view: exact approved cross-language destinations, not the general directory. */
export function NativeWhatsAppChannelsLanding({ locale }: { locale: LimitedWebsiteLocale }) {
  const reduceMotion = useReducedMotion();
  const { t, changeLocale } = useSiteLocale();
  const copy = nativeDirectory[locale];
  const channelPair = websiteLanguageChannelLinks(locale);
  const channelLocale = locale === "uk" ? "en" : "id";

  return (
    <>
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
      <main lang={localeToHtmlLang(locale)} dir="ltr" className={`whatsapp-channels-landing relative min-h-screen overflow-hidden bg-[#050505] text-white ${styles.main}`}>
        <div className="language-gate-grid pointer-events-none absolute inset-0 opacity-35" aria-hidden="true" />
        <div className="language-gate-glow pointer-events-none absolute -left-32 top-16 h-96 w-96 rounded-full bg-gold/[0.08] blur-3xl" aria-hidden="true" />
        <div className="language-gate-glow pointer-events-none absolute -right-24 bottom-0 h-[26rem] w-[26rem] rounded-full bg-[#128c4a]/[0.07] blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col px-5 sm:px-8 lg:px-10">
          <section className="flex flex-1 flex-col py-6 sm:py-8">
            <div className="mx-auto mt-6 w-full max-w-6xl sm:mt-8">
              <div className="mb-5 text-center sm:mb-6">
                <p className="whatsapp-landing-accent text-xs font-black uppercase tracking-[0.28em] text-[#c6994a]">Formiga / Lobo</p>
                <h1 className="mt-2 font-serif text-2xl tracking-[-0.04em] text-white sm:mt-3 sm:text-3xl lg:text-4xl">{copy.title}</h1>
                <p className="whatsapp-landing-muted mx-auto mt-2 max-w-2xl text-sm leading-7 text-white/58 sm:mt-3 sm:text-base">{copy.subtitle}</p>
              </div>
              <nav aria-label={copy.navigation} className="whatsapp-journey-navigation mx-auto mb-4 flex flex-wrap justify-center gap-2">
                <a href="#formiga" className="inline-flex min-h-11 items-center border border-gold/40 px-4 text-sm font-semibold">01 · Formiga</a>
                <a href="#lobo" className="inline-flex min-h-11 items-center border border-gold/40 px-4 text-sm font-semibold">02 · Lobo</a>
              </nav>
              <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2 lg:items-stretch lg:gap-6">
                {(["formiga", "lobo"] as const).map((level) => (
                  <ChannelCard key={level} locale={channelLocale} level={level} reduceMotion={reduceMotion} native={{
                    card: copy.cards[level],
                    interfaceLocale: locale,
                    href: channelPair.options.find((option) => option.level === level)?.href,
                    label: channelPair.options.find((option) => option.level === level)?.label,
                  }} />
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
      <SupportFooter locale={locale} t={t} onLocaleChange={changeLocale} />
    </>
  );
}
