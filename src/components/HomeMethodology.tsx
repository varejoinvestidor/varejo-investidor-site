"use client";

import { AdaptiveEditorialImage } from "./AdaptiveEditorialImage";
import { trackVarejoClick } from "./SiteSections";
import { homeMethodologyCopy } from "../i18n/homeMethodologyCopy";
import { isRtlLocale, isSupportedLocale, type Locale } from "../i18n/locales";
import { getSharedNavigationCopy } from "../i18n/sharedNavigationCopy";
import { verifiedLocalizedPath } from "../i18n/routing";

const levels = ["formiga", "lobo", "harpia"] as const;

export function HomeMethodology({ locale }: { locale: Locale }) {
  if (!isSupportedLocale(locale)) return null;
  const [eyebrow, title, intro, formation, explore, ...cards] = homeMethodologyCopy[locale];
  const labels = locale === "pt" ? ["Formiga", "Lobo", "Harpia"] : getSharedNavigationCopy(locale).levelLinks;
  const educationHref = verifiedLocalizedPath("/educacao", locale);
  const arrow = isRtlLocale(locale) ? "←" : "→";
  return (
    <section id="formacao" aria-labelledby="home-methodology-title" className="home-levels-section px-5 py-12 md:px-8 md:py-16 lg:px-12 xl:px-16">
      <div className="mx-auto max-w-[1280px]">
        <p className="text-[10px] font-black uppercase tracking-[0.36em] text-gold">{eyebrow}</p>
        <h2 id="home-methodology-title" className="mt-3 font-serif text-4xl leading-[1.04] tracking-[-0.04em] md:text-5xl">{title}</h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-ink/[0.72]">{intro}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {levels.map((level, index) => {
            const [theme, description] = cards[index];
            const label = labels[index];
            const href = verifiedLocalizedPath(`/nivel-${level}`, locale);
            return (
              <article key={level} className="level-card system-module flex min-w-0 flex-col overflow-hidden border border-ink/[0.12] bg-paper [overflow-wrap:anywhere]">
                <div className="overflow-hidden border-b border-ink/[0.08] bg-[#f5efe4] [html[data-site-theme=dark]_&]:bg-transparent">
                  <AdaptiveEditorialImage src={`/formacao/${level}.webp`} alt="" width={640} height={640}
                    sizes="(min-width: 640px) 32vw, 90vw" className="aspect-[1.6] h-auto w-full object-contain" />
                </div>
                <div className="flex flex-1 flex-col p-4 md:p-5">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-ink/[0.72]"><bdi>0{index + 1}</bdi> / {theme}</p>
                  <h3 className="mt-2 text-2xl font-bold text-ink">{label}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-ink/[0.72]">{description}</p>
                  {href ? <a href={href} onClick={() => trackVarejoClick(`home_profile_${level}_click`, { locale })}
                    className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-ink underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
                    <span>{explore} {label} <span aria-hidden="true">{arrow}</span></span>
                  </a> : null}
                </div>
              </article>
            );
          })}
        </div>
        {educationHref ? <a href={educationHref} onClick={() => trackVarejoClick("home_education_base_click", { locale })}
          className="premium-button-gold vi-site-btn vi-site-btn-primary mt-5 inline-flex min-h-11 items-center border px-5 py-3 text-xs font-black uppercase tracking-[0.14em]">
          <span>{formation} <span aria-hidden="true">{arrow}</span></span>
        </a> : null}
      </div>
    </section>
  );
}
