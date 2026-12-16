"use client";

import Image, { type ImageProps } from "next/image";
import { useSyncExternalStore } from "react";
import { BRAND_BANNER_ART } from "../data/brandBannerMedia";

const marketArt = ["acoes", "commodities", "cripto", "etfs", "forex", "fundos-imobiliarios", "ouro", "petroleo"]
  .map((slug) => `/mercados/editorial/${slug}-v1.webp`);
const formationArt = ["formiga", "lobo", "harpia"].map((level) => `/formacao/${level}.webp`);
const themeAwareArt = new Set<string>([...Object.values(BRAND_BANNER_ART), ...marketArt, ...formationArt]);

const listeners = new Set<() => void>();
let observer: MutationObserver | undefined;
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!observer) {
    observer = new MutationObserver(() => { listeners.forEach((onChange) => onChange()); });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-site-theme"] });
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      observer?.disconnect();
      observer = undefined;
    }
  };
}

const getDark = () => document.documentElement.dataset.siteTheme === "dark";
const getServerDark = () => false;

/** Only first-party decorative artwork opts in, never photos or published article evidence. */
export function AdaptiveEditorialImage({ src, priority, ...props }: ImageProps) {
  const alternate = typeof src === "string" && themeAwareArt.has(src) ? src.replace(/\.webp$/, "-dark.webp") : null;
  const dark = useSyncExternalStore(subscribe, getDark, getServerDark);
  const useDark = Boolean(dark && alternate);
  const selected = useDark ? alternate! : src;
  return <Image key={useDark ? "editorial-dark" : "editorial-light"} {...props}
    src={selected} priority={priority && (useDark || !alternate)}
    data-editorial-variant={alternate ? (useDark ? "dark" : "light") : undefined} />;
}
