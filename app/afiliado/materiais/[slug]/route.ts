import {getPrivateMaterial} from "../../../../src/partners/onboarding/privateMaterials";
import { loadAffiliateWorkspace } from "../../../../src/partners/onboarding/server";
export const dynamic="force-dynamic";
export const runtime="nodejs";
const MATERIALS = {
  "implantacao": {filename:"implantacao.pdf", type:"application/pdf"},
  "jornada": {filename:"jornada.pdf", type:"application/pdf"},
  "n8n-homologacao": {filename:"n8n-homologacao.zip",type:"application/zip"},
} as const;
export async function GET(_request:Request,{params}:{params:{slug:string}}){
  const headers={"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"};
  // Allowlist of object keys in private bucket. Recheck suspension and release on every request.
  const session=await loadAffiliateWorkspace();
  if(!session || !session.kit_released || !Object.prototype.hasOwnProperty.call(MATERIALS,params.slug)) return new Response("Não disponível.",{status:404,headers});
  const asset=MATERIALS[params.slug as keyof typeof MATERIALS];
  try {
    const data=await getPrivateMaterial("release/v1/"+asset.filename);
    if(!data)return new Response("Material indisponível.",{status:404,headers});
    return new Response(data, {headers:{...headers,"Content-Type":asset.type,"Content-Disposition":'attachment; filename="'+asset.filename+'"'}});
  } catch {return new Response("Material indisponível.",{status:404,headers});}
}
