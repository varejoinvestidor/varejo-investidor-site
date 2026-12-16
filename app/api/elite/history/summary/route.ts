import { NextResponse } from "next/server";
import { loadPublicEliteHub } from "../../../../../src/elite/loadPublicEliteHub";
import { compactEliteHistory } from "../../../../../src/elite/compactEliteHistory";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await loadPublicEliteHub();
  const current = data.source.state === "current";
  return NextResponse.json(compactEliteHistory(data), {
    status: data.source.state === "unavailable" ? 503 : 200,
    headers: {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Vercel-CDN-Cache-Control": current ? "public, s-maxage=60" : "no-store",
    },
  });
}
