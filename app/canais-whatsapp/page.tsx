import { headers } from "next/headers";
import { normalizeUrlLocaleSegment } from "../../src/i18n/routing";
import { buildPageMetadata } from "../../src/data/localeMetadata";
import type { Metadata } from "next";
import WhatsAppChannelsLanding from "./WhatsappChannelsLanding";

export function generateMetadata(): Metadata {
  const pathname = headers().get("x-varejo-pathname") ?? "/canais-whatsapp";
  const explicitLocale = normalizeUrlLocaleSegment(pathname.split("/").filter(Boolean)[0] ?? "");
  return buildPageMetadata("/canais-whatsapp", explicitLocale ?? "pt", {
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
  });
}

export default function CanaisWhatsAppPage() {
  const pathname = headers().get("x-varejo-pathname") ?? "/canais-whatsapp";
  const explicitLocale = normalizeUrlLocaleSegment(pathname.split("/").filter(Boolean)[0] ?? "");
  return <WhatsAppChannelsLanding initialLocale={explicitLocale} />;
}
