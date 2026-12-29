import { NextResponse } from "next/server";
import { isSupportedLocale, type SupportedLocale } from "../../../../../src/i18n/locales";
import { isIchimokuCheckoutEnabled } from "../../../../../src/data/ichimokuPrelaunch";

// Locale-specific checkout URLs, verified via the official Lastlink catalog on 29 Dec 2026.
// The 22 product languages have exact links. UK/MS have no matching offer; never fallback.
const CHECKOUTS: Readonly<Partial<Record<SupportedLocale, string>>> = {
  ar: "https://lastlink.com/p/CAFEC7D9E",
  bn: "https://lastlink.com/p/CB89EA0EA",
  de: "https://lastlink.com/p/C04114F7A",
  en: "https://lastlink.com/p/C946F1F9A",
  es: "https://lastlink.com/p/C181986A6",
  fa: "https://lastlink.com/p/C0798E9D0",
  fr: "https://lastlink.com/p/C6A9CD408",
  he: "https://lastlink.com/p/CACCD12D9",
  hi: "https://lastlink.com/p/CF1319837",
  id: "https://lastlink.com/p/CCEADAFBF",
  it: "https://lastlink.com/p/CA04FB6AB",
  ja: "https://lastlink.com/p/C725D97B1",
  ko: "https://lastlink.com/p/CDD99577C",
  pl: "https://lastlink.com/p/C4E5DB4CE",
  pt: "https://lastlink.com/p/C1EE3F8C4",
  ru: "https://lastlink.com/p/CADAB2D81",
  th: "https://lastlink.com/p/CFFE1EDB2",
  tl: "https://lastlink.com/p/C0B0420E5",
  tr: "https://lastlink.com/p/C287F210E",
  ur: "https://lastlink.com/p/CCCE5F33E",
  vi: "https://lastlink.com/p/CA44FB0B8",
  zh: "https://lastlink.com/p/C4B671D98",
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
