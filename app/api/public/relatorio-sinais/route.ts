import { NextResponse } from "next/server";
import { absoluteSiteUrl } from "../../../../src/config/site";
import { loadPublicEliteHub } from "../../../../src/elite/loadPublicEliteHub";
import { monthlyReportHref } from "../../../../src/elite/monthlyReportLink";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await loadPublicEliteHub();
  const current = data.source.state === "current";
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=0, must-revalidate",
    "Vercel-CDN-Cache-Control": current ? "public, s-maxage=60" : "no-store",
  };
  const monthly = data.monthly.map((m) => ({
    year: m.year, month: m.month, monthIndex: m.monthIndex,
    signals: m.signals, result: m.result, pips: m.pips, status: m.status,
    url: absoluteSiteUrl(monthlyReportHref(m.month, m.year)),
  }));
  // Exposure is limited to public aggregates. No operations, entry/alvo/stop,
  // admin/session identifiers, or other user/payment data is serialized.
  return NextResponse.json({
    locale: "pt-BR", source: data.source, archivedAt: data.archivedAt ?? null,
    stats: data.stats ?? null, monthly, url: absoluteSiteUrl("/sinais"),
  }, { headers, status: data.source.state === "unavailable" ? 503 : 200 });
}
