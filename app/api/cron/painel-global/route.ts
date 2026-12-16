import { NextResponse } from "next/server";
import { loadGlobalCountryPanel } from "../../../../src/data/loadGlobalCountryPanel";
import { assertCronBearer } from "../../../../src/publisher/security/cronAuth";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(request: Request) {
  if (!assertCronBearer(request)) return NextResponse.json({ ok: false }, { status: 401 });

  // Same single read-through cache as the public page. Never invalidate a good
  // snapshot before successfully contacting its official data sources.
  const snapshot = await loadGlobalCountryPanel();
  return NextResponse.json(
    { ok: snapshot.status !== "unavailable", status: snapshot.status, checkedAt: snapshot.checkedAt, partial: snapshot.partial === true, countries: snapshot.countries.length },
    { status: snapshot.status === "unavailable" ? 503 : 200, headers: { "Cache-Control": "no-store" } },
  );
}
