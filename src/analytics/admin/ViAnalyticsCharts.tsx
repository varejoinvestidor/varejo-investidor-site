"use client";

import type { AnalyticsTimeseriesRow } from "../types";

function formatBucketLabel(bucket: string, grain: "day" | "week" | "month") {
  const date = new Date(`${bucket}T12:00:00.000Z`);
  if (grain === "month") {
    return date.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });
  }
  if (grain === "week") {
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  }
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

export function AnalyticsAccessChart({
  data,
  grain,
  metric = "page_views",
  from, to,
}: {
  data: AnalyticsTimeseriesRow[];
  grain: "day" | "week" | "month";
  metric?: "page_views" | "clicks" | "unique_sessions";
  from?: string; to?: string;
}) {
  if (!data.length) {
    return (
      <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line/20 px-4 text-center text-sm text-paper/45">
        <p>Sem eventos de page view neste período.</p>
        <p className="text-xs text-paper/40">
          Não há visualizações registradas neste período. A coleta depende de aceite; ausência de registros não significa ausência de tráfego.
        </p>
      </div>
    );
  }

  const max = Math.max(...data.map((row) => row[metric]), 1);
  // Missing buckets are unknown rather than observed zero.
  let series: Array<{bucket:string; value:number|null}> = data.map(row=>({bucket:row.bucket,value:row[metric]}));
  if(grain==="day" && from && to) {
    const first=Date.parse(from), last=Date.parse(to), known=new Map(series.map(row=>[row.bucket,row.value]));
    if(Number.isFinite(first)&&Number.isFinite(last)&&last>first&&last-first<=31*86400000){
      series=Array.from({length:Math.ceil((last-first)/86400000)},(_,i)=>{
        const bucket=new Date(first+i*86400000).toISOString().slice(0,10);
        return {bucket,value:known.get(bucket)??null};
      });
      for(const [bucket,value] of known) if(!series.some(row=>row.bucket===bucket)) series.push({bucket,value});
      series.sort((a,b)=>a.bucket.localeCompare(b.bucket));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex min-h-[240px] items-end gap-1.5 overflow-x-auto pb-2 pt-2">
        {series.map((row) => {
          const value = row.value;
          const h = value===null?8:Math.max(2, (value / max) * 190);
          return (
            <div
              key={row.bucket}
              className="flex min-w-[28px] flex-1 flex-col items-center justify-end gap-2"
              title={`${formatBucketLabel(row.bucket, grain)}: ${value===null?"N/D":value.toLocaleString("pt-BR")}`}
            >
              <span className="font-mono text-[10px] tabular-nums text-paper/55">
                {value===null?"N/D":value.toLocaleString("pt-BR")}
              </span>
              <div
                className={value===null?"w-full max-w-[48px] rounded-t border border-dashed border-line/40 bg-transparent":"w-full max-w-[48px] rounded-t border border-gold/25 bg-gradient-to-t from-[#0a3d28] via-rise/85 to-gold/90"}
                style={{ height: `${h}px` }}
              />
              <span className="text-[9px] font-bold uppercase tracking-wider text-paper/40">
                {formatBucketLabel(row.bucket, grain)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AnalyticsShareBar({
  label,
  value,
  max,
  hint,
}: {
  label: string;
  value: number;
  max: number;
  hint?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className="grid min-w-0 gap-2">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 text-sm">
        <div className="min-w-0">
          <span title={label} className="line-clamp-3 font-medium text-paper/85 [overflow-wrap:anywhere]">{label}</span>
          {hint ? <p title={hint} className="line-clamp-2 text-[11px] text-paper/40 [overflow-wrap:anywhere]">{hint}</p> : null}
        </div>
        <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-gold">{value.toLocaleString("pt-BR")}</span>
      </div>
      <div className="h-1.5 min-w-0 w-full overflow-hidden rounded-full border border-line/15 bg-line/10">
        <div className="h-full rounded-full bg-gradient-to-r from-gold to-rise/90" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
