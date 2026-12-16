import { NextResponse } from "next/server";
import { buildGlobalMarketTape } from "../../../src/market/globalMarketTape";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const items = await buildGlobalMarketTape();
  const hasQuotes = items.length > 0;
  return NextResponse.json(
    { items, updatedAt: hasQuotes ? new Date().toISOString() : null },
    {
      headers: {
        // Public quotes do not vary with cookies, locale, or account. Separately
        // cap browser freshness and share a single short-lived CDN response.
        "Cache-Control": hasQuotes ? "public, max-age=15" : "public, max-age=0",
        "Vercel-CDN-Cache-Control": hasQuotes
          ? "public, s-maxage=45, stale-while-revalidate=45"
          : "public, s-maxage=15",
      },
    },
  );
}
