import {COPY, EXTRA, COVERAGE, AUDIT, PUBLICATION_COPY} from "./copy.mjs";

export const LOCALES = Object.keys(COPY.r);
export const RTL = new Set(["ar","fa","ur","he"]);
const classes = ["forex","commodity","index","crypto","etf","equity","unknown"];
// Hide the index link until a dedicated destination is verified; an ETF page is not an index page.
const marketRoutes = ["/forex","/commodities",null,"/cripto","/etfs","/acoes",null];
const FX = new Set("USD EUR JPY GBP CHF CAD AUD NZD SGD NOK SEK DKK PLN ZAR TRY MXN CNH CNY CZK HUF RUB BRL HKD INR KRW".split(" "));
const ETFs = new Set("SPY QQQ IVV VOO VTI VT IWM DIA EEM VEA VWO BND TLT GLD SLV BOVA11 IVVB11 SMAL11 NASD11 WRLD11 GOLD11 ACWI11 SPXI11".split(" "));
const stocks = new Set("AAPL NVDA MSFT TSLA AMZN META GOOGL GOOG JPM XOM KO WMT PFE NFLX AMD INTC V MA BABA PETR4 VALE3 ITUB4 BBAS3 BBDC4 WEGE3 MGLU3 ABEV3".split(" "));
export function classify(asset) {
  const a=asset.toUpperCase().replace(/\s/g,"");
  if(ETFs.has(a))return "etf"; if(stocks.has(a))return "equity";
  if(/^(XAU|XAG|GOLD|SILVER|WTI|BRENT|USOIL|UKOIL|NATGAS|NGAS|COPPER)(\/USD|USD)?$/.test(a))return "commodity";
  if(/^(BTC|XBT|ETH|BNB|SOL|XRP|ADA|DOGE|DOT|AVAX|LTC|LINK)(\/?USD|\/?USDT)?$/.test(a))return "crypto";
  if(/^(USPX|USPX500|UT100|US500|US100|US30|US2000|SPX|SP500|NAS100|USTEC|DJI|DAX|DE40|GER40|UK100|JP225|NIKKEI|HK50|FRA40|EU50|IBOV|WIN)$/.test(a))return "index";
  const pair=a.replace("/",""); if(pair.length===6&&FX.has(pair.slice(0,3))&&FX.has(pair.slice(3)))return "forex";
  return "unknown";
}
export function validateReport(d) {
  const okDate = typeof d?.source?.confirmedAt === "string" && Number.isFinite(Date.parse(d.source.confirmedAt));
  if(d?.schemaVersion!==1 || !["current","snapshot","archive"].includes(d?.source?.state) || !Array.isArray(d.periods)
    || (d.source.state==="archive" ? d.source.confirmedAt!==null : !okDate)) throw Error("Invalid response");
  const seen=new Set();
  for(const p of d.periods){
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(p.key)||Number(p.key.slice(0,4))<1900||Number(p.key.slice(0,4))>2200||seen.has(p.key)||!Number.isSafeInteger(p.signals)||p.signals<0||!(p.reportedPips===null||Number.isFinite(p.reportedPips))||!(p.indexPoints===null||Number.isFinite(p.indexPoints))||!Number.isSafeInteger(p.documentedOperations)||p.documentedOperations<0||!(p.documentedPips===null||Number.isFinite(p.documentedPips))||(p.provisional!==undefined&&typeof p.provisional!=="boolean")||!Array.isArray(p.assets)||p.assets.some(a=>typeof a!=="string"||a.length>47))throw Error("Invalid period");
    seen.add(p.key);
  }
  return d;
}
export function summarize(periods){
  const total=key=>{const known=periods.filter(p=>Number.isFinite(p[key]));return {value:known.length?known.reduce((sum,p)=>sum+p[key],0):null,coverage:known.length}};
  return {signals:total("signals"),pips:total("reportedPips"),points:total("indexPoints"),docs:{value:periods.some(p=>p.documentedOperations>0)?total("documentedOperations").value:null,coverage:periods.filter(p=>p.documentedOperations>0).length},docsPips:total("documentedPips"),months:periods.length};
}
// Calendar coverage is separate from the number of available reports.
export function calendarKeys(periods, year="all") {
  if(year!=="all")return Array.from({length:12},(_,i)=>year+"-"+String(i+1).padStart(2,"0"));
  const sorted=periods.map(p=>p.key).sort();
  if(!sorted.length)return [];
  const index=k=>Number(k.slice(0,4))*12+Number(k.slice(5))-1;
  const start=index(sorted[0]),end=index(sorted.at(-1));
  return Array.from({length:end-start+1},(_,i)=>{
    const n=start+i;return String(Math.floor(n/12)).padStart(4,"0")+"-"+String(n%12+1).padStart(2,"0");
  });
}
export function saoPauloMonth(date=new Date()) {
  const parts=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",timeZone:"America/Sao_Paulo"}).formatToParts(date);
  return parts.find(p=>p.type==="year").value+"-"+parts.find(p=>p.type==="month").value;
}
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const localPath=(locale,path)=>(locale==="pt"?"":locale==="tl"?"/fil":"/"+locale)+path;
const num=(x,locale,d=0)=>Number.isFinite(x)?new Intl.NumberFormat(locale==="pt"?"pt-BR":locale==="zh"?"zh-CN":locale,{maximumFractionDigits:d,minimumFractionDigits:d}).format(x):"N/D";
const curr=["USD","BRL","EUR","GBP","JPY","CHF","CAD","AUD","NZD","CNY","INR","AED","MXN","PLN","TRY","KRW","IDR","MYR","UAH","ILS","THB","PHP","VND","BDT","PKR","SAR","IRR","RUB"];
export const LOCALE_CURRENCY={pt:"BRL",en:"USD",es:"EUR",fr:"EUR",de:"EUR",it:"EUR",ar:"AED",fa:"IRR",hi:"INR",ur:"PKR",bn:"BDT",tr:"TRY",ru:"RUB",id:"IDR",vi:"VND",th:"THB",tl:"PHP",zh:"CNY",ja:"JPY",ko:"KRW",pl:"PLN",he:"ILS",uk:"UAH",ms:"MYR"};
const option=(v,n,selected)=>'<option value="'+esc(v)+'"'+(v===selected?" selected":"")+'>'+esc(n)+'</option>';
const sign=x=>x>0?"positive":x<0?"negative":"";
const money=(value,currency,locale)=>Number.isFinite(value)?currency+" "+num(value,locale,2):"N/D";
const numeric=v=>String(v).trim()===""?null:(Number.isFinite(Number(v))?Number(v):null);

