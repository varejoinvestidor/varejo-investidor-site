/** Compatibility only: deprecated browser bundles cannot write analytics. */
export async function POST() {
  return new Response(null, { status: 410, headers: { "Cache-Control": "no-store" } });
}
