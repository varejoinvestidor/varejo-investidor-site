import { NextResponse } from "next/server";
import { loadPublicEliteHub } from "../../../../src/elite/loadPublicEliteHub";

export const revalidate = 60;

export async function GET() {
  const data = await loadPublicEliteHub();
  if (!data) return NextResponse.json(null, { status: 503 });
  return NextResponse.json({ monthly: data.monthly, completedOperations: data.completedOperations, activeOperations: [], stats: data.stats });
}
