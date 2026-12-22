"use client";

import { portalCopy } from "./copy";
import type { PortalBanner } from "./queries";

export function LoboPortalBanner({
  language,
  banner,
  href,
}: {
  language: string;
  banner: PortalBanner | null;
  href: string | null;
}) {
  const copy = portalCopy(language);
  const destination = banner?.href || href;
  if (!destination) return null;
  const title = banner?.title || copy.bannerTitle;
  const subtitle = banner?.subtitle || copy.bannerSubtitle;
  const extra = banner?.extra || copy.bannerExtra;
  const cta = banner?.cta || copy.bannerCta;
  const wolf = banner?.character_image || banner?.image_desktop || "/characters/lobo-xilo-partner-wolf.webp";
  return (
    <section className="lobo-portal-banner bg-transparent px-5 py-8 md:px-8">
      <a
        href={destination}
        target={banner?.open_new_tab === false ? undefined : "_blank"}
        rel="noreferrer"
        data-vi-track="artigos_lobo_banner"
        className="mx-auto flex min-h-[200px] max-w-7xl flex-col items-center gap-4 bg-[#050505] px-5 py-5 text-white md:flex-row md:items-center md:gap-8 md:px-8"
        style={{ background: banner?.background || "#050505" }}
      >
        <span className="flex h-[168px] w-[148px] shrink-0 items-end justify-center md:h-[180px]">
          <img src={wolf} alt="" className="max-h-full w-auto object-contain object-bottom" />
        </span>
        <div className="min-w-0 flex-1 text-center md:text-start">
          <p className="lobo-portal-kicker text-[10px] font-bold uppercase tracking-[0.22em] text-[#3dce8a]">{copy.bannerEyebrow}</p>
          <h2 className="mt-2 font-serif text-3xl text-white md:text-4xl">{title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/75">{subtitle}</p>
          <p className="mt-2 text-sm text-white/55">{extra}</p>
          <span className="lobo-portal-cta vi-site-btn vi-site-btn-channel mt-5 inline-flex min-h-11 items-center border px-5 text-sm font-bold">{cta}</span>
        </div>
      </a>
    </section>
  );
}
