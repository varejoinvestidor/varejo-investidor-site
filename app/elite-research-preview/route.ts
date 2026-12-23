// Isolated, non-indexable design preview. Existing public routes remain unchanged.
export const dynamic = "force-dynamic";

const html = `<!doctype html>
<html lang="pt-BR" dir="ltr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="color-scheme" content="light dark"><title>Varejo Investidor | Elite Research</title><link rel="stylesheet" href="/elite-research-assets/research.css"><script type="module" src="/elite-research-assets/research.mjs"></script></head>
<body><header><div class="brand"><span class="mark">VI</span><div><strong>Varejo Investidor</strong><small>Elite Research</small></div></div><div id="actions"></div></header><main id="app" aria-live="polite"></main><noscript>JavaScript is required.</noscript></body>
</html>`;

export async function GET() {
  return new Response(html, {headers: {"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"}});
}
