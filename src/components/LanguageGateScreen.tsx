"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { SiteThemeToggle } from "./SiteThemeToggle";
import { LocaleFlagIcon } from "./LocaleFlagIcon";
import { LANGUAGE_CATALOG, persistLanguageChoice } from "../i18n/languageCatalog";
import { getLanguageGateBadgeForUi, getLanguageGateCopy } from "../i18n/languageGateCopy";
import { isRtlLocale, localeToHtmlLang, type SupportedLocale } from "../i18n/locales";
import { localizedPath, verifiedLocalizedPath } from "../i18n/routing";
import {
  detectLocaleFromNavigator,
  languageGateUiLocale,
  type SuggestedLocaleResult,
  type SuggestSource,
} from "../i18n/suggestLocale";


type GeoSuggestPayload = SuggestedLocaleResult & {
  uiLocale?: SupportedLocale;
  countryLabel?: string | null;
  languageName?: string;
};

type Props = {
  initial: SuggestedLocaleResult & { uiLocale: SupportedLocale };
  countryLabel: string | null;
  languageName: string;
  fixedUiLocale?: "uk" | "ms";
};

function useCountryDisplayName(countryCode: string | null, uiLocale: SupportedLocale): string | null {
  return useMemo(() => {
    if (!countryCode) return null;
    try {
      const dn = new Intl.DisplayNames([localeToHtmlLang(uiLocale)], { type: "region" });
      return dn.of(countryCode) ?? countryCode;
    } catch {
      return countryCode;
    }
  }, [countryCode, uiLocale]);
}

