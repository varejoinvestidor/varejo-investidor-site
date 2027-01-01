export const MODULES={articles:"Artigos",distribution:"Distribuição",production:"Audiovisual",formation:"Formação",products:"Produtos / Lastlink",reports:"Relatórios",governance:"Governança"} as const;
export const WORK_STATES={proposal:"Proposta",planned:"Planejado",active:"Em andamento",review:"Revisão",decision:"Decisão",blocked:"Bloqueado",done:"Concluído comprovado",paused:"Pausado",canceled:"Cancelado"} as const;
export const DEST_STATES:Record<string,[string,string]>={draft:["○","Rascunho"],planned:["○","Previsto"],ready:["◇","Pronto"],reserved:["◷","Reservado"],scheduled:["◷","Agendado"],accepted:["◉","Aceito / relatado"],receipt_recorded:["◉","Recibo registrado"],confirmed:["✓","Confirmado"],held:["!","Bloqueado"],failed:["!","Falha"],uncertain:["?","Conciliar"],expired:["!","Vencido"],canceled:["·","Cancelado"],not_planned:["·","Não previsto"],nd:["?","N/D"]};
export type Work={subtasks_total?:number;work_key:string;parent_key:string|null;module:keyof typeof MODULES;title:string;objective:string;owner_id:string;locale:string|null;priority:number;status:keyof typeof WORK_STATES;phase:string;due_at:string|null;progress_done:number|null;progress_total:number|null;criterion:string;evidence:string|null;reason:string|null;next_action:string;origin_ref:string;private:boolean;version:number;updated_at:string;dependencies:{key:string;state:string}[];history:{action:string;actor:string;at:string}[];media:Media[];decision?:{impact:string;risk:string;options:string;recommendation:string;resolution:string|null}};
export type Media={media_key:string;sha256:string;reference:string;version:string;kind:string;format:string;bytes:number|null;duration_ms:number|null;license:string|null;qa:string;expires_at:string|null};
export type Destination={destination_key:string;network:string;account_key:string|null;locale:string;edition_key:string;title:string;format:string;part:number;status:string;reason:string|null;visibility:string;level:string;approval:string;tz:string|null;slot_at:string|null;stamp:string;receipt_id:string|null;permalink:string|null;conflict:boolean;origin:string;sha:string|null;owner_id:string|null;slot_start:string|null;slot_end:string|null;route_tz:string|null;environment?:string;next_action:string|null;route_reason:string|null;due_at:string|null;reserved_by:string|null;reserved_until:string|null;transfer_to:string|null;route_version:number|null;revision_sha:string|null;approved_revision?:boolean;resource_key?:string|null;route_updated_at?:string|null};
export type ExecutiveSummary=Record<"open"|"today"|"overdue"|"stale"|"no_evidence"|"no_deadline"|"done"|"paused",number>;
export type Snapshot={executive?:ExecutiveSummary;coordination?:{planned:number;routed:number;agent_grants:number;agents_with_grants:number}|null;readiness?:{hours:number;slots:number;ready:number}[];admin:boolean;actor:string;write_enabled:boolean;checked_at:string;last_recorded_at?:string|null;view_scope?:OpsTab;pagination?:{work_total:number;destination_total:number};work_updated_at?:string|null;destination_updated_at?:string|null;counts:Record<string,number>;performance?:Record<string,number|null>;distribution:Record<string,number>;work:Work[];destinations:Destination[];owners:{id:string;label:string}[];metrics:{work_key:string;metric_key:string;source:string;period_start:string;period_end:string;value:number;unit:string;evidence:string}[];grants?:{user_id:string;module:keyof typeof MODULES}[];routines?:{routine_key:string;owner_id:string;title:string;tz:string;local_time:string;weekdays:number[];duration_minutes:number;prep_hours:number;environment:string;source_ref:string;enabled:boolean}[];quota:{network:string;account_key:string;tz:string;local_day:string;capacity:number;reserved:number;min_interval_seconds?:number;window_mode?:"calendar_day"|"rolling_24h";window_seconds?:number|null;rolling_policy?:boolean;usage_basis?:"calendar_day"|"rolling_24h"}[];notifications:{notification_key:string;kind:string;audience:string;work_key:string|null;recorded_at:string;permalink:string|null}[]};
export function dateText(value:string|null,tz="America/Sao_Paulo"){if(!value)return "N/D";try{return new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short",timeZone:tz}).format(new Date(value));}catch{return "N/D";}}
export const progress=(w:Pick<Work,"progress_done"|"progress_total">)=>w.progress_done===null||!w.progress_total?"N/D":`${w.progress_done}/${w.progress_total} (${Math.round(100*w.progress_done/w.progress_total)}%)`;
export const currentState=(d:Destination,now=Date.now())=>d.conflict||d.reserved_until&&Date.parse(d.reserved_until)<now&&["ready","reserved","accepted"].includes(d.status)?"uncertain":d.status==="ready"&&d.reserved_by?"reserved":d.status;
export const elapsedWindow=(d:Destination,now:number)=>!!d.slot_end&&Date.parse(d.slot_end)<now&&["draft","planned","ready","reserved"].includes(d.status);
export const needsRecovery=(d:Destination,now=Date.now())=>["held","failed","uncertain","expired"].includes(currentState(d,now))||!!d.route_reason||elapsedWindow(d,now);
export function ratio(n:number|undefined,d:number|undefined){return n===undefined||!d?"N/D":`${(100*n/d).toFixed(1)}%`;}
export function sourceLink(value:string){if(/^\/admin\/(artigos|videos|distribuicao|relatorio-elite|partnership\/lastlink)(?:\/[^?# ]*)?$/.test(value))return value;try{const u=new URL(value);return u.protocol==="https:"&&["chatgpt.com","app.slack.com","www.varejoinvestidor.com","varejoinvestidor.com"].includes(u.hostname)&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function dateInput(v:string){if(!v||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(v))return null;const d=new Date(v);return Number.isFinite(d.getTime())?d.toISOString():null;}

export const PRIORITIES={0:"Urgente",1:"Alta",2:"Normal",3:"Baixa"} as const;
export function calendarDay(value:string|null,tz:string):string|null{
 if(!value)return null;
 try{const parts=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:tz}).formatToParts(new Date(value));const get=(type:string)=>parts.find(p=>p.type===type)?.value;return [get("year"),get("month"),get("day")].join("-");}catch{return null;}
}

// Stable route parameters preserve the selected tab, its page, and the context
// on reload, server filtering, and links. No client-only filtering of a page.
export const WORK_FOCUS={all:"Todos",open:"Abertos",today:"Vencem hoje (BRT)",overdue:"Em atraso",stale:"Sem atualização há 48h",no_evidence:"Sem evidência registrada",done:"Concluídos",paused:"Pausados / cancelados"} as const;
export type WorkFocus=keyof typeof WORK_FOCUS;
export function workFocus(v:unknown):WorkFocus{return typeof v==="string"&&Object.prototype.hasOwnProperty.call(WORK_FOCUS,v)?v as WorkFocus:"all";}
export function exactWorkKey(v:unknown){return typeof v==="string"&&/^[a-z0-9][a-z0-9_.:-]{0,119}$/.test(v)?v:null;}
export function workFocusHref(base:string,query:OpsQuery,focus:WorkFocus,key:string|null=null){
 const next={...query,focus,workKey:key??undefined};
 return tabHref(base,next,"work",1);
}
export const OPS_TABS={work:"Trabalhos",distribution:"Distribuição",recovery:"Recuperação",calendar:"Calendário",production:"Produção",decisions:"Decisões",metrics:"Indicadores",settings:"Acessos"} as const;
export type OpsTab=keyof typeof OPS_TABS;
export type OpsQuery=Record<string,string|string[]|undefined>;
export function allowedTab(value:unknown,admin:boolean,fallback:OpsTab="work"):OpsTab{
 const valid=(v:unknown):v is OpsTab=>typeof v==="string"&&Object.prototype.hasOwnProperty.call(OPS_TABS,v)&&(admin||!["settings","decisions","metrics"].includes(v));
 return valid(value)?value:valid(fallback)?fallback:"work";
}
export function pageNumber(value:unknown){const n=typeof value==="string"||typeof value==="number"?Number(value):1;return Number.isFinite(n)?Math.max(1,Math.min(10000,Math.floor(n))):1;}
export function pageFor(query:OpsQuery,tab:OpsTab){return pageNumber(query["opsPage_"+tab]??(query.opsTab===tab||(!query.opsTab&&tab==="work")?query.opsPage:undefined));}
export function tabHref(base:string,query:OpsQuery,tab:OpsTab,page:number=pageFor(query,tab)){
 const params=new URLSearchParams();
 for(const [key,value] of Object.entries(query)){if(typeof value==="string"&&key!=="opsPage"&&key!=="opsTab")params.set(key,value);}
 params.set("opsTab",tab);params.set("opsPage_"+tab,String(pageNumber(page)));
 return base+"?"+params.toString();
}
export const WORK_TABS:OpsTab[]=["work","production","decisions","calendar"];
export const DEST_TABS:OpsTab[]=["distribution","recovery","calendar"];
export function tabPageInfo(snapshot:Snapshot,tab:OpsTab,page:number){
 const exact=snapshot.view_scope===tab?snapshot.pagination:undefined;
 const workTotal=WORK_TABS.includes(tab)?exact?.work_total??snapshot.counts.total:null;
 const destinationTotal=DEST_TABS.includes(tab)?exact?.destination_total??snapshot.distribution.total:null;
 return {workTotal,destinationTotal,hasNext:(typeof workTotal==="number"&&workTotal>page*50)||(typeof destinationTotal==="number"&&destinationTotal>page*100)};
}
export function latestRecordedAt(s:Pick<Snapshot,"work"|"destinations"|"metrics"|"notifications"|"last_recorded_at">){
 // The legacy server supplies only query time. If no global record timestamp is
 // available, label this maximum strictly as "records shown on the page".
 const candidates=(s.last_recorded_at?[s.last_recorded_at]:[
  ...s.work.map(w=>w.updated_at),...s.destinations.flatMap(d=>[d.route_updated_at,d.stamp]),...s.notifications.map(n=>n.recorded_at)
 ]).filter((v):v is string=>typeof v==="string"&&Number.isFinite(Date.parse(v)));
 const latest=candidates.reduce<string|null>((a,b)=>a===null||Date.parse(b)>Date.parse(a)?b:a,null);
 return {at:latest,global:!!s.last_recorded_at&&!!latest};
}
export function ownerName(owners:Record<string,string>,id:string|null){
 if(!id)return "Sem titular cadastrado";
 return owners[id]??"Identidade cadastrada sem rótulo confirmado";
}
export function displayCount(value:number|null|undefined,hasRecords:boolean){
 return hasRecords&&typeof value==="number"&&Number.isFinite(value)&&value>=0?String(value):"N/D";
}
export function timeSample(performance:Snapshot["performance"],key:string){
 const n=performance?.[key+"_samples"];
 const hasSamples=typeof n==="number"&&Number.isFinite(n)&&n>0;
 function percentile(suffix:string){const v=performance?.[key+suffix];return hasSamples&&typeof v==="number"&&Number.isFinite(v)&&v>=0?String(Math.round(v*10)/10):"N/D";}
 return {n:typeof n==="number"&&Number.isFinite(n)&&n>=0?String(n):"N/D",p50:percentile("_p50"),p90:hasSamples&&Number(n)>=5?percentile("_p90"):"N/D",note:n===0?"Sem amostras registradas":hasSamples&&Number(n)<5?"p90 exige ao menos 5 amostras":!hasSamples?"Amostragem indisponível":null};
}
export const workOpen=(w:Work)=>!["done","canceled","paused"].includes(w.status);
export function daysSinceRecord(w:Work,now:number){const at=Date.parse(w.updated_at);return Number.isFinite(at)&&Number.isFinite(now)&&at<=now?Math.floor((now-at)/86400000):null;}
export function isOverdue(w:Work,now:number){return workOpen(w)&&!!w.due_at&&Date.parse(w.due_at)<now;}
export function isStale(w:Work,now:number){const age=daysSinceRecord(w,now);return workOpen(w)&&age!==null&&age>=2;}
export function workBlockers(w:Work,now:number){
 const result:string[]=[];
 if(w.status==="blocked")result.push(w.reason||"Impedimento sem causa informada");
 if(w.status==="decision")result.push("Decisão pendente");
 if(w.dependencies?.some(d=>d.state!=="done"))result.push("Dependência não concluída");
 if(w.media?.some(m=>m.qa==="blocked"))result.push("Mídia bloqueada");
 if(isOverdue(w,now))result.push("Prazo vencido");
 if(workOpen(w)&&!w.due_at)result.push("Prazo N/D");
 if(isStale(w,now))result.push("Registro sem atualização há 48h ou mais");
 return result;
}
export function priorityWorks(works:Work[],now:number){
 return works.filter(workOpen).slice().sort((a,b)=>a.priority-b.priority||Number(isOverdue(b,now))-Number(isOverdue(a,now))||((a.due_at?Date.parse(a.due_at):Infinity)-(b.due_at?Date.parse(b.due_at):Infinity))||a.work_key.localeCompare(b.work_key));
}
export function destinationBlockers(d:Destination,now:number){
 const state=currentState(d,now);const result:string[]=[];
 if(!["planned","ready","reserved","draft","held","failed","uncertain","expired","accepted","receipt_recorded"].includes(state))return result;
 if(d.route_reason||d.reason&&d.reason!=="none")result.push(d.route_reason??d.reason!);
 if(d.conflict)result.push("Conflito de origem");
 if(state==="uncertain")result.push("Conciliação necessária antes de nova tentativa");
 if(!d.account_key)result.push("Conta N/D");
 if(!d.owner_id)result.push("Titular N/D");
 if(!d.slot_start||!d.slot_end)result.push("Janela formal N/D");
 else if(Date.parse(d.slot_end)<now&&!["accepted","receipt_recorded"].includes(state))result.push("Janela vencida");
 if(d.approval!=="yes")result.push("Aprovação não registrada");
 if(!d.revision_sha)result.push("Revisão SHA N/D");
 else if(d.sha&&d.sha!==d.revision_sha)result.push("SHA de mídia divergente da revisão");
 if(d.transfer_to)result.push("Transferência aguardando aceite");
 return [...new Set(result)];
}
export function readyWindowSummary(destinations:Destination[],now:number,startHours=0,endHours=48){
 const slots=destinations.filter(d=>{const v=Date.parse(d.slot_start??d.slot_at??"");return v>=now+startHours*3600000&&v<now+endHours*3600000&&!["canceled","not_planned","nd","confirmed"].includes(currentState(d,now));});
 const ready=slots.filter(d=>currentState(d,now)==="ready"&&d.approved_revision===true&&destinationBlockers(d,now).length===0);
 return {slots:slots.length,ready:ready.length,notVerified:slots.length-ready.length};
}
