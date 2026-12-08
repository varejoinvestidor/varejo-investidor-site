import { NextResponse } from "next/server";
import { loadPublicEliteHub } from "../../../../src/elite/loadPublicEliteHub";
import { eliteHistoryPayload } from "../../../../src/elite/publicEliteSnapshot";

export const revalidate = 60;

export async function GET() {
  const data = await loadPublicEliteHub();
  return NextResponse.json(eliteHistoryPayload(data), { status: data.source.state === "unavailable" ? 503 : 200 });
}
