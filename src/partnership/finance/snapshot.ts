/**
 * Per-process, bounded, private-by-caller cache. Stores only projected reports,
 * never raw provider responses. The caller must authenticate before every read.
 * A cold/serverless process has no snapshot; no persistence is implied.
 */
export type SnapshotResult<T>={data:T|null;observedAt:string|null;error:string|null;state:"idle"|"current"|"snapshot"|"unavailable"};
type Saved<T>={data:T;timestamp:number};
type Entry<T>={old?:Saved<T>;attempt?:number;error?:string};
export const REPORT_DEADLINE_MS=25_000;
export const REPORT_SNAPSHOT_TTL_MS=10*60_000;
const MIN_REFRESH_MS=60_000;
export const REPORT_TIMEOUT_MESSAGE="Consulta excedeu o prazo operacional. Reduza o período ou consulte novamente.";

export async function withinReportDeadline<T>(work:(signal:AbortSignal)=>Promise<T>,ms=REPORT_DEADLINE_MS):Promise<T>{
  const control=new AbortController();
  let timer:ReturnType<typeof setTimeout>|undefined;
  try {
    return await Promise.race([
      Promise.resolve().then(()=>work(control.signal)),
      new Promise<never>((_,reject)=>{timer=setTimeout(()=>{
        // Reject first, so a transport's generic abort error does not hide the deadline.
        reject(new Error(REPORT_TIMEOUT_MESSAGE)); control.abort();
      },ms);}),
    ]);
  } finally { if(timer!==undefined)clearTimeout(timer); control.abort(); }
}

export function createReportSnapshotStore<T>(options:{ttlMs?:number;minRefreshMs?:number;maxEntries?:number;deadlineMs?:number;now?:()=>number}={}){
  const now=options.now??Date.now,ttl=options.ttlMs??REPORT_SNAPSHOT_TTL_MS,
    throttle=options.minRefreshMs??MIN_REFRESH_MS,max=options.maxEntries??16;
  const entries=new Map<string,Entry<T>>(),pending=new Map<string,Promise<SnapshotResult<T>>>();
  function result(entry:Entry<T>|undefined,state:SnapshotResult<T>["state"]):SnapshotResult<T>{
    const old=entry?.old && now()-entry.old.timestamp<ttl ? entry.old:undefined;
    return {data:old?.data??null,observedAt:old?new Date(old.timestamp).toISOString():null,
      error:entry?.error??null,state:old?state:entry?.error?"unavailable":"idle"};
  }
  async function read(key:string,refresh:boolean,work:(signal:AbortSignal)=>Promise<T>,errorText:(e:unknown)=>string):Promise<SnapshotResult<T>>{
    for(const [k,v] of entries){
      if(pending.has(k))continue;
      if(v.old&&now()-v.old.timestamp>=ttl)v.old=undefined;
      if(!v.old&&now()-(v.attempt??0)>=ttl)entries.delete(k);
    }
    const previous=entries.get(key);
    if(!refresh)return result(previous,"snapshot");
    const active=pending.get(key);if(active)return active;
    if(previous?.attempt!==undefined&&now()-previous.attempt<throttle)return result(previous,"snapshot");
    // Bound distinct refresh work as well as cached data, to prevent unbounded concurrent external requests.
    if(pending.size>=max){const saved=result(previous,"snapshot");return {...saved,state:saved.data!==null?"snapshot":"unavailable",error:"Há consultas em andamento. Tente novamente."};}
    if(entries.size>=max&&!entries.has(key)){const first=entries.keys().next().value;if(first!==undefined)entries.delete(first);}
    const entry:Entry<T>={old:previous?.old,attempt:now()};
    entries.set(key,entry);
    const task=(async()=>{
      try{
        const data=await withinReportDeadline(work,options.deadlineMs);
        entry.old={data,timestamp:now()};entry.error=undefined;
        return result(entry,"current");
      }catch(e){
        entry.error=e instanceof Error&&e.message===REPORT_TIMEOUT_MESSAGE?REPORT_TIMEOUT_MESSAGE:errorText(e);
        return result(entry,"snapshot");
      }finally{pending.delete(key);}
    })();
    pending.set(key,task);
    return task;
  }
  return {read};
}
export function snapshotStatus<T>(snapshot:SnapshotResult<T>,success:string):string{
  if(!snapshot.observedAt)return snapshot.error??"Consulta ainda não executada.";
  const stamp=new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"medium",timeZone:"America/Sao_Paulo"}).format(new Date(snapshot.observedAt));
  return `${success} · ${snapshot.state==="current"?"Consulta":"Retrato temporário"}: ${stamp} BRT.${snapshot.error?" Última atualização falhou: "+snapshot.error:""}`;
}
