import type { AffiliateWorkspace,AffiliateTicket,AffiliateNetwork } from "./server";
import journey from "./journey.json";
import type {PortalConfig} from "./privateMaterials";
import { affiliateSignOut, openAffiliateTicket, submitAffiliateStep, saveAffiliateNetwork } from "./actions";
import { CopyPrompt,PortalForm } from "./PortalControls";
import styles from "./portal.module.css";
import {EliteCommercial} from "./EliteCommercial";
import {PerformanceDashboard,CommissionCalculator} from "./PerformanceDashboard";
import {salesPeriod,type Performance} from "./performance";
import {money} from "./eliteCommercial";

const labels:Record<string,string>={open:"Aberto",triage:"Em triagem",waiting_affiliate:"Aguardando afiliado",resolved:"Resolvido"};
const quickLinks=[
 ["Programa oficial","https://www.varejoinvestidor.com/partners"],["Afiliação Lastlink Elite","https://lastlink.com/p/CE761BB8E/affiliate"],
 ["Facebook Página","https://www.facebook.com/pages/create"],["X","https://x.com/"],
 ["Instagram","https://www.instagram.com/"],["Threads","https://www.threads.com/"],
 ["YouTube Studio","https://studio.youtube.com/"],["Cadastro Binance • 453580362","https://www.binance.com/register?ref=453580362"],
 ["n8n, planos e limites","https://n8n.io/pricing/"],["Documentação n8n","https://docs.n8n.io/"],
 ["Select","https://www.varejoinvestidor.com/select"],["Private","https://www.varejoinvestidor.com/private"],
];
export function AffiliateWorkspaceView({workspace,tickets,networks=null,preview=false,config=null,performance=null}:{workspace:AffiliateWorkspace|null;tickets:AffiliateTicket[]|null;networks?:AffiliateNetwork[]|null;preview?:boolean;config?:PortalConfig|null;performance?:Performance|null}){
 const steps=journey.onboarding_steps;
 const records=new Map(workspace?.steps.map(s=>[s.step_id,s])??[]);
 const verified=steps.filter(s=>records.get(s.id)?.verified_at).length;
 const required=steps.filter(s=>s.required), requiredVerified=required.filter(s=>records.get(s.id)?.verified_at).length;
 const pendingRequired=required.some(s=>!records.get(s.id)?.verified_at);
 const eligible=steps.filter(s=>!records.get(s.id)?.submitted_at&&!records.get(s.id)?.verified_at&&s.depends_on.every(dep=>records.get(dep)?.verified_at));
 const unlocked=workspace?.kit_released===true;
 const prompts=(unlocked||preview)?config?.prompts??[]:[];
 const currentMonth=new Date().toISOString().slice(0,7)+"-01";
 const verifiedCommissions=(["BRL","USD"] as const).map(currency=>({currency,paid:salesPeriod(performance?.sales??[],currentMonth,currency,"verified")?.paid}));
 return <div className={styles.frame} lang="pt-BR"><main className={styles.container}>
 <header className={styles.top}><div><span className={styles.eyebrow}>Varejo Investidor · Partners</span><h3 style={{margin:"4px 0"}}>Minha operação</h3></div>
 {preview?<span className={styles.badge}>Prévia de revisão · sem dados reais</span>:<form action={affiliateSignOut}><button type="submit" className={styles.secondary}>Sair</button></form>}</header>
 <div className={styles.hero}><div><span className={styles.eyebrow}>Você não começa do zero</span><h1>{workspace?("Olá, "+workspace.name):"Sua estrutura de implantação"}</h1>
 <p>Construa sua própria audiência com a metodologia, produtos, ferramentas e estrutura desenvolvidos desde 2018. Os dados da sua conta não são compartilhados com outros afiliados.</p></div><img src="/characters/partners-trio-formal.webp" alt="Formiga, Lobo e Harpia" /></div>
 <nav className={styles.nav} aria-label="Navegação do afiliado">{journey.navigation.map(x=><a key={x.id} href={"#"+x.id}>{x.label}</a>)}<a href="#performance">Desempenho</a><a href="#calculator">Calculadora</a></nav>
 <section id="overview" className={styles.section}><h2>Visão geral</h2>
 <div className={styles.statgrid}><div className={styles.card}><span className={styles.eyebrow}>Implantação</span><div className={styles.stat}>{preview?"N/D":requiredVerified+"/"+required.length}</div><p>Etapas obrigatórias verificadas pela equipe.</p></div>
 <div className={styles.card}><span className={styles.eyebrow}>Função</span><div className={styles.stat}>Afiliado</div><p>Não se confunde com maturidade ou promoção.</p></div>
 <div className={styles.card}><span className={styles.eyebrow}>Comissões recebidas verificadas neste mês</span>{verifiedCommissions.map(v=><div key={v.currency} className={styles.stat}>{v.currency}: {v.paid==null?"N/D":money(v.paid,v.currency)}</div>)}<p>Somente registros revisados; cobertura pode ser parcial. Não é receita automática.</p></div></div>
 {!preview&&<><p>{!pendingRequired?"Implantação obrigatória concluída. Etapas opcionais permanecem disponíveis.":eligible.length?"Próxima etapa disponível: "+(eligible.find(s=>s.required)??eligible[0]).label:"Acompanhe as etapas em revisão."}</p><progress className={styles.progress} aria-label="Etapas verificadas" max={required.length} value={requiredVerified}/></>}
 </section>
 <section id="journey" className={styles.section}><h2>Começar e implantar</h2><p>Acompanhe 11 etapas obrigatórias e 3 opcionais. Ao marcar concluído você solicita revisão; isso não equivale a aprovação. As etapas desbloqueiam conforme evidências forem validadas.</p>
 <div className={styles.statgrid}>
 <div className={styles.card}><span className={styles.eyebrow}>Etapas concluídas</span><div className={styles.stat}>{preview?"N/D":verified+"/14"}</div><small>Verificadas pela direção</small></div>
 <div className={styles.card}><span className={styles.eyebrow}>Em revisão</span><div className={styles.stat}>{preview?"N/D":steps.filter(s=>records.get(s.id)?.submitted_at&&!records.get(s.id)?.verified_at).length}</div><small>Enviadas pelo afiliado</small></div>
 <div className={styles.card}><span className={styles.eyebrow}>Disponíveis</span><div className={styles.stat}>{preview?"N/D":eligible.length}</div><small>Pré-requisitos cumpridos</small></div>
 </div>
 <ol className={styles.steps}>{steps.map((s,i)=>{const rec=records.get(s.id),canSubmit=!preview&&!!workspace&&!rec?.submitted_at&&!rec?.verified_at&&s.depends_on.every(dep=>records.get(dep)?.verified_at);
 return <li key={s.id} className={styles.step}><span className={styles.num} aria-label={rec?.verified_at?"Etapa concluída":"Etapa "+(i+1)}>{rec?.verified_at?"✓":i+1}</span><div><h3>{s.label} {!s.required&&<small className={styles.muted}>(opcional)</small>}</h3><p>{s.help}</p><p className={styles.muted}><b>Como comprovar:</b> {s.done_when}</p><p className={styles.muted}>Responsável: {s.owner} · Revisão: {s.reviewer}</p></div><div>
 <span className={styles.badge}>{rec?.verified_at?"Verificado":rec?.submitted_at?"Em revisão":preview?"Exemplo":canSubmit?"Disponível":"Aguardando"}</span>
 {canSubmit&&<PortalForm action={submitAffiliateStep} label="Solicitar revisão"><input type="hidden" name="step_id" value={s.id}/></PortalForm>}
 </div></li>})}</ol></section>
 <section id="accounts" className={styles.section}><h2>Minhas redes e links</h2><p>Primeiro Facebook e X, depois as demais redes. Por último, canais próprios gratuitos de WhatsApp. Não crie conta com a identidade do fundador. Não compartilhe credenciais.</p>
 <div className={styles.links}>{quickLinks.map(([title,url])=><a key={url} href={url} target="_blank" rel="noopener noreferrer">{title} ↗</a>)}</div>
 {!preview&&workspace&&<PortalForm action={saveAffiliateNetwork} label="Salvar perfil declarado"><label>Rede<select name="network">{["facebook","x","instagram","threads","youtube","binance","whatsapp_formiga","whatsapp_lobo"].map(n=><option key={n} value={n}>{n}</option>)}</select></label><label>URL pública do perfil ou canal (sem parâmetros)<input name="public_url" type="url" maxLength={240} required placeholder="https://…"/></label></PortalForm>}
 {networks===null?<p className={styles.muted}>Perfis: N/D.</p>:networks.length===0?<p>Nenhum perfil declarado.</p>:<div className={styles.links}>{networks.map(n=><a target="_blank" rel="noopener noreferrer" key={n.network} href={n.public_url}>{n.network} · declarado ↗</a>)}</div>}
 <p className={styles.notice}>O convite Lastlink não é seu link pessoal de venda. Atribuição individual deve ser verificada no seu painel. O código Binance é 453580362.</p>
 </section>
 <section id="content" className={styles.section}><h2>Produção, acervo e prompts</h2><p>Use conteúdo original, pesquisa verificável e materiais liberados. Não use material privado do Elite, sinais, dados de membros ou retrato de terceiros. Preserve divulgações obrigatórias.</p>
 {unlocked?<div className={styles.links}><a href="/afiliado/materiais/implantacao">Baixar Manual de Implantação (PDF)</a><a href="/afiliado/materiais/jornada">Baixar Jornada e carreira (PDF)</a></div>:<p className={styles.notice}>{preview?"Prévia: downloads e prompts serão liberados após aprovação interna da versão.":"Materiais aguardam liberação interna. As etapas e links básicos continuam disponíveis."}</p>}
 {(unlocked||preview)&&!config&&<p>Configuração privada dos prompts ainda não provisionada.</p>}
 {(unlocked||preview)&&prompts.slice(0,5).map(p=><details className={styles.details} key={p.id}><summary>{p.id}. {p.title}</summary><pre className={styles.prompt}>{p.text}</pre><CopyPrompt value={p.text}/></details>)}</section>
 <section id="automation" className={styles.section}><h2>Automação e testes</h2><p>Kit n8n de homologação: seis workflows inativos, 19 testes sintéticos locais. Importação e execução numa instância n8n real ainda não verificadas. Nenhuma publicação real, credencial ou endpoint de produção foi incluído.</p>
 {unlocked&&<div className={styles.links}><a href="/afiliado/materiais/n8n-homologacao">Baixar ZIP n8n de homologação</a></div>}
 {(unlocked||preview)&&prompts.slice(5).map(p=><details className={styles.details} key={p.id}><summary>{p.id}. {p.title}</summary><pre className={styles.prompt}>{p.text}</pre><CopyPrompt value={p.text}/></details>)}
 <p className={styles.notice}>Não ativar publicação antes da homologação de conta, rota, cotas e recibos. Não copiar credenciais do Varejo.</p></section>
 <section id="performance" className={styles.section}><h2>Desempenho da operação</h2><PerformanceDashboard data={performance} networks={networks} preview={preview}/></section>
 <section id="calculator" className={styles.section}><h2>Calculadora comercial</h2><CommissionCalculator/></section>
 <section id="sales" className={styles.section}><h2>Vendas e comissões</h2><EliteCommercial/><p>O cenário de referência do Elite usa 40% sobre vendas elegíveis atribuídas. Confirme a regra e a base de cada plano no contrato antes de divulgar. A comissão não equivale ao faturamento; Select e Private têm condições próprias e dependem de anexo e liberação. Select não tem comissão de líder. Não há promessa de renda.</p>
<p className={styles.muted}>Consulte o desempenho mensal acima. Não há integração financeira automática; dados declarados e verificados permanecem separados.</p></section>
 <section id="career" className={styles.section}><h2>Carreira e liderança</h2><p>Os mascotes indicam modalidades do Partners; não são níveis da Formação. A evolução depende da avaliação de contribuição, qualidade, contrato e autorização formal.</p>
 <div className={styles.statgrid}>{journey.role_model.map((r,i)=><div className={styles.card} key={r.role_id}><img src={["/characters/partners-etapa-formiga.webp","/characters/partners-etapa-lobo.webp","/characters/partners-etapa-harpia.webp"][i]} alt="" style={{width:"100%",height:100,objectFit:"contain"}}/><h3>{r.name}</h3><p>{r.scope}</p><p>{r.grant}</p></div>)}</div>
 <h3>Marcos de maturidade da operação</h3><ul>{journey.maturity_model.map(m=><li key={m.id}><b>{m.label}:</b> {m.criteria}</li>)}</ul></section>
 <section id="support" className={styles.section}><h2>Suporte</h2><p>Abra um chamado privado, sem senhas, tokens, documentos, dados de clientes, prints de ordens ou dados bancários. Em suspeita de acesso indevido, pause a rota e procure a equipe.</p>
 {unlocked&&config?.groupUrl?<a href={config.groupUrl} target="_blank" rel="noopener noreferrer">Grupo oficial de afiliados do seu idioma ↗</a>:<p>O convite é disponibilizado após liberação do kit e confirmação do grupo no seu idioma.</p>}
 {!preview&&workspace&&<PortalForm action={openAffiliateTicket} label="Abrir chamado">
 <label>Categoria<select name="category">{["cadastro","conteudo","integracao","recibo","comercial","seguranca","outro"].map(x=><option key={x} value={x}>{x}</option>)}</select></label>
 <label>Resumo do problema (sem dados privados)<textarea name="summary" required minLength={10} maxLength={400} rows={3}/></label>
 <label><span><input type="checkbox" name="no_secrets" value="yes" required/> Confirmo que não inclui segredos nem dados financeiros ou pessoais de terceiros.</span></label>
 </PortalForm>}
 {tickets===null?<p className={styles.muted}>Chamados: N/D.</p>:tickets.length===0?<p>Nenhum chamado cadastrado.</p>:tickets.map(t=><article className={styles.card} key={t.id}><span className={styles.badge}>{labels[t.state]||"N/D"}</span><h3>{t.category}</h3><p>{t.summary}</p><p className={styles.muted}>{new Date(t.created_at).toLocaleDateString("pt-BR")}</p></article>)}
 </section>
 <footer className={styles.muted} style={{paddingTop:22}}>Varejo Investidor Partners · Implantação v1 · Dados individuais privados.</footer>
 </main></div>
}
