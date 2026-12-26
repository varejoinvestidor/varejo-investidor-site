type Row=Record<string,unknown>;
/** Count a small complete projection only; truncated/failed pages require exact fallback queries. */
export function summarizeVerifiedCounts(rows:Row[]|null,count:number|null,filters:ReadonlyArray<Record<string,string>>):number[]|null{
  if(!rows||count===null||count!==rows.length)return null;
  return filters.map(filter=>rows.filter(row=>Object.entries(filter).every(([key,value])=>String(row[key])===value)).length);
}
