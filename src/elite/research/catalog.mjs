import {COPY,PUBLICATION_COPY} from "../../../public/elite-research-assets/copy.mjs";
import {EDITION_COPY} from "./editionCopy.mjs";
import {editionLocale,EDITION_LOCALES,uuid} from "./edition.mjs";
import {validDate,periodBounds} from "./periods.mjs";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const kinds=["day","week","month"];
export const CATALOG_LIMIT=24;
export function normalizeCatalogQuery(query){
 const kind=kinds.includes(query.get("kind"))?query.get("kind"):"all";
 const raw=query.get("page")??"1";
 const page=/^[1-9]\d{0,3}$/.test(raw)?Math.min(Number(raw),1000):1;
 return {lang:editionLocale(query.get("lang")),kind,page};
}
export function validCatalogRow(e){
 if(!uuid(e?.id)||!kinds.includes(e.period_kind)||!validDate(e.start_on)||!validDate(e.end_on)||!Number.isSafeInteger(e.edition)||e.edition<1||!Number.isFinite(Date.parse(e.published_at)))return false;
 const b=periodBounds(e.period_kind,e.start_on);return b.from===e.start_on&&b.to===e.end_on;
}
/** @param {{rows:any[],kind:string,page:number,lang:string,state?:string,hasNext?:boolean}} input */
export function renderCatalog({rows,kind,page,lang,state="available",hasNext=false}){
 lang=editionLocale(lang);const local={pt:"pt-BR",tl:"fil",zh:"zh-Hans"}[lang]??lang;
 const c=EDITION_COPY[lang],x=COPY.x[lang],p=PUBLICATION_COPY[lang],rtl=["ar","fa","ur","he"].includes(lang);
 const date=s=>new Intl.DateTimeFormat(local,{dateStyle:"medium",timeZone:"UTC"}).format(new Date(s+"T12:00:00Z"));
 const num=n=>new Intl.NumberFormat(local).format(n);
 const href=(k,n,l=lang)=>"/elite-research-editions?"+new URLSearchParams({lang:l,kind:k,page:String(n)}).toString().replace(/&/g,"&amp;");
 const nav=EDITION_LOCALES.map(l=>'<a href="'+href(kind,page,l)+'" lang="'+l+'"'+(lang===l?' aria-current="page"':'')+'>'+esc(COPY.x[l][0])+'</a>').join("");
 const filters=["all",...kinds].map(k=>'<a class="button" href="'+href(k,1)+'"'+(kind===k?' aria-current="page"':'')+'>'+esc(k==="all"?x[1]:c[{day:2,week:3,month:4}[k]])+'</a>').join("");
 const clean=state==="available"&&Array.isArray(rows)&&rows.every(validCatalogRow);
 const list=clean?rows.map(e=>'<article class="edition-card"><div><span class="edition-status">'+esc(c[{day:2,week:3,month:4}[e.period_kind]])+'</span><h2><bdi>'+esc(date(e.start_on))+' / '+esc(date(e.end_on))+'</bdi></h2><p>'+esc(c[6]+' '+num(e.edition))+'</p></div><a class="button primary" href="/elite-research-edition/'+e.id+'?lang='+lang+'">'+esc(COPY.r[lang][25])+'</a></article>').join(""):"";
 return '<!doctype html><html lang="'+esc(local)+'" dir="'+(rtl?"rtl":"ltr")+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Varejo Investidor | '+esc(p[0])+'</title><link rel="stylesheet" href="/elite-research-assets/edition.css"></head><body><main class="sheet"><div class="toolbar"><nav class="languages" aria-label="'+esc(x[0])+'">'+nav+'</nav><div class="actions"><a class="button" href="/elite-research?lang='+lang+'">'+esc(COPY.r[lang][10])+'</a></div></div><header><div class="brand"><span class="brand-mark">VI</span><div><strong>Varejo Investidor</strong><small>Elite Research</small></div></div><h1>'+esc(p[0])+'</h1><nav class="market-tabs">'+filters+'</nav></header><section class="catalog-grid">'+(list||'<p role="status">'+esc(clean?p[1]:p[2])+'</p>')+'</section><nav class="actions pagination">'+(page>1?'<a class="button" href="'+href(kind,page-1)+'">'+esc(p[3])+'</a>':'')+(clean&&hasNext?'<a class="button" href="'+href(kind,page+1)+'">'+esc(p[4])+'</a>':'')+'</nav><footer><strong>Varejo Investidor · Elite Research</strong></footer></main></body></html>';
}