export function LanguageGateScreen({ initial, countryLabel, languageName: initialLanguageName, fixedUiLocale }: Props) {
  const searchParams = useSearchParams();
  const [hovered, setHovered] = useState<SupportedLocale | null>(null);

  const [suggested, setSuggested] = useState(initial.locale);
  const [source, setSource] = useState<SuggestSource>(initial.source);
  const [countryCode, setCountryCode] = useState<string | null>(initial.countryCode);
  const [uiLocale, setUiLocale] = useState(fixedUiLocale ?? initial.uiLocale);
  const [languageName, setLanguageName] = useState(initialLanguageName);

  useEffect(() => {
    let cancelled = false;

    async function refine() {
      try {
        const res = await fetch("/api/geo/suggest", { credentials: "same-origin" });
        if (!res.ok) return;
        const data = (await res.json()) as GeoSuggestPayload;
        if (cancelled) return;

        if (data.locale) {
          setSuggested(data.locale);
          setSource(data.source);
          setCountryCode(data.countryCode);
          if (!fixedUiLocale) setUiLocale(data.uiLocale ?? languageGateUiLocale(data.locale, data.source));
          if (data.languageName) setLanguageName(data.languageName);
        }
      } catch {
        const nav = detectLocaleFromNavigator();
        if (cancelled) return;
        if (!initial.countryCode) {
          setSuggested(nav);
          setSource("browser");
          if (!fixedUiLocale) setUiLocale(languageGateUiLocale(nav, "browser"));
          const name = LANGUAGE_CATALOG.find((item) => item.locale === nav)?.nativeName;
          if (name) setLanguageName(name);
        }
      }
    }

    void refine();
    return () => {
      cancelled = true;
    };
  }, [initial.countryCode, fixedUiLocale]);

  const localizedCountry = useCountryDisplayName(countryCode, uiLocale);
  const countryForHint = localizedCountry ?? countryLabel;

  const copy = getLanguageGateCopy(uiLocale);
  const translatedLanguageNames = fixedUiLocale ? new Intl.DisplayNames(fixedUiLocale, { type: "language" }) : null;
  const [orderedCatalog, setOrderedCatalog] = useState(LANGUAGE_CATALOG);

  useEffect(() => {
    setOrderedCatalog(() => {
      const rest = LANGUAGE_CATALOG.filter((item) => item.locale !== suggested);
      const pick = LANGUAGE_CATALOG.find((item) => item.locale === suggested);
      return pick ? [pick, ...rest] : LANGUAGE_CATALOG;
    });
    document.documentElement.lang = localeToHtmlLang(uiLocale);
    document.documentElement.dir = isRtlLocale(uiLocale) ? "rtl" : "ltr";
  }, [suggested, uiLocale]);

  const hint =
    source === "geo" && countryForHint
      ? copy.geoHint(countryForHint, languageName)
      : source === "browser"
        ? copy.browserHint(languageName)
        : copy.defaultHint;

  function languageDestination(locale: SupportedLocale) {
    const returnTo = searchParams?.get("returnTo");
    const valid = returnTo && /^\/(?![\/\\])/.test(returnTo) && !returnTo.includes("\\") && !/^\/(?:[a-z]{2,3}\/)?idioma(?:[/?#]|$)/i.test(returnTo);
    if (fixedUiLocale && valid) {
      const url = new URL(returnTo, "https://www.varejoinvestidor.com");
      if (!/^\/(?:[a-z]{2,3}\/)?(?:admin|api|auth|sucesso|cancelado)(?:\/|$)/i.test(url.pathname)) {
        const localized = verifiedLocalizedPath(url.pathname, locale);
        if (localized) return localized + url.search + url.hash;
      }
      return localizedPath("/", locale);
    }
    return valid ? returnTo : localizedPath("/", locale);
  }

  function chooseLocale(event: MouseEvent<HTMLAnchorElement>, locale: SupportedLocale) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    persistLanguageChoice(locale);
    document.documentElement.lang = localeToHtmlLang(locale);
    document.documentElement.dir = isRtlLocale(locale) ? "rtl" : "ltr";
    window.location.assign(languageDestination(locale));
  }

  const suggestedEntry = LANGUAGE_CATALOG.find((item) => item.locale === suggested);

  return (
    <main lang={fixedUiLocale} data-language-gate-screen className="language-gate relative flex min-h-screen flex-col overflow-hidden">
      <div className="language-gate-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="language-gate-glow pointer-events-none absolute -left-32 top-20 h-96 w-96 rounded-full bg-gold/[0.08] blur-3xl" aria-hidden="true" />
      <div className="language-gate-glow pointer-events-none absolute -right-20 bottom-0 h-[28rem] w-[28rem] rounded-full bg-rise/[0.06] blur-3xl" aria-hidden="true" />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-12 md:py-7">
        <div className="flex items-center gap-3">
          <span className="language-gate-logo grid h-10 w-10 shrink-0 place-items-center border border-gold/30 bg-ink text-xs font-bold text-gold">VI</span>
          <div>
            <p className="font-serif text-xl tracking-[-0.03em]">Varejo Investidor</p>
            <p className="language-gate-muted text-xs font-bold leading-5">{copy.platformTagline}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <p className="language-gate-muted hidden text-xs font-semibold lg:block">{getLanguageGateBadgeForUi(uiLocale)}</p>
          <SiteThemeToggle locale={uiLocale} variant="gate" />
        </div>
      </header>

      <section className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 gap-7 px-5 pb-14 md:grid-cols-[0.95fr_1.05fr] md:items-start md:gap-10 md:px-12">
        <div
          className="min-w-0 md:pt-5"
        >
          <p className="text-xs font-bold uppercase tracking-[0.34em] text-gold">{copy.eyebrow}</p>
          <h1 className="mt-5 text-balance font-serif text-[clamp(2rem,6vw,3.55rem)] leading-[1.12] tracking-[-0.038em]">{copy.title}</h1>
          <p className="language-gate-muted mt-4 max-w-md text-base leading-7">{copy.subtitle}</p>

          <div className="language-gate-callout mt-5 rounded-lg border px-4 py-3 text-sm leading-relaxed">
            {hint}
          </div>

          <p className="language-gate-muted mt-4 text-sm">
            {copy.suggestedLead}{" "}
            <span className="font-semibold text-gold">{languageName}</span>
            <span className="language-gate-muted">. {copy.suggestedPending}</span>
          </p>

          {suggestedEntry ? (
            <a
              href={languageDestination(suggested)}
              onClick={(event) => chooseLocale(event, suggested)}
              className="language-gate-continue mt-5 inline-flex min-h-[44px] items-center gap-2 rounded border border-gold/55 bg-gold px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-ink transition hover:bg-gold/90"
            >
              <LocaleFlagIcon locale={suggested} className="h-3.5 w-5 overflow-hidden rounded-[2px]" />
              {copy.continueIn(suggestedEntry.nativeName)}
            </a>
          ) : null}

          <div className="language-gate-mascot-frame mt-7">
            <Image
              src="/banners/artes/trio-retrato-v2.webp"
              alt=""
              width={1120}
              height={747}
              sizes="(max-width: 767px) 272px, 448px"
              className="language-gate-mascot mx-auto h-auto w-full max-w-[17rem] md:mx-0 md:max-w-md"
              priority
            />
          </div>
        </div>

        <div
          className="min-w-0"
        >
          <div className="language-gate-panel rounded-xl border p-3 md:p-5">
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-label={copy.listAria}>
              {orderedCatalog.map((item) => {
                const isSuggested = item.locale === suggested;
                const isRtl = isRtlLocale(item.locale);
                const tier = item.tier === "global" ? copy.tierGlobal : "";
                const isHover = hovered === item.locale;

                return (
                  <li key={item.locale}>
                  <a
                    href={languageDestination(item.locale)}
                    onClick={(event) => chooseLocale(event, item.locale)}
                    onMouseEnter={() => setHovered(item.locale)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(item.locale)}
                    onBlur={() => setHovered(null)}
                    data-suggested={isSuggested ? "true" : undefined}
                    className={`language-gate-option group flex min-h-[56px] w-full items-center gap-3 rounded-md border px-3 py-2 text-start transition ${
                      isSuggested
                        ? "border-gold/55 bg-gold/[0.07]"
                        : "border-[#f4f0e8]/10 bg-[#f4f0e8]/[0.02] hover:border-gold/40 hover:bg-gold/[0.06]"
                    } ${isHover ? "border-gold/50" : ""}`}
                    dir={isRtl ? "rtl" : "ltr"}
                    lang={localeToHtmlLang(item.locale)}
                  >
                    <LocaleFlagIcon locale={item.locale} className="h-4 w-6 shrink-0 overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgba(255,255,255,0.12)]" />
                    <span className="min-w-0 flex-1">
                      <span className="language-gate-name-row flex flex-wrap items-center gap-2">
                        <span className="language-gate-native-name block text-base font-bold leading-snug">
                          {item.nativeName}
                        </span>
                        {isSuggested ? (
                          <span className="language-gate-suggested-badge shrink-0 rounded-full border border-gold/55 bg-gold/18 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-gold">
                            {copy.suggestedBadge}
                          </span>
                        ) : null}
                      </span>
                      <span className="language-gate-muted mt-0.5 flex flex-wrap items-center gap-x-2 text-xs leading-5">
                        <span lang={fixedUiLocale}>{translatedLanguageNames?.of(item.locale === "tl" ? "fil" : item.locale) ?? item.englishName}</span>
                        {tier ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="uppercase tracking-[0.12em]">{tier}</span>
                          </>
                        ) : null}
                      </span>
                      {item.locale === "uk" ? (
                        <span className="language-gate-muted block text-xs leading-5" lang={fixedUiLocale === "pt" ? "pt-BR" : "uk"}>
                          {fixedUiLocale === "pt" ? "Canais em inglês" : "Канали англійською"}
                        </span>
                      ) : null}
                    </span>
                    <span className="language-gate-enter-label text-[10px] font-bold uppercase tracking-[0.18em] text-gold opacity-90 transition md:text-gold/70 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                      {copy.enter}
                    </span>
                  </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
