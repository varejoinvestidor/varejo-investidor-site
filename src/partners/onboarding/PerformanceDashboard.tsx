"use client";
import {useMemo,useState} from "react";
import {networkLabels,planLabels,reviewLabels,followerChange,salesPeriod,type Performance,type NetworkKey,type ReviewState} from "./performance";
import {reportNetworkPerformance,reportSalesPerformance} from "./actions";
import {PortalForm} from "./PortalControls";
import {ELITE_PLANS,money,illustrativeCommission,scenarioCohorts} from "./eliteCommercial";
import type {AffiliateNetwork} from "./server";
import styles from "./portal.module.css";
const nf=new Intl.NumberFormat("pt-BR");
const num=(n:number|null|undefined)=>n===null||n===undefined?"N/D":nf.format(n);
const monthLabel=(p:string)=>p.slice(5,7)+"/"+p.slice(0,4);
function State({state}:{state:ReviewState}){return <span className={styles.badge}>{reviewLabels[state]}</span>}
function metricMonth(){return new Date().toISOString().slice(0,7)}
const moneyMaybe=(n:number|null|undefined,c:"BRL"|"USD")=>n==null?"N/D":money(n,c);
export function PerformanceDashboard({data,networks,preview=false}:{data:Performance|null;networks:AffiliateNetwork[]|null;preview?:boolean}){
 const metrics=data?.networks??[],sales=data?.sales??[];
 const available=Array.from(new Set([...metrics.map(x=>x.network),...(networks??[]).map(x=>x.network as NetworkKey)]));
 const [network,setNetwork]=useState<NetworkKey>(available[0]??"facebook");
 const [currency,setCurrency]=useState<"USD"|"BRL">("BRL");
 const [period,setPeriod]=useState(metricMonth());
 const activeNetwork=available.length&&!available.includes(network)?available[0]:network;
 const series=metrics.filter(x=>x.network===activeNetwork).sort((a,b)=>a.period.localeCompare(b.period));
 const currentUrl=networks?.find(x=>x.network===activeNetwork)?.public_url??series.at(-1)?.profile_url;
 const currentSeries=series.filter(x=>x.profile_url===currentUrl&&x.review_state!=="returned");
 const latest=currentSeries.at(-1),growth=latest?followerChange(latest,series):null;
 const scale=Math.max(1,...currentSeries.map(x=>x.followers));
 const month=period+"-01";
 const verified=salesPeriod(sales,month,currency,"verified"),reported=salesPeriod(sales,month,currency,"reported");
 const months=Array.from(new Set(sales.filter(x=>x.currency===currency).map(x=>x.period))).sort();
 const salesBars=months.map(m=>({month:m,verified:salesPeriod(sales,m,currency,"verified"),reported:salesPeriod(sales,m,currency,"reported")}));
 const maxSales=Math.max(1,...salesBars.map(x=>(x.verified?.initial??0)+(x.verified?.renewals??0)+(x.reported?.initial??0)+(x.reported?.renewals??0)));
 return <div>
 <p>Os indicadores são registrados mensalmente e podem ser verificados pela equipe contra o painel da rede ou demonstrativo comercial. Sem relatório, o indicador é N/D. Não há coleta de credenciais, clientes individuais ou automação de repasses.</p>
 {!data&&!preview&&<p className={styles.notice}>A base de desempenho ainda não está disponível. Nenhum dado é presumido.</p>}
 {preview&&<p className={styles.notice}>Prévia de revisão, sem gravações. Dados de demonstração, quando exibidos, são fictícios.</p>}
 <div className={styles.card}>
 <h3>Crescimento das redes</h3>
 <label className={styles.metricLabel}>Rede<select value={activeNetwork} onChange={e=>setNetwork(e.target.value as NetworkKey)}>{(available.length?available:Object.keys(networkLabels) as NetworkKey[]).map(n=><option value={n} key={n}>{networkLabels[n]}</option>)}</select></label>
 <div className={styles.statgrid}><div className={styles.card}><span className={styles.eyebrow}>Seguidores</span><div className={styles.stat}>{num(latest?.followers)}</div>{latest&&<small>{monthLabel(latest.period)} · {reviewLabels[latest.review_state]}</small>}</div>
 <div className={styles.card}><span className={styles.eyebrow}>Variação mensal</span><div className={styles.stat}>{growth?((growth.delta>0?"+":"")+num(growth.delta)):"N/D"}</div><small>{growth?growth.percent===null?"Base anterior zero":growth.percent.toLocaleString("pt-BR",{maximumFractionDigits:1})+"% · "+(growth.verified?"verificada":"declarada"):"Exige mês anterior do mesmo perfil"}</small></div>
 <div className={styles.card}><span className={styles.eyebrow}>Visualizações</span><div className={styles.stat}>{num(latest?.views)}</div>{latest&&<State state={latest.review_state}/>}</div></div>
 {series.length?<><h4>Evolução dos seguidores do perfil atual</h4>{!currentSeries.length&&<p>N/D · nenhum período aceito para o perfil atual.</p>}<div className={styles.chart} role="img" aria-label="Seguidores mensais do perfil selecionado">{currentSeries.map(x=><div key={x.period} className={styles.chartRow}><span>{monthLabel(x.period)}</span><div className={styles.track}><span className={x.review_state==="verified"?styles.barVerified:styles.barDeclared} style={{width:`${x.followers/scale*100}%`}}/></div><span>{num(x.followers)} · {reviewLabels[x.review_state]}</span></div>)}</div>
 <p className={styles.muted}>Contagens de seguidores são fotografias do fim de cada período e não se somam entre plataformas. Perfil alterado, mês ausente, ou registro devolvido impede calcular variação comparável.</p>
 <div className={styles.commercialTable}><table><caption>Histórico detalhado do perfil</caption><thead><tr><th>Mês</th><th>Perfil declarado</th><th>Seguidores</th><th>Views</th><th>Interações externas</th><th>Posts</th><th>Entradas qualif.</th><th>Estado</th></tr></thead><tbody>{series.map(x=><tr key={x.period}><th>{monthLabel(x.period)}</th><td>{x.profile_url}</td><td>{num(x.followers)}</td><td>{num(x.views)}</td><td>{num(x.external_interactions)}</td><td>{num(x.posts)}</td><td>{num(x.qualified_entries)}</td><td>{reviewLabels[x.review_state]}</td></tr>)}</tbody></table></div></>:<p className={styles.notice}>N/D · nenhum relatório mensal para esta rede.</p>}
 {!preview&&data&&networks?.length?<details className={styles.details}><summary>Registrar ou corrigir desempenho de uma rede</summary><PortalForm action={reportNetworkPerformance} label="Salvar relatório declarado">
 <label>Rede cadastrada<select name="network">{networks.map(n=><option key={n.network} value={n.network}>{networkLabels[n.network as NetworkKey]??n.network}</option>)}</select></label>
 <label>Mês de referência<input name="period" type="month" defaultValue={metricMonth()} max={metricMonth()} required/></label>
 <label>Seguidores no fechamento<input name="followers" type="number" min="0" max="1000000000" step="1" required/></label>
 <div className={styles.statgrid}><label>Visualizações<input name="views" type="number" min="0" max="1000000000" step="1"/></label><label>Interações externas<input name="external_interactions" type="number" min="0" max="1000000000" step="1"/></label><label>Posts confirmados<input name="posts" type="number" min="0" max="1000000" step="1"/></label><label>Entradas qualificadas comprováveis<input name="qualified_entries" type="number" min="0" max="1000000000" step="1"/></label></div>
 <small>Campos opcionais em branco = N/D. Não inclua suas próprias respostas nas interações externas. Corrigir o mesmo perfil/mês substitui a declaração e, se houver mudança, exige nova verificação.</small>
 </PortalForm></details>:!preview&&data&&<p>Cadastre seu perfil na seção Minhas redes antes de registrar métricas.</p>}
 </div>
 <div className={styles.card}>
 <h3>Vendas e comissões do Elite</h3>
 <div className={styles.statgrid}><label className={styles.metricLabel}>Moeda<select value={currency} onChange={e=>setCurrency(e.target.value as "BRL"|"USD")}><option value="BRL">BRL · reais</option><option value="USD">USD · dólares</option></select></label><label className={styles.metricLabel}>Mês<input type="month" value={period} onChange={e=>setPeriod(e.target.value)}/></label></div>
 <div className={styles.statgrid}>{[["Verificado",verified],["Declarado",reported]].map(([title,value])=>{const v=value as typeof verified;return <div key={String(title)} className={styles.card}><b>{String(title)}</b><p>Novas vendas: {num(v?.initial)}</p><p>Renovações: {num(v?.renewals)}</p><p>Base elegível: {moneyMaybe(v?.base,currency)}</p><p>Comissão recebida: {moneyMaybe(v?.paid,currency)}</p><small>Cobertura: {num(v?.plans)} planos registrados</small></div>})}</div>
 {salesBars.length?<><h4>Cobranças mensais de vendas iniciais e renovações</h4><div className={styles.chart} role="img" aria-label="Cobranças por mês separadas por situação">{salesBars.map(x=>{const v=x.verified?x.verified.initial+x.verified.renewals:null,d=x.reported?x.reported.initial+x.reported.renewals:null;return <div className={styles.chartRow} key={x.month}><span>{monthLabel(x.month)}</span><div className={styles.track}><span className={styles.barVerified} style={{width:`${(v??0)/maxSales*100}%`}}/><span className={styles.barDeclared} style={{width:`${(d??0)/maxSales*100}%`}}/></div><span>{v==null?"N/D":num(v)} veri. · {d==null?"N/D":num(d)} decl.</span></div>})}</div><p><span className={styles.legendVerified}>■ Verificado</span> · <span className={styles.legendDeclared}>■ Declarado</span></p></>:<p className={styles.notice}>N/D · nenhuma venda registrada nesta moeda.</p>}
 {sales.filter(x=>x.currency===currency&&x.period===month).length>0&&<div className={styles.commercialTable}><table><caption>Detalhes do mês selecionado</caption><thead><tr><th>Plano</th><th>Novas</th><th>Renovações</th><th>Base elegível</th><th>Pago</th><th>Estado</th></tr></thead><tbody>{sales.filter(x=>x.currency===currency&&x.period===month).map(x=><tr key={x.plan}><th>{planLabels[x.plan]}</th><td>{num(x.initial_sales)}</td><td>{num(x.renewals)}</td><td>{moneyMaybe(x.eligible_base_cents,currency)}</td><td>{moneyMaybe(x.paid_commission_cents,currency)}</td><td>{reviewLabels[x.review_state]}</td></tr>)}</tbody></table></div>}
 {!preview&&data&&<details className={styles.details}><summary>Registrar ou corrigir vendas do mês</summary><PortalForm action={reportSalesPerformance} label="Salvar vendas declaradas">
 <label>Mês<input name="period" type="month" defaultValue={period} max={metricMonth()} required/></label><label>Moeda<select name="currency" defaultValue={currency}><option>BRL</option><option>USD</option></select></label><label>Plano<select name="plan">{Object.entries(planLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <div className={styles.statgrid}><label>Vendas iniciais<input name="initial" type="number" min="0" max="1000000" step="1" required/></label><label>Renovações<input name="renewals" type="number" min="0" max="1000000" step="1" required/></label><label>Base elegível (moeda acima)<input name="base" inputMode="decimal" placeholder="Ex.: 300,00"/></label><label>Comissão já recebida (moeda acima)<input name="paid" inputMode="decimal" placeholder="Ex.: 120,00"/></label></div>
 <small>Preencha somente números de demonstrativos de vendas atribuídas. Valores em branco ficam N/D. Não informe nomes de clientes, tokens ou dados bancários. Este formulário não autoriza pagamento nem altera o checkout.</small>
 </PortalForm></details>}
 </div>
 </div>
}
export function CommissionCalculator(){
 const [currency,setCurrency]=useState<"BRL"|"USD">("USD"),[plan,setPlan]=useState(0),[newSales,setNewSales]=useState(10),[retention,setRetention]=useState(80),[cycles,setCycles]=useState(0),[rate,setRate]=useState(40),[basePercent,setBasePercent]=useState(100);
 const p=ELITE_PLANS[plan]??ELITE_PLANS[0], price=currency==="USD"?p.usdCents:p.brlCents, value=Math.round(price*basePercent/100);
 const commission=(n:number)=>illustrativeCommission(value,n,rate*100);
 const scenario=useMemo(()=>scenarioCohorts(p.months,newSales,retention,cycles),[p.months,newSales,retention,cycles]);
 return <div className={styles.card}><h3>Calculadora de projeções Elite</h3><p>O cenário começa em 40% de comissão e base integral do plano. Ajuste os percentuais conforme a hipótese. Não altera regras ou contratos; renovações começam em zero até confirmar a elegibilidade.</p>
 <div className={styles.statgrid}><label className={styles.metricLabel}>Moeda<select value={currency} onChange={e=>setCurrency(e.target.value as "BRL"|"USD")}><option>USD</option><option>BRL</option></select></label><label className={styles.metricLabel}>Plano<select value={plan} onChange={e=>setPlan(Number(e.target.value))}>{ELITE_PLANS.map((x,i)=><option key={x.months} value={i}>{x.label}</option>)}</select></label><label className={styles.metricLabel}>Novas vendas por mês<input type="number" min="0" max="100000" value={newSales} onChange={e=>setNewSales(Math.min(100000,Math.max(0,Math.trunc(Number(e.target.value)||0))))}/></label><label className={styles.metricLabel}>Retenção em cada ciclo (%)<input type="number" min="0" max="100" value={retention} onChange={e=>setRetention(Math.min(100,Math.max(0,Math.trunc(Number(e.target.value)||0))))}/></label><label className={styles.metricLabel}>Comissão hipotética (%)<input type="number" min="0" max="100" value={rate} onChange={e=>setRate(Math.min(100,Math.max(0,Math.trunc(Number(e.target.value)||0))))}/></label><label className={styles.metricLabel}>Parcela elegível do preço (%)<input type="number" min="0" max="100" value={basePercent} onChange={e=>setBasePercent(Math.min(100,Math.max(0,Math.trunc(Number(e.target.value)||0))))}/></label><label className={styles.metricLabel}>Renovações elegíveis (hipótese)<select value={cycles} onChange={e=>setCycles(Number(e.target.value))}>{[0,1,2,3].map(n=><option key={n}>{n}</option>)}</select></label></div>
 <div className={styles.statgrid}><div className={styles.card}><span className={styles.eyebrow}>Por venda</span><div className={styles.stat}>{money(commission(1),currency)}</div></div><div className={styles.card}><span className={styles.eyebrow}>12 meses · novas</span><div className={styles.stat}>{money(commission(scenario.annual.first),currency)}</div><small>{num(scenario.annual.first)} compras</small></div><div className={styles.card}><span className={styles.eyebrow}>12 meses · renovações</span><div className={styles.stat}>{money(commission(scenario.annual.renewed),currency)}</div><small>{num(scenario.annual.renewed)} cobranças</small></div><div className={styles.card}><span className={styles.eyebrow}>Total ilustrativo</span><div className={styles.stat}>{money(commission(scenario.annual.total),currency)}</div></div></div>
 <div className={styles.commercialTable}><table><caption>Projeção mensal da coorte com base elegível e comissão hipotéticas</caption><thead><tr><th>Mês</th><th>Novas</th><th>Renovações</th><th>Comissão ilustrativa</th></tr></thead><tbody>{scenario.monthly.map((m,i)=><tr key={i}><th>{i+1}</th><td>{num(m.initial)}</td><td>{num(m.renewed)}</td><td>{money(commission(m.initial+m.renewed),currency)}</td></tr>)}</tbody></table></div>
 <p className={styles.notice}>Os preços são referências do site em 26/12/2026 (Brasil: 19/12). Confira o checkout. A elegibilidade de renovação, a base efetivamente liquidada e o contrato definem a comissão real.</p></div>
}
