import Image from "next/image";
import { homeFounderCopy } from "../i18n/homeFounderCopy";
import { isRtlLocale, isSupportedLocale, type Locale } from "../i18n/locales";
import { verifiedLocalizedPath } from "../i18n/routing";

export function HomeFounder({ locale }: { locale: Locale }) {
  if (!isSupportedLocale(locale)) return null;
  const [title, biography, mission, biographyLink] = homeFounderCopy[locale];
  const href = verifiedLocalizedPath("/sobre", locale);
  return (
    <section
      id="quem-esta-por-tras"
      aria-labelledby="home-founder-title"
      dir={isRtlLocale(locale) ? "rtl" : "ltr"}
      className="border-y border-ink/[0.12] bg-paper px-5 py-14 text-ink md:px-8 md:py-20 lg:px-12 xl:px-16"
    >
      <div className="mx-auto grid max-w-[1280px] items-start gap-8 md:grid-cols-[minmax(0,0.55fr)_minmax(0,1fr)] md:gap-12">
        <figure className="mx-auto w-full max-w-[15rem] overflow-hidden rounded-lg border border-ink/[0.12] md:mx-0 md:max-w-xs">
          <Image
            src="/sobre/vinicius-pereira.webp"
            alt="Vinicius Pereira"
            width={768}
            height={939}
            sizes="(min-width: 768px) 320px, 240px"
            className="h-auto w-full"
          />
        </figure>
        <div className="min-w-0 space-y-5 [overflow-wrap:anywhere]">
          <h2 id="home-founder-title" className="text-balance font-serif text-3xl leading-tight tracking-[-0.035em] sm:text-4xl lg:text-5xl">
            {title}
          </h2>
          <div className="space-y-5 text-base leading-relaxed text-ink/[0.85] md:text-lg md:leading-8">
            <p>{biography}</p>
            <p>{mission}</p>
          </div>
          {href ? (
            <a
              href={href}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-ink underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
            >
              {biographyLink}
              <span aria-hidden="true">{isRtlLocale(locale) ? "←" : "→"}</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
