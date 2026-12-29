import { NextResponse } from "next/server";
import { isSupportedLocale, type SupportedLocale } from "../../../../../src/i18n/locales";
import { isIchimokuCheckoutEnabled } from "../../../../../src/data/ichimokuPrelaunch";

// Verified via the official Lastlink catalog on 29 Dec 2026. Server-only registry.
// Legacy PT offer remains unchanged; the new public card does not expose its link.
// EN and ES new offers are closed. Add only verified offer links; never use a
// different language as fallback. Site-only UK/MS have no checkout yet.
const CHECKOUTS: Readonly<Partial<Record<SupportedLocale, string>>> = {
  pt: "https://lastlink.com/p/C7E4EC3E8",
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