export function mount(root=document, win=window, options={}) {
  const embedded=options.embedded===true;
  const el=id=>root.getElementById(id);
  let locale=options.locale||new URL(win.location.href).searchParams.get("lang")||"pt"; if(!LOCALES.includes(locale))locale="pt";
  let snapshot=options.initialSnapshot||null,failed=false,busy=false,year="all",month="all",market="all",theme=options.theme==="dark"?"dark":"light",first=true;
  let mobilePanel="charts";
  let fx={amount:"",from:"USD",to:"BRL",rate:""},goal={daily:"",days:"20",goalCurrency:LOCALE_CURRENCY[locale]||"USD"};
  try{if(!embedded)theme=win.localStorage.getItem("vi-elite-research-theme")==="dark"?"dark":"light";}catch{}
  const monthName=k=>new Intl.DateTimeFormat(locale==="pt"?"pt-BR":locale,{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(k+"-01T12:00:00Z"));
  const format=(value,d=0)=>num(value,locale,d);
  const signed=(value,d=1)=>(Number.isFinite(value)&&value>0?"+":"")+format(value,d);
  const link=(path,label)=>'<a class="action outline" href="'+esc(localPath(locale,path))+'" target="_blank" rel="noopener">'+esc(label)+' ↗</a>';
  const card=(label,value,unit,coverage,cls="")=>'<article class="metric"><span>'+esc(label)+'</span><strong class="'+cls+'"><bdi>'+esc(value)+'</bdi></strong><small>'+esc(unit)+'</small><small>'+esc(coverage)+'</small></article>';
  function capture(){
    for(const id of ["amount","from","to","rate"])if(el(id))fx[id]=el(id).value;
    for(const id of ["daily","days","goalCurrency"])if(el(id))goal[id]=el(id).value;
  }
  function render(){
    capture();const r=COPY.r[locale],x=COPY.x[locale],l=COPY.l[locale],e=EXTRA[locale],c=COVERAGE[locale],a=AUDIT[locale],pub=PUBLICATION_COPY[locale],rows=snapshot?.periods||[];
    root.documentElement.lang=locale==="pt"?"pt-BR":locale==="zh"?"zh-CN":locale;
    root.documentElement.dir=RTL.has(locale)?"rtl":"ltr";root.documentElement.dataset.theme=theme;
    const years=[...new Set(calendarKeys(rows).map(k=>k.slice(0,4)))].sort().reverse();
    if(first&&years.length){year=years[0];first=false;}
    if(year!=="all"&&!years.includes(year)){year="all";month="all";}
    const inYear=rows.filter(p=>year==="all"||p.key.startsWith(year+"-"));
    const selected=inYear.filter(p=>month==="all"||p.key===month);
    const keys=calendarKeys(inYear,year);
    const shownKeys=month==="all"?keys:[month];
    const byKey=new Map(selected.map(p=>[p.key,p]));
    const stats=summarize(selected);
    const cover=v=>format(v.coverage)+" / "+format(shownKeys.length)+" "+a[0];
    const openMonth=saoPauloMonth(options.now?.()??new Date());
    const openNotice=shownKeys.includes(openMonth)?'<p role="note">'+esc(monthName(openMonth)+": "+a[1])+'</p>':"";
    const provisionalNotice=selected.some(p=>p.provisional)?'<p role="note" class="provisional-note">'+esc(pub[6])+'</p>':"";
    const state=failed?"error":snapshot?.source.state||"unavailable";
    const age=snapshot?.source.confirmedAt?Date.now()-Date.parse(snapshot.source.confirmedAt):Infinity;
    const sourceText=state==="error"?(snapshot?.source.confirmedAt?r[1]:snapshot?r[2]+" "+r[3]:r[3]):state==="current"&&age<60000&&age>=0?r[0]:state==="current"||state==="snapshot"?r[1]:state==="archive"?r[2]:r[3];
    const date=snapshot?.source.confirmedAt?new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeStyle:"short",timeZone:"America/Sao_Paulo"}).format(new Date(snapshot.source.confirmedAt)):"";
    if(!embedded)el("actions").innerHTML='<span class="preview">'+esc(x[23])+'</span><label class="language"><select id="lang" aria-label="'+esc(x[0])+'">'+LOCALES.map(k=>option(k,COPY.x[k][0],locale)).join("")+'</select></label><button class="action outline" id="theme">'+esc(e[0])+' '+(theme==="dark"?"☀":"◐")+'</button>';
    const assets=[...new Set(selected.flatMap(p=>p.assets))];
    const groups=classes.map((c,i)=>({c,i,assets:assets.filter(a=>classify(a)===c).sort()}));
    const maxP=Math.max(1,...selected.map(p=>Math.abs(p.reportedPips||0)));
    const maxN=Math.max(1,...selected.map(p=>p.signals));
    const bars=(field,max)=>shownKeys.map(k=>{
      const p=byKey.get(k),v=p?.[field]??null,available=Number.isFinite(v),label=monthName(k);
      const percent=available?Math.min(100,Math.abs(v)/max*100):0;
      return '<button class="bar-row" data-month="'+k+'" aria-pressed="'+String(month===k)+'" title="'+esc(label+": "+(field==="signals"?format(v):signed(v)))+'"><span>'+esc(label)+'</span><span class="track '+(field==="signals"?"counts":"diverge")+'">'+(available?'<i class="'+(v<0?"loss":"gain")+'" style="--w:'+percent.toFixed(3)+'%"></i>':"")+'</span><b class="'+sign(v)+'"><bdi>'+esc(available?(field==="signals"?format(v):signed(v)):"N/D")+'</bdi></b></button>';
    }).join("");
    const monthSlugs=["janeiro","fevereiro","marco","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
    const table=shownKeys.map(k=>{const p=byKey.get(k),name=esc(monthName(k)),monthLink=embedded&&p?'<a class="month-link" href="/historico/'+monthSlugs[Number(k.slice(5))-1]+'-'+k.slice(0,4)+'">'+name+'</a>':name;return '<tr><td>'+monthLink+(p?.provisional?'<span class="month-provisional" title="'+esc(pub[6])+'" aria-label="'+esc(pub[6])+'"> *</span>':"")+'</td><td><bdi>'+esc(format(p?.signals))+'</bdi></td><td class="'+sign(p?.reportedPips)+'"><bdi>'+esc(signed(p?.reportedPips))+'</bdi></td><td class="'+sign(p?.indexPoints)+'"><bdi>'+esc(signed(p?.indexPoints,2))+'</bdi></td><td><bdi>'+esc(p?.documentedOperations?format(p.documentedOperations):p?c[3]:r[27])+'</bdi></td><td><bdi>'+esc(signed(p?.documentedPips))+'</bdi></td><td>'+esc(p?p.assets.join(" · ")||"N/D":r[27])+'</td></tr>';}).join("");
    const mobileMonths=shownKeys.map(k=>{const p=byKey.get(k);
      const name=esc(monthName(k)), fields=[[c[0],format(p?.signals)],[c[1],signed(p?.reportedPips)],[x[16],signed(p?.indexPoints,2)],[r[5],p?.documentedOperations?format(p.documentedOperations):p?c[3]:r[27]],[c[2],signed(p?.documentedPips)],[r[23],p?p.assets.join(" · ")||"N/D":r[27]]];
      return '<details class="month-card"><summary><span>'+name+(p?.provisional?'<span class="month-provisional" title="'+esc(pub[6])+'" aria-label="'+esc(pub[6])+'"> *</span>':"")+'</span><bdi class="'+sign(p?.reportedPips)+'">'+esc(signed(p?.reportedPips))+' '+esc(l[5])+'</bdi></summary><dl>'+fields.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd><bdi>'+esc(value)+'</bdi></dd></div>').join("")+'</dl>'+(embedded&&p?'<a class="month-link" href="/historico/'+monthSlugs[Number(k.slice(5))-1]+'-'+k.slice(0,4)+'">'+name+' ↗</a>':"")+'</details>';
    }).join("");
    el("app").dataset.mobilePanel=mobilePanel;
    el("app").innerHTML=
      '<section class="hero"><div><'+(embedded?'h2':'h1')+'>'+esc(r[10])+'</'+(embedded?'h2':'h1')+'><p>'+esc(r[12])+'</p><div class="toolbar"><button id="refresh" class="action primary" '+(busy?"disabled":"")+'>'+esc(x[10])+'</button><a class="action outline" href="/elite-research-editions?lang='+esc(locale)+'">'+esc(pub[0])+'</a><button class="action outline" id="print">'+esc(x[22])+'</button><button class="action outline" id="share">'+esc(x[11])+'</button></div></div><img src="/formacao/lobo.webp" alt="" width="180" height="180"></section>'+
      '<section class="source" role="status"><span class="dot '+(!failed&&state==="current"&&age<60000?"ok":"")+'"></span><div><strong>'+esc(sourceText)+'</strong>'+(date?'<small>'+esc(date)+'</small>':"")+'</div></section>'+
      '<section class="filters"><label>'+esc(r[18])+'<select id="year">'+option("all",x[1],year)+years.map(k=>option(k,k,year)).join("")+'</select></label><label>'+esc(r[19])+'<select id="month">'+option("all",x[1],month)+keys.map(k=>option(k,monthName(k),month)).join("")+'</select></label></section>'+
      '<section class="metrics">'+card(c[0],format(stats.signals.value),"",cover(stats.signals))+card(c[1],signed(stats.pips.value),l[5],cover(stats.pips),sign(stats.pips.value))+card(r[5],format(stats.docs.value),"",cover(stats.docs))+card(c[2],signed(stats.docsPips.value),l[5],cover(stats.docsPips),sign(stats.docsPips.value))+card(x[16],signed(stats.points.value,2),"",cover(stats.points),sign(stats.points.value))+card(r[22],format(stats.months),"",cover(stats.signals))+'</section>'+openNotice+provisionalNotice+
      '<nav class="research-mobile-nav" aria-label="'+esc(r[10])+'">'+[["charts",r[21]],["history",r[16]],["markets",x[2]],["tools",x[12]]].map(([id,label])=>'<button class="action" data-view="'+id+'" aria-pressed="'+(mobilePanel===id)+'">'+esc(label)+'</button>').join("")+'</nav>'+
      '<section class="charts" data-mobile-panel="charts"><article class="panel"><h2>'+esc(r[21])+' · '+esc(l[5])+'</h2><div class="barlist">'+(bars("reportedPips",maxP)||esc(r[27]))+'</div></article><article class="panel"><h2>'+esc(r[20])+'</h2><div class="barlist">'+(bars("signals",maxN)||esc(r[27]))+'</div></article></section>'+
      '<section class="panel" data-mobile-panel="history"><h2>'+esc(r[16])+'</h2><div class="table-wrap"><table><thead><tr><th>'+esc(r[19])+'</th><th>'+esc(c[0])+'</th><th>'+esc(c[1])+'</th><th>'+esc(x[16])+'</th><th>'+esc(r[5])+'</th><th>'+esc(c[2])+'</th><th>'+esc(r[23])+'</th></tr></thead><tbody>'+(table||'<tr><td colspan="7">'+esc(r[27])+'</td></tr>')+'</tbody></table></div><div class="mobile-months">'+(mobileMonths||esc(r[27]))+'</div></section>'+
      '<section class="panel" data-mobile-panel="markets"><h2>'+esc(x[2])+'</h2><p>'+esc(a[2])+'</p><div class="tabs">'+[["all",x[1]],...groups.map(g=>[g.c,x[3+g.i]])].map(([id,label])=>'<button class="action outline" data-market="'+id+'" aria-pressed="'+(market===id)+'">'+esc(label)+'</button>').join("")+'</div><div class="markets">'+groups.filter(g=>market==="all"||g.c===market).map(g=>'<article><h3>'+esc(x[3+g.i])+'</h3><strong>'+format(g.assets.length)+'</strong><small>'+esc(x[17])+'</small><p dir="ltr">'+esc(g.assets.join(" · ")||x[18])+'</p>'+(marketRoutes[g.i]?link(marketRoutes[g.i],x[3+g.i]):"")+'</article>').join("")+'</div></section>'+
      '<section class="panel tools" data-mobile-panel="tools"><div class="toolhead"><div><h2>'+esc(x[12])+'</h2><div class="toolbar">'+link("/ferramentas/calculadora-forex",x[13])+link("/ferramentas/calculadora-juros-compostos",x[14])+link("/educacao",x[24])+'</div></div><div class="characters"><img src="/formacao/formiga.webp" alt=""><img src="/formacao/harpia.webp" alt=""></div></div>'+
      '<div class="toolgrid"><article><h3>'+esc(x[15])+'</h3><div class="fields"><label>'+esc(e[3])+'<input type="number" min="0" step="any" id="amount" value="'+esc(fx.amount)+'"></label><label>'+esc(e[2])+'<input type="number" min="0" step="any" id="rate" value="'+esc(fx.rate)+'"></label><label>'+esc(e[4])+'<select id="from">'+curr.map(c=>option(c,c,fx.from)).join("")+'</select></label><label>'+esc(e[5])+'<select id="to">'+curr.map(c=>option(c,c,fx.to)).join("")+'</select></label></div><output id="fxResult" aria-live="polite">N/D</output></article>'+
      '<article><h3>'+esc(e[6])+'</h3><div class="fields"><label>'+esc(e[7])+'<input id="daily" type="number" min="0" step="any" value="'+esc(goal.daily)+'"></label><label>'+esc(e[8])+'<input id="days" type="number" min="1" max="31" step="1" value="'+esc(goal.days)+'"></label><label>'+esc(pub[5])+'<select id="goalCurrency">'+curr.map(c=>option(c,c,goal.goalCurrency)).join("")+'</select></label></div><small>'+esc(e[9])+'</small><output id="monthlyGoal">N/D</output><small>'+esc(e[10])+'</small><output id="yearlyGoal">N/D</output><p>'+esc(e[11])+'</p></article></div></section>'+
      '<section class="method"><p>'+esc(x[19])+'</p><p>'+esc(x[20])+'</p><p>'+esc(c[4])+'</p><p>'+esc(r[2])+'</p></section><footer>Varejo Investidor · Elite Research · '+esc(x[23])+'</footer>';
    root.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{mobilePanel=b.dataset.view;el("app").dataset.mobilePanel=mobilePanel;root.querySelectorAll("[data-view]").forEach(item=>item.setAttribute("aria-pressed",String(item.dataset.view===mobilePanel)))});
    if(el("lang"))el("lang").onchange=()=>{locale=el("lang").value;const u=new URL(win.location.href);u.searchParams.set("lang",locale);win.history.replaceState(null,"",u);render()};
    if(el("theme"))el("theme").onclick=()=>{theme=theme==="dark"?"light":"dark";try{win.localStorage.setItem("vi-elite-research-theme",theme)}catch{}render()};
    el("year").onchange=()=>{year=el("year").value;month="all";render()};
    el("month").onchange=()=>{month=el("month").value;render()};
    root.querySelectorAll("[data-month]").forEach(b=>b.onclick=()=>{month=b.dataset.month;year=month.slice(0,4);render()});
    root.querySelectorAll("[data-market]").forEach(b=>b.onclick=()=>{market=b.dataset.market;render()});
    el("refresh").onclick=refresh;el("print").onclick=()=>win.print();
    el("share").onclick=()=>{const u=new URL(win.location.href);if(!embedded)u.searchParams.set("lang",locale);win.open("https://wa.me/?text="+encodeURIComponent("Varejo Investidor | Elite Research\n"+x[23]+"\n"+u.href),"_blank","noopener")};
    function calculate(){capture();const a=numeric(fx.amount),rate=numeric(fx.rate),daily=numeric(goal.daily),days=numeric(goal.days);el("fxResult").textContent=a!==null&&a>=0&&(fx.from===fx.to||(rate!==null&&rate>0))?money(a*(fx.from===fx.to?1:rate),fx.to,locale):"N/D";const m=daily!==null&&daily>=0&&Number.isInteger(days)&&days>=1&&days<=31?daily*days:null;el("monthlyGoal").textContent=money(m,curr.includes(goal.goalCurrency)?goal.goalCurrency:"USD",locale);el("yearlyGoal").textContent=money(m===null?null:m*12,curr.includes(goal.goalCurrency)?goal.goalCurrency:"USD",locale)}
    for(const id of ["amount","rate","daily","days"])el(id).oninput=calculate;
    el("goalCurrency").onchange=calculate;
    for(const id of ["from","to"])el(id).onchange=()=>{el("rate").value="";calculate()};
    calculate();
  }
  async function refresh(){
    if(embedded){options.onRefresh?.();return;}
    if(busy)return;busy=true;if(el("refresh"))el("refresh").disabled=true;
    const ctl=new AbortController(),timer=win.setTimeout(()=>ctl.abort(),15000);
    try{const response=await win.fetch("/api/elite/report",{cache:"no-store",credentials:"same-origin",signal:ctl.signal,headers:{Accept:"application/json"}});if(!response.ok)throw Error("Unavailable");snapshot=validateReport(await response.json());failed=false;}catch{failed=true;}finally{win.clearTimeout(timer);busy=false;render()}
  }
  render();let interval=null;if(!embedded){refresh();interval=win.setInterval(()=>{if(!root.hidden)refresh()},60000);}
  const dispose=()=>{if(interval!==null)win.clearInterval(interval)};
  return Object.assign(dispose,{update(next,nextTheme){snapshot=next||null;theme=nextTheme==="dark"?"dark":"light";failed=false;render();}});
}
if(typeof document!=="undefined"&&typeof window!=="undefined"&&document.getElementById("app")&&document.getElementById("actions"))mount();

