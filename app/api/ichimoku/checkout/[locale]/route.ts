import { NextResponse } from "next/server";
import { isSupportedLocale, type SupportedLocale } from "../../../../../src/i18n/locales";
import { isIchimokuCheckoutEnabled } from "../../../../../src/data/ichimokuPrelaunch";

// Verified via the official Lastlink catalog on 29 Dec 2026. Server-only registry.
// PT: confirmed active, one-time BRL 79.90 (C1EE3F8C4), owner released.
// EN/ES stay locked in the public route. Never use a different locale as fallback.
// Site-only UK/MS have no checkout yet.
const CHECKOUTS: Readonly<Partial<Record<SupportedLocale, string>>> = {
  pt: "https://lastlink.com/p/C1EE3F8C4",
  en: "https://lastlink.com/p/C946F1F9A",
  es: "https://lastlink.com/p/C181986A6",
};

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };

export function GET(_request: Request, { params }: { params: { locale: string } }) {
  const locale = params.locale;
  if (!isSupportedLocale(locale)) return NextResponse.json({ available: false }, { status: 404, headers });
  const supported = locale as SupportedLocale;
  const checkout = CHECKOUTS[supported];
  if (!isIchimokuCheckoutEnabled(supported) || !checkout) {
    return NextResponse.json({ available: false }, { status: 423, headers });
  }
  return NextResponse.redirect(checkout, { status: 307, headers });
}
