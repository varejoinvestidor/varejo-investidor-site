import {MODULES} from "../operations/model";
import {parseEditorialScopes} from "./policy";

export type EditorialScope={network:string;account_key:string;locale:string;operation:string};
export type EditorialIdentity={user_id:string;label:string;enabled:boolean;scopes:EditorialScope[]};
export type EditorialAudit={action:string;actor_id:string;target_key:string;recorded_at:string};
export type EditorialDirectory={enabled:boolean;agents:EditorialIdentity[];audit:EditorialAudit[]};
export type EditorialModuleGrant={user_id:string;module:keyof typeof MODULES};
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const bounded=(v:unknown,n:number):v is string=>typeof v==="string"&&v.length>0&&v.length<=n;
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

// Keep only the existing direction-only directory projection. In particular, never
// pass auth records, approved email addresses, passwords or metadata to this UI.
export function parseAccessDirectory(raw:unknown):EditorialDirectory|null{
 if(!object(raw)||typeof raw.enabled!=="boolean"||!Array.isArray(raw.agents)||!Array.isArray(raw.audit))return null;
 const agents:EditorialIdentity[]=[],audit:EditorialAudit[]=[],seen=new Set<string>();
 for(const a of raw.agents){
  if(!object(a)||!uuid(a.user_id)||seen.has(a.user_id)||!bounded(a.label,80)||typeof a.enabled!=="boolean"||!Array.isArray(a.scopes)||a.scopes.length>100)return null;
  const scopes:EditorialScope[]=[];
  for(const s of a.scopes){
   if(!object(s)||!bounded(s.network,30)||!bounded(s.account_key,120)||!bounded(s.locale,12)||!bounded(s.operation,30))return null;
   scopes.push({network:s.network,account_key:s.account_key,locale:s.locale,operation:s.operation});
  }
  seen.add(a.user_id);agents.push({user_id:a.user_id,label:a.label,enabled:a.enabled,scopes});
 }
 for(const row of raw.audit){
  if(!object(row)||!bounded(row.action,120)||!uuid(row.actor_id)||!bounded(row.target_key,600)||!bounded(row.recorded_at,80))return null;
  audit.push({action:row.action,actor_id:row.actor_id,target_key:row.target_key,recorded_at:row.recorded_at});
 }
 return {enabled:raw.enabled,agents,audit};
}

export function parseAccessModules(raw:unknown):EditorialModuleGrant[]|null{
 if(!Array.isArray(raw))return null;
 const rows:EditorialModuleGrant[]=[],seen=new Set<string>();
 for(const row of raw){
  if(!object(row)||!uuid(row.user_id)||typeof row.module!=="string"||!Object.prototype.hasOwnProperty.call(MODULES,row.module))return null;
  const key=JSON.stringify([row.user_id,row.module]);if(seen.has(key))return null;
  seen.add(key);rows.push({user_id:row.user_id,module:row.module as keyof typeof MODULES});
 }
 return rows;
}

export function accessOverview(directory:EditorialDirectory,modules:EditorialModuleGrant[]|null,applicationEnabled:boolean){
 const overlaps=new Map<string,{scope:EditorialScope;owners:EditorialIdentity[]}>();
 const identities=directory.agents.map(agent=>{
  const grants=modules?.filter(g=>g.user_id===agent.user_id).map(g=>g.module)??null;
  let scopesValid=true;
  try{parseEditorialScopes(JSON.stringify(agent.scopes));}catch{scopesValid=false;}
  const configured=agent.enabled&&scopesValid&&agent.scopes.length>0;
  // This is intentionally configuration, not proof of confirmed email, authenticated
  // session, healthy route, publishing rights or ownership of any destination.
  if(configured)for(const scope of agent.scopes){
   if(scope.operation!=="receipt")continue;
   const key=JSON.stringify([scope.network,scope.account_key,scope.locale,scope.operation]);
   const prior=overlaps.get(key);
   if(prior)prior.owners.push(agent);
   else overlaps.set(key,{scope,owners:[agent]});
  }
  const moduleWithoutScope=grants?.filter(g=>g==="articles"?!agent.scopes.some(s=>s.operation==="article_draft"):g==="distribution"?!agent.scopes.some(s=>s.operation==="receipt"):false)??[];
  return {agent,grants,scopesValid,configured,moduleWithoutScope};
 });
 const shared=[...overlaps.values()].filter(x=>x.owners.length>1).sort((a,b)=>JSON.stringify(a.scope).localeCompare(JSON.stringify(b.scope)));
 const unlinked=modules===null?null:modules.filter(g=>!directory.agents.some(a=>a.user_id===g.user_id)).length;
 return {applicationEnabled,databaseEnabled:directory.enabled,accessConfigured:applicationEnabled&&directory.enabled,
  identities,approved:identities.filter(x=>x.agent.enabled).length,validConfigured:identities.filter(x=>x.configured).length,
  moduleCount:modules?.length??null,shared,unlinked};
}
