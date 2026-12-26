export const ACCESS_LOCALES = ['pt','en','es','fr','de','it','ar','fa','hi','ur','bn','tr','ru','id','vi','th','tl','zh','ja','ko','pl','he','uk','ms'] as const;
export const ACCESS_PROVIDERS = ['lastlink','stripe'] as const;
export const ACCESS_STATES = ['conferir','ativo_confirmado','retirada_a_confirmar','retirada_confirmada'] as const;
export type AccessLocale = typeof ACCESS_LOCALES[number];
export type AccessProvider = typeof ACCESS_PROVIDERS[number];
export type AccessState = typeof ACCESS_STATES[number];
export type AccessFields = { phone_last4: string; locale: AccessLocale; provider: AccessProvider; expires_on: string|null; review_state: AccessState };
export type AccessRow = AccessFields & { id: string; checked_at: string|null; updated_at: string };
export const STATE_LABELS: Record<AccessState,string>={conferir:'Conferir',ativo_confirmado:'Acesso confirmado',retirada_a_confirmar:'Retirada a confirmar',retirada_confirmada:'Retirada confirmada'};
export const PROVIDER_LABELS: Record<AccessProvider,string>={lastlink:'Lastlink',stripe:'Stripe'};
const includes=(a:readonly string[],v:unknown):v is string=>typeof v==='string'&&a.includes(v);
export function validDate(v:unknown):v is string {return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;}
export function parseAccessFields(raw:Record<string,unknown>):AccessFields|null {
 // Reject entire phone numbers; never accept, store, log or reconstruct them.
 const {phone_last4,locale,provider,expires_on,review_state}=raw;
 if(typeof phone_last4!=='string'||!/^\d{4}$/.test(phone_last4)||!includes(ACCESS_LOCALES,locale)||!includes(ACCESS_PROVIDERS,provider)||!includes(ACCESS_STATES,review_state))return null;
 if(expires_on!==null&&expires_on!==''&&!validDate(expires_on))return null;
 if(review_state!=='conferir'&&!validDate(expires_on))return null;
 return {phone_last4,locale:locale as AccessLocale,provider:provider as AccessProvider,expires_on:validDate(expires_on)?expires_on:null,review_state:review_state as AccessState};
}
export function brtDate(now=new Date()){ const p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);return ['year','month','day'].map(k=>p.find(x=>x.type===k)?.value).join('-'); }
export function dueBucket(row:AccessFields,asOf:string){
 if(row.review_state==='retirada_confirmada')return 'retirada';
 if(!row.expires_on||!validDate(asOf))return 'sem_data';
 const days=(Date.parse(row.expires_on)-Date.parse(asOf))/86400000;
 return days<0?'vencidas':days===0?'hoje':days<=7?'proximos_7':'futuras';
}
export function reviewHint(row:AccessFields,asOf:string){
 const bucket=dueBucket(row,asOf);
 if(bucket==='retirada')return 'Retirada confirmada pelo administrador.';
 if(bucket==='sem_data')return 'Confirmar vencimento no provedor; não remover.';
 if(bucket==='vencidas'||bucket==='hoje'||row.review_state==='retirada_a_confirmar')return row.provider==='lastlink'?'Conferir pagamento, validade e retirada automática no WhatsApp.':'Conferir renovação, validade e identidade no Stripe. Se vencimento efetivo, retirar manualmente no WhatsApp.';
 return 'Acompanhar renovação; vencimento previsto não é autorização de retirada.';
}
export function suffixCollision(rows:AccessRow[],row:AccessFields){return rows.filter(r=>r.phone_last4===row.phone_last4&&r.locale===row.locale&&r.provider===row.provider).length>1;}
export function validUuid(value:unknown):value is string{return typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);}

export const localeNames:Record<string,string>={pt:'Português',en:'Inglês',es:'Espanhol',fr:'Francês',de:'Alemão',it:'Italiano',ar:'Árabe',fa:'Persa',hi:'Hindi',ur:'Urdu',bn:'Bengali',tr:'Turco',ru:'Russo',id:'Indonésio',vi:'Vietnamita',th:'Tailandês',tl:'Filipino',zh:'Chinês',ja:'Japonês',ko:'Coreano',pl:'Polonês',he:'Hebraico',uk:'Ucraniano',ms:'Malaio'};
