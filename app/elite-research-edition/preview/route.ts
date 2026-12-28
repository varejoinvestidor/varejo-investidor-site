import { editionLocale,renderEdition,sampleEdition } from "../../../src/elite/research/edition.mjs";
export const dynamic="force-dynamic";
export async function GET(req:Request){
 if(process.env.VERCEL_ENV!=="preview"&&process.env.NODE_ENV!=="development")return new Response("Not found",{status:404});
 const query=new URL(req.url).searchParams;
 const lang=editionLocale(query.get("lang"));
 return new Response(renderEdition(sampleEdition(),lang,{sample:true,market:query.get("market")}),{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow","Content-Security-Policy":"default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"}});
}
