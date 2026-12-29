import Image from "next/image";
import { EditorialCardIllustration } from "./EditorialCardIllustration";
import { isSupportedLocale, isRtlLocale, localeToHtmlLang, type SupportedLocale } from "../i18n/locales";
import { ICHIMOKU_PRELAUNCH_COPY, ichimokuPlannedPrice, isIchimokuCheckoutEnabled } from "../data/ichimokuPrelaunch";

/** Public product card; approved checkouts use the locale-specific server route. */
export function IchimokuPrelaunchCard({ locale }: { locale: string }) {
  if (!isSupportedLocale(locale)) return null;
  const lang = locale as SupportedLocale;
  const [title, level, intro, contents, priceLabel, status, note] = ICHIMOKU_PRELAUNCH_COPY[lang];
  const checkoutEnabled = isIchimokuCheckoutEnabled(lang);
  return (
    <section id="domine-ichimoku" data-ichimoku-prelaunch data-checkout-enabled={checkoutEnabled ? "true" : "false"}
      lang={localeToHtmlLang(lang)} dir={isRtlLocale(lang) ? "rtl" : "ltr"} aria-labelledby="domine-ichimoku-title"
      className="mx-auto my-10 w-[calc(100%-2rem)] max-w-[1180px] scroll-mt-28 overflow-hidden rounded-sm border border-neutral-500/40 bg-[#15171a] px-5 py-7 text-white shadow-fine sm:px-7 md:py-9">
      <div className="grid min-w-0 gap-6 md:grid-cols-[minmax(150px,240px)_minmax(0,1fr)] md:items-center lg:grid-cols-[minmax(160px,220px)_minmax(0,1fr)_minmax(180px,240px)]">
        <div className="mx-auto w-full max-w-[220px]">
          {lang === "pt" ? (
            <Image src="/products/ebook-ichimoku.png" alt="Capa do ebook Domine o Ichimoku" width={512} height={768}
              className="h-auto max-h-[330px] w-full rounded-sm object-contain" sizes="(max-width: 768px) 70vw, 220px" />
          ) : (
            <EditorialCardIllustration name="study" compact />
          )}
        </div>
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#d6ae61]">{level}</p>
          <h2 id="domine-ichimoku-title" className="mt-3 font-serif text-3xl leading-tight text-white sm:text-4xl">{title}</h2>
          <p className="mt-4 text-base leading-7 text-neutral-100">{intro}</p>
          <p className="mt-3 text-sm leading-7 text-neutral-300">{contents}</p>
        </div>
        <aside className="min-w-0 rounded-sm border border-neutral-500/60 bg-[#202328] p-5 text-center md:col-span-2 lg:col-span-1">
          <p className="text-sm font-semibold !text-neutral-200">{priceLabel}</p>
          <p className="mt-2 font-serif text-4xl leading-tight text-white"><bdi className="!text-white">{ichimokuPlannedPrice(lang)}</bdi></p>
          {checkoutEnabled ? (
            <a href={`/api/ichimoku/checkout/${lang}`} className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-sm bg-[#d6ae61] px-4 py-3 font-semibold text-[#15171a]">
              {status}
            </a>
          ) : (
            <button type="button" disabled aria-describedby="domine-ichimoku-availability"
              className="mt-5 min-h-12 w-full cursor-not-allowed rounded-sm border border-neutral-500 bg-[#353a40] px-4 py-3 text-sm font-semibold text-white">
              {status}
            </button>
          )}
          <p id="domine-ichimoku-availability" className="mt-3 text-xs leading-5 !text-neutral-200">{note}</p>
        </aside>
      </div>
    </section>
  );
}
