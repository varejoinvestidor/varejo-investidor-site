import {ELITE_PLANS,illustrativeCommission,cohortYear,money} from "./eliteCommercial";
import styles from "./portal.module.css";
export function EliteCommercial(){
 return <div className={styles.card}>
 <h3>Elite: produto, venda e comissão</h3>
 <p>Assinatura de Research com sinais operacionais e análises no WhatsApp, entrada, alvo e stop e aulas gravadas sobre o operacional Elite. A Formação é um produto separado; o cliente decide e executa na própria conta, assumindo os riscos.</p>
 <p>Referências consultadas em 26/12/2026: Brasil via Lastlink (preços de 19/12, sem cupom), internacional via Stripe. Confirme o valor no <a href="https://www.varejoinvestidor.com/sinais" target="_blank" rel="noopener noreferrer">site oficial do Elite</a> e a atribuição aprovada no <a href="https://www.varejoinvestidor.com/partners" target="_blank" rel="noopener noreferrer">Partners</a>.</p>
 <div className={styles.statgrid}>{ELITE_PLANS.map(p=><article className={styles.card} key={p.months}><h4>{p.label}</h4><p>{money(p.usdCents,"USD")} · {money(p.brlCents,"BRL")}</p><p>40% da base integral hipotética: <b>{money(illustrativeCommission(p.usdCents,1),"USD")}</b> ou <b>{money(illustrativeCommission(p.brlCents,1),"BRL")}</b>.</p></article>)}</div>
 <h4>Quantidade de vendas: simulação em dólar</h4>
 <div className={styles.commercialTable}><table><caption>Comissão ilustrativa por vendas iniciais, base integral.</caption><thead><tr><th>Vendas</th>{ELITE_PLANS.map(p=><th key={p.months}>{p.label}</th>)}</tr></thead><tbody>{[10,25,50,100,250].map(n=><tr key={n}><th>{n}</th>{ELITE_PLANS.map(p=><td key={p.months}>{money(illustrativeCommission(p.usdCents,n),"USD")}</td>)}</tr>)}</tbody></table></div>
 <h4>Projeção de 12 meses: 10 novas vendas por mês</h4>
 <p>Hipótese de uma coorte de 10 pessoas: 8 na primeira renovação, 6 na segunda e 4 na terceira, nas datas correspondentes de cada plano. Considere somente renovações elegíveis contratualmente. Esses volumes são exemplos, não previsão.</p>
 <div className={styles.commercialTable}><table><caption>Cenários separados: 120 novas vendas em cada plano, não somar entre cenários.</caption><thead><tr><th>Plano</th><th>Iniciais</th><th>Renov.</th><th>Comissão anual ilustrativa</th></tr></thead><tbody>{ELITE_PLANS.map(p=>{const a=cohortYear(p.months);return <tr key={p.months}><th>{p.label}</th><td>{a.first}</td><td>{a.renewed}</td><td>{money(illustrativeCommission(p.usdCents,a.total),"USD")}</td></tr>})}</tbody></table></div>
 <p className={styles.notice}>O percentual é 40% da receita elegível atribuída e liquidada, não necessariamente 40% do preço de vitrine. Descontos, taxas, reembolsos e regras comerciais podem alterar o repasse. A regra oficial de duração e quantidade de renovações depende de contrato. Stripe internacional exige atribuição aprovada. Não há promessa de renda.</p>
 </div>;
}
