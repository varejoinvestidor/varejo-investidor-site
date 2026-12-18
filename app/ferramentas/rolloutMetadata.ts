import type { Metadata } from "next";
import { buildPageMetadata } from "../../src/data/localeMetadata";
import { verifiedLocalizedPath } from "../../src/i18n/routing";

export function rolloutToolMetadata(path: string, locale: "uk" | "ms", copy: { title: string; description: string }): Metadata {
  const canonical = verifiedLocalizedPath(path, locale);
  if (!canonical) return { ...copy, robots: { index: false, follow: false } };
  // The resource index has its own allowlist, so this narrow page override is
  // necessary to avoid a Portuguese canonical for native locale content.
  const metadata = buildPageMetadata(path, locale, copy);
  const languages = { ...metadata.alternates?.languages };
  for (const language of ["uk", "ms"] as const) {
    const translated = verifiedLocalizedPath(path, language);
    if (translated) languages[language] = translated;
  }
  return { ...metadata, alternates: { canonical, languages } };
}
