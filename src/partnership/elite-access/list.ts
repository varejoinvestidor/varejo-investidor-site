import type { SupabaseClient } from '@supabase/supabase-js';
import { ACCESS_LOCALES, ACCESS_PROVIDERS, validDate, type AccessRow, type AccessLocale, type AccessProvider } from './model';

export const ACCESS_BUCKETS = ['vencidas','hoje','proximos_7','sem_data','futuras','retirada'] as const;
export type AccessBucket = typeof ACCESS_BUCKETS[number];
export const ACCESS_PAGE_SIZE = 25;
export type AccessListFilters = { locale?: AccessLocale; provider?: AccessProvider; bucket?: AccessBucket; page: number };
export type AccessSearch = { locale?: unknown; provider?: unknown; bucket?: unknown; page?: unknown };
const parseEnum = <T extends readonly string[]>(values: T, value: unknown): T[number]|undefined =>
  typeof value === 'string' && values.includes(value) ? value as T[number] : undefined;

export function accessListFilters(raw: AccessSearch = {}): AccessListFilters {
  const page = typeof raw.page === 'string' && /^\d+$/.test(raw.page) ? Number(raw.page) : 1;
  return {
    locale: parseEnum(ACCESS_LOCALES,raw.locale),
    provider: parseEnum(ACCESS_PROVIDERS,raw.provider),
    bucket: parseEnum(ACCESS_BUCKETS,raw.bucket),
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}
export function accessListHref(filters: AccessListFilters, result?: string): string {
  const params = new URLSearchParams();
  if(filters.locale)params.set('locale',filters.locale);
  if(filters.provider)params.set('provider',filters.provider);
  if(filters.bucket)params.set('bucket',filters.bucket);
  if(filters.page>1)params.set('page',String(filters.page));
  if(result)params.set('result',result);
  const query=params.toString();
  return '/admin/partnership/elite-access'+(query?'?'+query:'');
}
export function pageBounds(requested: number, total: number) {
  const pages = Math.max(1,Math.ceil(total/ACCESS_PAGE_SIZE));
  const page = Math.min(Math.max(1,requested),pages);
  const from=(page-1)*ACCESS_PAGE_SIZE;
  return {page,pages,from,to:from+ACCESS_PAGE_SIZE-1};
}
export function addDateDays(date: string, days: number): string {
  if (!validDate(date)) throw new Error('Invalid date');
  return new Date(Date.parse(date)+days*86400000).toISOString().slice(0,10);
}

type CollisionKeyFields = Pick<AccessRow,'phone_last4'|'locale'|'provider'>;
export const collisionKey = (r: CollisionKeyFields) => [r.phone_last4,r.locale,r.provider].join(':');
export function countCollisionKeys(rows: readonly CollisionKeyFields[]): Map<string,number> {
  const counts=new Map<string,number>();
  for(const row of rows){const key=collisionKey(row);counts.set(key,(counts.get(key)??0)+1);}
  return counts;
}
export type CollisionStatus = 'repeated'|'unique'|'unknown';
export function assessCollisions(page: readonly CollisionKeyFields[], matched: readonly CollisionKeyFields[], count: number|null, error: boolean) {
  const map=countCollisionKeys(matched);
  // Partial responses may establish a repeated suffix, but never establish uniqueness.
  const complete=!error&&count!==null&&count===matched.length;
  return new Map(page.map(row=>{const key=collisionKey(row);return [key,(map.get(key)??0)>1?'repeated':complete&&map.get(key)===1?'unique':'unknown'] as const;}));
}
export function collisionFilter(rows: readonly CollisionKeyFields[]) {
  // Inputs are digits and enum values only; never interpolate arbitrary search parameters.
  const tuples=[...new Map(rows.map(r=>[collisionKey(r),r])).values()];
  if(tuples.some(r=>!/^\d{4}$/.test(r.phone_last4)||!ACCESS_LOCALES.includes(r.locale)||!ACCESS_PROVIDERS.includes(r.provider)))throw new Error('Invalid collision key');
  return tuples.map(r=>`and(phone_last4.eq.${r.phone_last4},locale.eq.${r.locale},provider.eq.${r.provider})`).join(',');
}

// Inclusive/exclusive date bounds match dueBucket exactly. No global array is
// fetched: totals are exact count-only queries under the same admin RLS.
function applyBucket<T extends {eq: Function;neq: Function;is: Function;lt: Function;gt: Function;lte: Function}>(query: T, bucket: AccessBucket|undefined, today: string): T {
  if(!bucket)return query;
  if(bucket==='retirada')return query.eq('review_state','retirada_confirmada') as T;
  const q=query.neq('review_state','retirada_confirmada') as T;
  if(bucket==='sem_data')return q.is('expires_on',null) as T;
  if(bucket==='vencidas')return q.lt('expires_on',today) as T;
  if(bucket==='hoje')return q.eq('expires_on',today) as T;
  const end=addDateDays(today,7);
  return bucket==='proximos_7'?(q.gt('expires_on',today) as T).lte('expires_on',end) as T:q.gt('expires_on',end) as T;
}
function applyFilters<T extends Parameters<typeof applyBucket>[0]>(query:T, filters:AccessListFilters, today:string):T {
  let q=applyBucket(query,filters.bucket,today);
  if(filters.locale)q=q.eq('locale',filters.locale) as T;
  if(filters.provider)q=q.eq('provider',filters.provider) as T;
  return q;
}

export async function loadAccessList(client:SupabaseClient,filters:AccessListFilters,today:string) {
  const readCount=()=>client.from('elite_access_registry').select('id',{count:'exact',head:true});
  const exact=(r:{error:unknown;count:number|null})=>r.error||r.count===null?null:r.count;
  const [allRes,...bucketRes]=await Promise.all([
    readCount(),
    ...ACCESS_BUCKETS.map(bucket=>applyBucket(readCount(),bucket,today)),
  ]);
  const total=exact(allRes);
  let globalCounts=Object.fromEntries(ACCESS_BUCKETS.map((bucket,index)=>[bucket,exact(bucketRes[index])])) as Record<AccessBucket,number|null>;
  const complete=total!==null&&Object.values(globalCounts).every(n=>n!==null);
  // Counts are separate statements, so a concurrent edit may invalidate a
  // coherent total. Explicitly show N/D rather than a misleading zero.
  if(!complete||Object.values(globalCounts).reduce<number>((sum,n)=>sum+(n??0),0)!==total)
    globalCounts=Object.fromEntries(ACCESS_BUCKETS.map(bucket=>[bucket,null])) as Record<AccessBucket,number|null>;
  const hasFilters=Boolean(filters.locale||filters.provider||filters.bucket);
  const filteredTotal=hasFilters?exact(await applyFilters(readCount(),filters,today)):total;
  if(total===null||filteredTotal===null||Object.values(globalCounts).some(n=>n===null))
    return {rows:[] as AccessRow[],total,filteredTotal,globalCounts,collisions:new Map<string,CollisionStatus>(),...pageBounds(1,0),error:true};
  const bounds=pageBounds(filters.page,filteredTotal);
  const {data,error}=await applyFilters(client.from('elite_access_registry')
    .select('id,phone_last4,locale,provider,expires_on,review_state,checked_at,updated_at'),filters,today)
    .order('expires_on',{ascending:true,nullsFirst:false}).order('id',{ascending:true}).range(bounds.from,bounds.to);
  if(error||!Array.isArray(data)||data.length!==Math.min(ACCESS_PAGE_SIZE,Math.max(0,filteredTotal-bounds.from)))
    return {rows:[] as AccessRow[],total,filteredTotal,globalCounts,collisions:new Map<string,CollisionStatus>(),...bounds,error:true};
  const rows=data as AccessRow[];
  let collisions=new Map<string,CollisionStatus>();
  if(rows.length){
    // Bounded tuple lookup over the entire registry (not merely filtered
    // rows). Cap payload at 500 records and explicitly mark N/D if truncated.
    try{
      const matched=await client.from('elite_access_registry').select('phone_last4,locale,provider',{count:'exact'}).or(collisionFilter(rows)).range(0,499);
      collisions=assessCollisions(rows,Array.isArray(matched.data)?matched.data as CollisionKeyFields[]:[],matched.count,Boolean(matched.error)||!Array.isArray(matched.data));
    }catch{
      collisions=assessCollisions(rows,[],null,true);
    }
  }
  return {rows,total,filteredTotal,globalCounts,collisions,...bounds,error:false};
}
