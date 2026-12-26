import {getPrivateMaterial} from "../../../../../../src/partners/onboarding/privateMaterials";
import {getPublisherSession} from "../../../../../../src/publisher/supabase/server";
export const dynamic="force-dynamic";
export const runtime="nodejs";
export async function GET(){
 const headers={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff"};
 const{user,profile}=await getPublisherSession();if(!user||profile?.role!=="admin"||profile.id!==user.id)return new Response("Não disponível.",{status:404,headers});
 try{const data=await getPrivateMaterial("internal/v1/anexo-comercial-review.pdf");if(!data)return new Response("Não disponível.",{status:404,headers});return new Response(data,{headers:{...headers,"Content-Type":"application/pdf","Content-Disposition":"attachment; filename=VI-Partners-Anexo-Comercial-REVISAO.pdf"}})}catch{return new Response("Não disponível.",{status:404,headers});}
}
