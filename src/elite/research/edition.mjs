import {COPY,PUBLICATION_COPY} from "../../../public/elite-research-assets/copy.mjs";
import {EDITION_COPY} from "./editionCopy.mjs";
import {MARKETS,UNITS,validDate,periodBounds} from "./periods.mjs";
export const EDITION_LOCALES=Object.keys(COPY.r);
const rtl=new Set(["ar","fa","ur","he"]);
const localeMap={pt:"pt-BR",tl:"fil",zh:"zh-Hans"};
const marketIndex={forex:3,commodity:4,index:5,crypto:6,etf:7,equity:8,other:9};
export const uuid=s=>typeof s==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export const editionLocale=s=>typeof s==="string"&&EDITION_LOCALES.includes(s)?s:"pt";
const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const count=n=>Number.isSafeInteger(n)&&n>=0;
const dec=s=>typeof s==="string"&&/^-?\d{1,22}(\.\d{1,8})?$/.test(s);
const label=s=>s===null||typeof s==="string"&&s.length<=80;
export function validEdition(e){
 const p=e?.payload;
 if(!uuid(e?.id)||!["day","week","month"].includes(e.period_kind)||!validDate(e.start_on)||!validDate(e.end_on)||e.start_on>e.end_on||!Number.isInteger(e.edition)||e.edition<1||!Number.isFinite(Date.parse(e.published_at))||![1,2].includes(p?.schemaVersion)||!count(p.eligible)||!Array.isArray(p.groups)||!Array.isArray(p.dates)||p.groups.length>20000||p.dates.length>31)return false;
 const bounds=periodBounds(e.period_kind,e.start_on);if(bounds.from!==e.start_on||bounds.to!==e.end_on)return false;
 let n=0;const seen=new Set();const marketTotals=new Map();
 for(const g of p.groups){
  if(!g||!MARKETS.includes(g.market)||!UNITS.includes(g.unit)||g.unit==="pip"&&g.market!=="forex"||g.unit==="index_point"&&g.market!=="index"||!label(g.venue)||!label(g.instrument)||!label(g.currency)||!count(g.count)||g.count===0||!count(g.wins)||!count(g.losses)||!count(g.neutral)||g.wins+g.losses+g.neutral!==g.count||!dec(g.min)||!dec(g.max)||!(g.unit==="percent"?g.total===null:dec(g.total))||!(g.unit==="money"?/^[A-Z]{3}$/.test(g.currency??""):g.currency===null)||(["index_point","price_point"].includes(g.unit)?!g.instrument:g.instrument!==null||g.venue!==null))return false;
  const k=JSON.stringify([g.market,g.unit,g.currency,g.instrument,g.venue]);if(seen.has(k))return false;seen.add(k);n+=g.count;marketTotals.set(g.market,(marketTotals.get(g.market)||0)+g.count);
 }
 let dates=0;const days=new Set();
 for(const d of p.dates){if(!d||!validDate(d.day)||d.day<e.start_on||d.day>e.end_on||days.has(d.day)||!count(d.count)||d.count===0)return false;days.add(d.day);dates+=d.count;}
 if(n!==p.eligible||dates!==p.eligible)return false;
 if(p.schemaVersion===2){
  if(!Array.isArray(p.marketDates)||p.marketDates.length>31*MARKETS.length)return false;
  const byDay=new Map(),byMarket=new Map(),unique=new Set();
  for(const d of p.marketDates){
   if(!d||!days.has(d.day)||!MARKETS.includes(d.market)||!count(d.count)||d.count===0)return false;
   const k=d.day+"|"+d.market;if(unique.has(k))return false;unique.add(k);
   byDay.set(d.day,(byDay.get(d.day)||0)+d.count);byMarket.set(d.market,(byMarket.get(d.market)||0)+d.count);
  }
  if(p.dates.some(d=>byDay.get(d.day)!==d.count)||byMarket.size!==marketTotals.size||[...marketTotals].some(([k,v])=>byMarket.get(k)!==v))return false;
 }
 return true;
}
export function exactDecimal(value,lang,plus=false){
 if(value===null)return "—";if(!dec(value))throw Error("Invalid decimal");
 const l=localeMap[lang]??lang;const [whole,frac=""]=value.replace(/^-/,"").split(".");const neg=value.startsWith("-");const num=BigInt(whole);
 const nf=new Intl.NumberFormat(l,{maximumFractionDigits:0});
 const parts=new Intl.NumberFormat(l,{signDisplay:"always"}).formatToParts(neg?-1:1);const sign=parts.find(p=>p.type==="minusSign"||p.type==="plusSign")?.value??(neg?"-":"+");
 const dot=new Intl.NumberFormat(l).formatToParts(1.5).find(p=>p.type==="decimal")?.value??".";
 const trail=frac.replace(/0+$/,"");const nonzero=num!==0n||trail.length>0;
 return (neg&&nonzero||plus&&nonzero?sign:"")+nf.format(num)+(trail?dot+[...trail].map(d=>nf.format(Number(d))).join(""):"");
}
/** @param {any} e @param {string} lang @param {{sample?:boolean, latestId?:string|null,shareOrigin?:string|null,market?:string|null}} [options] */
export function renderEdition(e,lang,{sample=false,latestId=null,shareOrigin=null,market=null}={}){
 if(!validEdition(e))throw Error("Invalid edition");
 lang=editionLocale(lang);const l=localeMap[lang]??lang;const c=EDITION_COPY[lang],x=COPY.x[lang],r=COPY.r[lang];const full=e.payload;
 const selectedMarket=full.schemaVersion===2&&MARKETS.includes(market)?market:null;
 const groups=full.groups.filter(g=>!selectedMarket||g.market===selectedMarket);
 const p={...full,groups,eligible:groups.reduce((n,g)=>n+g.count,0),dates:selectedMarket?full.marketDates.filter(d=>d.market===selectedMarket).map(({day,count})=>({day,count})):full.dates};
 const int=n=>new Intl.NumberFormat(l,{maximumFractionDigits:0}).format(n);
 const date=s=>new Intl.DateTimeFormat(l,{dateStyle:"medium",timeZone:"UTC"}).format(new Date(s+"T12:00:00Z"));
 const publicationDate=new Intl.DateTimeFormat(l,{dateStyle:"medium",timeZone:"America/Sao_Paulo"}).format(new Date(e.published_at));
 const title=c[{day:2,week:3,month:4}[e.period_kind]]+" · "+c[24];
 const unit=g=>({pip:COPY.l[lang][5],index_point:x[16],price_point:c[17],percent:c[18],money:c[19]})[g.unit];
 const totals=p.groups.reduce((a,g)=>({wins:a.wins+g.wins,losses:a.losses+g.losses,neutral:a.neutral+g.neutral}),{wins:0,losses:0,neutral:0});
 const kpis=[[c[7],p.eligible,""],[c[8],totals.wins,"positive"],[c[9],totals.losses,"negative"],[c[10],totals.neutral,"neutral"]];
 const max=Math.max(1,...p.dates.map(d=>d.count));
 const bars=p.dates.map(d=>'<div class="barrow"><time datetime="'+escape(d.day)+'">'+escape(date(d.day))+'</time><div class="track"><span style="width:'+((d.count/max)*100).toFixed(4)+'%"></span></div><b>'+escape(int(d.count))+'</b></div>').join("");
 const table=p.groups.map(g=>'<tr><td><b>'+escape(x[marketIndex[g.market]])+'</b><small>'+escape([g.instrument,g.venue].filter(Boolean).join(" · "))+'</small></td><td>'+escape(unit(g))+(g.currency?' · <bdi>'+escape(g.currency)+'</bdi>':'')+'</td><td>'+escape(int(g.count))+'</td><td>'+escape(int(g.wins))+' / '+escape(int(g.losses))+' / '+escape(int(g.neutral))+'</td><td class="'+(g.total!==null&&g.total.startsWith("-")?"negative":g.total!==null?"positive":"")+'"><bdi>'+escape(exactDecimal(g.total,lang,true))+'</bdi></td><td><bdi>'+escape(exactDecimal(g.min,lang))+'</bdi></td><td><bdi>'+escape(exactDecimal(g.max,lang))+'</bdi></td></tr>').join("");
 const path=sample?"/elite-research-edition/preview":"/elite-research-edition/"+e.id;
 const languages=EDITION_LOCALES.map(k=>'<a href="'+path+'?lang='+k+(selectedMarket?'&amp;market='+selectedMarket:'')+'" lang="'+escape(localeMap[k]??k)+'"'+(k===lang?' aria-current="page"':'')+'>'+escape(COPY.x[k][0])+'</a>').join("");
 let share="";if(!sample&&typeof shareOrigin==="string"&&shareOrigin==="https://www.varejoinvestidor.com"){const url=shareOrigin+path+"?lang="+lang;share='<a class="button" href="https://wa.me/?text='+encodeURIComponent("Varejo Investidor | Elite Research · "+title+"\n"+url)+'" target="_blank" rel="noopener noreferrer">'+escape(x[11])+'</a>';}
 const marketTabs=full.schemaVersion===2?'<nav class="market-tabs" aria-label="'+escape(x[2])+'">'+[null,...MARKETS].map(k=>{
  const href=path+'?lang='+lang+(k?'&amp;market='+k:'');
  return '<a class="button" href="'+href+'"'+(k===selectedMarket?' aria-current="page"':'')+'>'+escape(k?x[marketIndex[k]]:x[1])+'</a>';
 }).join("")+'</nav>':"";
 const marketHeading=selectedMarket?'<p class="market-scope">'+escape(x[2]+": "+x[marketIndex[selectedMarket]])+'</p>':"";
 const updated=uuid(latestId)&&latestId!==e.id?'<a class="notice" href="/elite-research-edition/'+latestId+'?lang='+lang+'">'+escape(c[21])+'</a>':"";
 const status=sample?c[1]:c[0];
 return '<!doctype html><html lang="'+escape(l)+'" dir="'+(rtl.has(lang)?"rtl":"ltr")+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="color-scheme" content="light"><title>'+escape("Varejo Investidor | "+title)+'</title><link rel="stylesheet" href="/elite-research-assets/edition.css"><script defer src="/elite-research-assets/edition-ui.js"></script></head><body><main class="sheet"><div class="toolbar"><nav aria-label="'+escape(COPY.x[lang][0])+'" class="languages">'+languages+'</nav><div class="actions"><a class="button" href="/elite-research-editions?lang=' + lang + '">'+escape(PUBLICATION_COPY[lang][0])+'</a><button class="button primary" id="print-edition" type="button">'+escape(c[22])+'</button>'+share+'</div>'+marketTabs+'</div>'+updated+'<header><div class="brand"><span class="brand-mark">VI</span><div><strong>Varejo Investidor</strong><small>Elite Research</small></div></div><span class="edition-status'+(sample?" sample":"")+'">'+escape(status)+'</span><h1>'+escape(title)+'</h1>'+marketHeading+'<p class="range"><bdi>'+escape(date(e.start_on))+'</bdi> / <bdi>'+escape(date(e.end_on))+'</bdi></p><div class="meta">'+escape(c[6])+' '+escape(int(e.edition))+' · '+escape(c[5])+': '+escape(publicationDate)+'</div></header><section class="kpis">'+kpis.map(([label,n,cls])=>'<article><span>'+escape(label)+'</span><strong class="'+cls+'">'+escape(int(n))+'</strong></article>').join("")+'</section><section class="panel"><h2>'+escape(c[15])+'</h2>'+(bars||'<p>'+escape(c[20])+'</p>')+'</section><section class="panel"><h2>'+escape(r[11])+'</h2>'+(table?'<div class="table-wrap"><table><thead><tr>'+[x[2],c[11],c[7],c[8]+" / "+c[9]+" / "+c[10],c[12],c[13],c[14]].map(v=>'<th scope="col">'+escape(v)+'</th>').join("")+'</tr></thead><tbody>'+table+'</tbody></table></div>':'<p>'+escape(c[20])+'</p>')+'</section><section class="method"><h2>'+escape(c[16])+'</h2><p>'+escape(c[23])+'</p><p>'+escape(x[19])+'</p></section><footer><strong>Varejo Investidor · Elite Research</strong><span>'+escape(sample?c[1]:e.id)+'</span></footer></main></body></html>';
}
export function sampleEdition(){
 return {id:"00000000-0000-4000-8000-000000000001",period_kind:"week",start_on:"2026-12-14",end_on:"2026-12-20",edition:1,published_at:"2026-12-21T12:00:00Z",payload:{schemaVersion:2,eligible:12,groups:[
 {market:"forex",unit:"pip",currency:null,instrument:null,venue:null,count:8,wins:5,losses:2,neutral:1,total:"154.50000000",min:"-45.20000000",max:"72.10000000"},
 {market:"equity",unit:"percent",currency:null,instrument:null,venue:null,count:2,wins:1,losses:1,neutral:0,total:null,min:"-1.25000000",max:"2.45000000"},
 {market:"index",unit:"index_point",currency:null,instrument:"US500",venue:null,count:2,wins:1,losses:1,neutral:0,total:"9.50000000",min:"-4.50000000",max:"14.00000000"}
 ],dates:[{day:"2026-12-14",count:3},{day:"2026-12-15",count:4},{day:"2026-12-17",count:2},{day:"2026-12-18",count:3}],marketDates:[{day:"2026-12-14",market:"forex",count:3},{day:"2026-12-15",market:"forex",count:4},{day:"2026-12-17",market:"equity",count:2},{day:"2026-12-18",market:"forex",count:1},{day:"2026-12-18",market:"index",count:2}]}};
}
