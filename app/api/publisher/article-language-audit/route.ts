import { NextResponse } from "next/server";
import { SUPPORTED_LOCALES } from "../../../../src/i18n/locales";
import { PUBLISHER_LOCALE_LABELS } from "../../../../src/publisher/locales";
import { buildArticleLanguageAudit, type AuditRow } from "../../../../src/publisher/admin/articleLanguageAudit";
import { createPublisherServerClient } from "../../../../src/publisher/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;
const MAX_ROWS = 10_000;
const MAX_PT_GROUPS = 1200;
const BATCH = 400;
const columns = "id,translation_group_id,language,status,title,slug,published_at,updated_at";

const headers = {
  "Cache-Control":"private, no-store, max-age=0",
  "X-Robots-Tag":"noindex, nofollow, noarchive",
  "X-Content-Type-Options":"nosniff",
};
function fail(status:number,code:string,message:string) {
  return NextResponse.json({ok:false,code,message},{status,headers});
}

export async function GET() {
  try {
    const supabase = createPublisherServerClient();
    if (!supabase) return fail(503,"SOURCE_NOT_CONFIGURED","A fonte de artigos do Admin não está configurada.");
    // Intentionally do not use getPublisherSession(): its owner-profile repair can write.
    const {data:{user},error:authError} = await supabase.auth.getUser();
    if (!user) {
      if (authError?.status && authError.status >= 500) return fail(503,"AUTH_UNAVAILABLE","Não foi possível verificar a sessão.");
      return fail(401,"UNAUTHENTICATED","Entre no Admin para consultar este relatório.");
    }
    const profile = await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
    if (profile.error) return fail(503,"AUTH_UNAVAILABLE","Não foi possível verificar o acesso ao Admin.");
    if (profile.data?.role !== "admin") return fail(403,"FORBIDDEN","Somente administradores podem consultar este relatório.");

    const at = Date.now();
    const signal = AbortSignal.timeout(20_000);
    const probe = () => Promise.all([
      supabase.from("articles").select("id",{count:"exact",head:true}).abortSignal(signal),
      supabase.from("articles").select("id,updated_at").order("updated_at",{ascending:false}).order("id",{ascending:false}).limit(1).abortSignal(signal),
    ]);
    const [before, initialStamp] = await probe();
    if (before.error || before.count == null || initialStamp.error)
      return fail(503,"SOURCE_READ_FAILED","Não foi possível confirmar o total de artigos. Nenhum dado parcial foi retornado.");
    if (before.count > MAX_ROWS)
      return fail(422,"AUDIT_LIMIT","A base excede 10.000 registros. O relatório foi interrompido sem retornar contagens incompletas.");

    const rows: AuditRow[] = [];
    const seen = new Set<string>();
    for (let start = 0; start < before.count; start += BATCH) {
      const expected = Math.min(BATCH, before.count-start);
      const batch = await supabase.from("articles").select(columns)
        .order("id",{ascending:true}).range(start,start+expected-1).abortSignal(signal);
      if (batch.error || !batch.data) return fail(503,"SOURCE_READ_FAILED","A consulta foi interrompida. Nenhum dado parcial foi retornado.");
      if (batch.data.length !== expected || batch.data.some(row => typeof row.id !== "string" || seen.has(row.id)))
        return fail(409,"INCONSISTENT_READ","O catálogo mudou ou a consulta foi truncada. Recarregue para gerar um relatório completo.");
      for (const row of batch.data) { seen.add(row.id); rows.push(row as AuditRow); }
    }
    const [after, finalStamp] = await probe();
    if (after.error || after.count == null || finalStamp.error)
      return fail(503,"SOURCE_READ_FAILED","Não foi possível confirmar a leitura até o fim. Nenhum dado parcial foi retornado.");
    const stamp = (row: {id:string;updated_at:string} | undefined) => row ? row.id + ":" + row.updated_at : "";
    if (after.count !== before.count || seen.size !== before.count || stamp(initialStamp.data?.[0]) !== stamp(finalStamp.data?.[0]))
      return fail(409,"INCONSISTENT_READ","O catálogo mudou durante a consulta. Recarregue para gerar um relatório completo.");
    if (new Set(rows.filter(r=>r.language==="pt" && r.translation_group_id).map(r=>r.translation_group_id)).size > MAX_PT_GROUPS)
      return fail(422,"AUDIT_LIMIT","O relatório excede 1.200 grupos de origem PT. Nenhuma contagem parcial foi retornada.");
    return NextResponse.json({
      ok:true,
      checkedAt:new Date(at).toISOString(),
      method:{
        source:"public.articles via session auth and RLS",
        read:"Comparação de contagem e última atualização antes/depois, não um snapshot transacional.",
        states:"published exige published_at não futura; not-live tem status published sem data pública válida; missing significa sem variante no idioma.",
        originalWithoutPt:"Sem vínculo a um grupo com origem PT não implica erro nem tradução ausente.",
        titleMatchesPt:"Aviso de título equivalente ao título PT do próprio grupo. Não classifica o idioma do corpo.",
        mediaIncluded:false,
      },
      locales:SUPPORTED_LOCALES.map(language=>({
        language,label:PUBLISHER_LOCALE_LABELS[language],urlSegment:language==="tl"?"fil":language,
      })),
      ...buildArticleLanguageAudit(rows,SUPPORTED_LOCALES,at),
    },{headers});
  } catch {
    return fail(503,"SOURCE_READ_FAILED","Não foi possível concluir a auditoria. Nenhum dado parcial foi retornado.");
  }
}
