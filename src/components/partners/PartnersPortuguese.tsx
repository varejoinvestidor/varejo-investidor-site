"use client";
import Image from "next/image";
import {SiteChrome,SupportFooter,useSiteLocale} from "../SiteSections";
import {PartnerEditorialVisuals} from "./PartnerEditorialVisuals";
import {PartnersFeatureArt} from "./PartnersFeatureArt";
import {CommercialDonut,CommercialSimulator,PartnerFaq} from "./CommercialTools";
import {ELITE_PRICE_REFERENCE,ELITE_LASTLINK_REFERENCE_DATE_BR,eliteBrl} from "../../data/eliteLastlinkPricingPt";
import type {PartnersPublicSettings} from "../../partners/publicSettingsModel";

const button="vi-site-btn vi-site-btn-channel inline-flex min-h-12 items-center justify-center rounded-md border px-4 py-3 text-center text-sm font-bold";
const ghost="vi-site-btn vi-site-btn-secondary inline-flex min-h-12 items-center justify-center rounded-md border px-4 py-3 text-center text-sm font-bold";
const section="border-t border-white/10 px-5 py-12 md:px-8 md:py-16 scroll-mt-24";
const wrap="mx-auto max-w-6xl min-w-0";
const card="min-w-0 rounded-lg border border-white/10 p-5";
const heading="font-serif text-3xl leading-tight md:text-4xl";
export function PartnersPortuguese({settings,groupUrl}:{settings:PartnersPublicSettings;groupUrl:string|null}){
 const {locale,t,changeLocale}=useSiteLocale();
 const contact=(message:string)=>{const url=new URL(t.support.link);url.searchParams.set("text",message);return url.toString();};
 const affiliateContact=contact("Olá! Quero solicitar meu cadastro como afiliado do Varejo Investidor.");
 const leaderContact=contact("Olá! Gostaria de conhecer os critérios para liderança no Varejo Investidor.");
 const economicContact=contact("Olá! Quero saber mais sobre a possibilidade de participação societária no Varejo Investidor.");
 const officeContact=contact("Olá! Gostaria de apresentar uma proposta de escritório do Varejo Investidor.");
 const analystContact=contact("Olá! Gostaria de conhecer os critérios para atuar como analista no Varejo Investidor.");
 const lastlink="https://lastlink.com/p/CE761BB8E/affiliate";
 const rates=settings;
 const faq=[
 {q:"O que é o Partners?",a:"É um programa para desenvolver seu próprio negócio de conteúdo e distribuição de produtos do Varejo Investidor. Você recebe orientação, estrutura e materiais aprovados, mas é responsável pelas suas redes e pelo relacionamento com sua audiência."},
 {q:"Preciso ter experiência ou muitos seguidores?",a:"Não existe número mínimo universal de seguidores para manifestar interesse. Você começa pela sua operação. A equipe avalia o perfil, o país e o produto. Produzir análises ou sinais exige avaliação profissional e autorizações próprias."},
 {q:"Como começo?",a:"Afilie-se ao Elite Brasil na Lastlink e solicite cadastro à nossa equipe. Após aprovação, entre no portal com seu e-mail. O checklist orienta os próximos passos e os materiais são liberados separadamente."},
 {q:"É preciso pagar para começar?",a:"A página não exige pagamento para manifestar interesse. Ferramentas ou serviços que você contratar para sua operação têm custos próprios. Avalie sua necessidade antes de contratar."},
 {q:"O que acontece quando faço uma venda?",a:`A referência de divisão comercial proposta para o programa Elite é ${rates.affiliate}% para o afiliado, ${rates.leader}% para a liderança elegível e ${rates.house}% para o Varejo. O cálculo depende da venda atribuída, da base elegível, das taxas, estornos e do contrato. A inscrição em canal não gera comissão.`},
 {q:"O cupom identifica minha venda?",a:"Não. O link pessoal identifica a indicação, conforme a regra de atribuição da plataforma. O cupom apenas aplica desconto. Confira o painel Lastlink ou a fonte aprovada antes de afirmar que recebeu comissão."},
 {q:"Recebo comissão nas renovações?",a:"Quando a renovação é elegível pelas regras do plano, contrato e plataforma. A calculadora do portal faz projeções ilustrativas; o demonstrativo financeiro confirma o valor recebido."},
 {q:"Posso monetizar minhas redes?",a:"Sim, quando cada conta atende aos critérios da plataforma. Facebook, X, YouTube e Binance Square têm programas próprios, sujeitos a aprovação, país e regras vigentes. A receita de uma rede não é garantida pelo Varejo."},
 {q:"O Varejo entrega clientes prontos?",a:"Não. Você desenvolve sua própria audiência. A estrutura ajuda com produtos, metodologia, modelos e orientação; não fornece lista de clientes nem garante vendas."},
 {q:"Elite e Formação são a mesma coisa?",a:"Não. Elite oferece sinais, análises e aulas sobre o seu operacional. Formação é educação estruturada nos níveis Formiga, Lobo e Harpia e é adquirida separadamente."},
 {q:"Como acesso os materiais e o painel?",a:"Depois da aprovação do cadastro, faça login com seu e-mail. A equipe libera o kit individualmente. O grupo público de WhatsApp não concede acesso ao portal, aos materiais privados ou ao Elite."},
 {q:"Como posso me tornar líder, sócio ou analista?",a:"A evolução depende de desempenho real, avaliação formal, capacidade, contrato e autorização adequada. Não é automática nem remunera o simples recrutamento de novos afiliados."},
 ];
 // The rewritten PT FAQ covers the core journey; preserve additional published
 // questions only after editorial review, avoiding duplicate or conflicting legacy answers.
 return <div className="partners-page min-h-screen bg-ink text-paper">
 <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale}/>
 <main className="page-content">
 <section className="px-5 pb-12 pt-28 md:px-8 md:pt-36">
 <div className={wrap+" grid items-center gap-8 lg:grid-cols-2"}>
 <div><p className="text-xs font-bold uppercase tracking-[.18em] text-paper/65">Varejo Investidor Partners · desde 2018</p>
 <h1 className="mt-4 font-serif text-4xl leading-tight md:text-6xl">{settings.heroTitle||"Comece seu negócio com uma estrutura pronta."}</h1>
 <p className="mt-5 text-lg leading-8 text-paper/80">{settings.heroSubtitle||"Seja um afiliado do Varejo Investidor. Crie conteúdo, desenvolva seu público e receba comissões por vendas válidas feitas pelo seu link, sem precisar criar produtos ou tecnologia do zero."}</p>
 <p className="mt-3 text-sm leading-6 text-paper/70">Uma marca com oito anos de trajetória, metodologia, produtos, materiais e orientação para você construir sua própria operação.</p>
 <div className="mt-6 flex flex-wrap gap-3"><a className={button} href="#afiliar-elite">Quero começar</a>{groupUrl&&<a className={ghost} href={groupUrl} target="_blank" rel="noopener noreferrer">Grupo de afiliados</a>}<a className={ghost} href="/afiliado/login">Já sou afiliado</a></div>
 </div><PartnerEditorialVisuals locale="pt" area="hero"/></div>
 </section>
 <section id="ecossistema" className={section}><div className={wrap}>
 <h2 className={heading}>O que você recebe e o que você faz</h2>
 <div className="mt-6 grid gap-4 md:grid-cols-2"><article className={card}><h3 className="font-serif text-2xl">Nós oferecemos a estrutura</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-paper/80"><li>Marca, metodologia e produtos desenvolvidos desde 2018.</li><li>Manual, modelos de conteúdo e materiais aprovados.</li><li>Portal com 14 etapas, gráficos, redes, vendas, calculadora e suporte.</li><li>Orientação para configurar suas ferramentas e rotas de publicação.</li></ul></article>
 <article className={card}><h3 className="font-serif text-2xl">Você constrói sua audiência</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-paper/80"><li>Cria suas próprias redes e canais gratuitos.</li><li>Publica conteúdo autoral, confiável e adequado ao público.</li><li>Apresenta produtos autorizados usando seu link individual.</li><li>Registra seus resultados e ajusta a operação com a equipe.</li></ul></article></div>
 </div></section>
 <section id="afiliar-elite" className={section}><div className={wrap}>
 <h2 className={heading}>Como começar, passo a passo</h2><p className="mt-3 text-paper/75">O primeiro passo é a afiliação ao Elite Brasil. Depois, nossa equipe acompanha sua implantação.</p>
 <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
 {[
 ["1. Afilie-se na Lastlink","Abra o convite oficial, crie ou acesse sua conta, aceite os termos e configure onde receber a comissão. Copie seu link pessoal de venda.",lastlink,"Afiliação Elite"],
 ["2. Solicite seu cadastro","Fale com a equipe. Após aprovação, acesse o portal pelo e-mail cadastrado. A liberação do manual e do kit é individual.",affiliateContact,"Solicitar cadastro"],
 ["3. Crie suas redes","Comece pelo Facebook e X. Depois, configure Instagram, Threads, YouTube e Binance Square conforme sua estratégia.",null,null],
 ["4. Crie seus canais WhatsApp","Por último, configure seus canais gratuitos. Use o checklist, teste a publicação e acompanhe seguidores, vendas e comissões.",null,null]
 ].map(([title,body,url,label])=><li key={title} className={card}><h3 className="font-serif text-xl">{title}</h3><p className="mt-3 text-sm leading-6 text-paper/75">{body}</p>{url&&<a href={url} className={button+" mt-4 w-full"}>{label}</a>}</li>)}</ol>
 <div className="mt-6 rounded-lg border border-white/10 p-5"><h3 className="font-serif text-xl">Conheça outros afiliados</h3><p className="mt-2 text-sm text-paper/75">O grupo oficial em português é um espaço para orientações e dúvidas. Entrar não significa aprovação no portal, contratação ou recebimento de comissão.</p>
 {groupUrl&&<a id="grupo-afiliados-pt" href={groupUrl} target="_blank" rel="noopener noreferrer" className={button+" mt-4"}>Entrar no grupo de afiliados · WhatsApp</a>}
 <p className="mt-3 text-xs leading-5 text-paper/65">Seu número pode ficar visível no WhatsApp. Não compartilhe senhas, dados de clientes ou materiais privados.</p><a className={ghost+" mt-4"} href="/afiliado/login">Acessar meu portal</a></div></div></section>
 <section id="receitas" className={section}><div className={wrap}><h2 className={heading}>Seis formas de gerar receita</h2><p className="mt-3 text-paper/75">Você pode desenvolver diferentes fontes, cada uma com suas próprias condições. Nenhuma é garantida.</p>
 <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
 {[
 ["Produtos Varejo Investidor",`Comissão por venda elegível do Elite atribuída ao link pessoal. Referência do novo programa: ${rates.affiliate}%, sujeita ao contrato. Afiliações anteriores e outros produtos podem seguir condições diferentes.`],
 ["Facebook","Monetização dos conteúdos originais da sua página, se aprovada pela Meta."],
 ["X","Monetização de criador, quando o perfil atende às regras e condições do programa."],
 ["YouTube","Anúncios e outros recursos de monetização quando o canal é aprovado."],
 ["Binance Square","Programas de criador da plataforma, conforme elegibilidade e regras. Abra a conta com o link informado no portal."],
 ["IB de corretora","Indicação comercial de clientes. A proposta pode chegar a 50% de spreads e taxas elegíveis, conforme o contrato da corretora, país e autorizações."]
 ].map(([title,body])=><article key={title} className={card}><h3 className="font-serif text-xl">{title}</h3><p className="mt-2 text-sm leading-6 text-paper/75">{body}</p></article>)}</div><p className="mt-4 text-xs leading-6 text-paper/65">A receita depende de vendas reais, condições dos programas, custos, elegibilidade e resultados comprovados. Não há salário ou renda garantida.</p></div></section>
 <section id="comissao" className={section}><div className={wrap}><h2 className={heading}>Entenda a comissão do Elite</h2>
 <p className="mt-3 text-paper/75">Seu cliente escolhe um plano. Se a compra for atribuída ao seu link e cumprir as condições do acordo, você recebe a comissão sobre a base elegível. O cupom dá desconto, mas não identifica quem indicou.</p>
 <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{ELITE_PRICE_REFERENCE.map(p=><article key={p.months} className={card}><h3 className="font-serif text-xl">{p.periodPt}</h3><p className="mt-2 text-2xl font-semibold">{eliteBrl(p.totalBrlCents)}</p><p className="mt-2 text-sm text-paper/75">Exemplo à referência de {rates.affiliate}%: {eliteBrl(Math.round(p.totalBrlCents*rates.affiliate/100))}, se todo o preço for elegível.</p></article>)}</div>
 <p className="mt-3 text-xs leading-6 text-paper/65">Referência de preço Brasil sem cupom: {ELITE_LASTLINK_REFERENCE_DATE_BR}. Confira o checkout, a base líquida, as condições do plano, taxas, estornos e renovações. A tabela é ilustrativa.</p>
 <div className="mt-6 grid items-center gap-4 md:grid-cols-[15rem_1fr]"><CommercialDonut affiliate={rates.affiliate} leader={rates.leader} house={rates.house}/><div><h3 className="font-serif text-xl">Como se divide uma venda elegível do Elite</h3><p className="mt-2 text-paper/75">Afiliado: {rates.affiliate}% · Líder habilitado: {rates.leader}% · Varejo Investidor: {rates.house}%. A divisão é referência dos novos acordos aprovados. Vínculos anteriores podem ter percentuais diferentes e permanecem conforme o contrato. Não é uma regra geral para Select, Private ou outros produtos.</p><p className="mt-2 text-sm text-paper/75">Exemplo: se a base elegível for R$ 1.000, a parcela de referência do afiliado seria {eliteBrl(Math.round(100000*rates.affiliate/100))}. O portal permite calcular cenários por plano, vendas e renovações.</p></div></div>
 <CommercialSimulator locale="pt" affiliate={rates.affiliate} leader={rates.leader} house={rates.house} title="Simule sua receita comercial" disclaimer="Exemplo hipotético com base elegível recorrente. Não representa previsão, pagamento ou garantia de ganho. Custos, taxas e condições comerciais podem alterar o resultado."/>
 </div></section>
 <section id="produtos" className={section}><div className={wrap}><h2 className={heading}>O que você pode apresentar ao seu público</h2><div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
 {[
 ["Elite","Sinais, análises e aulas sobre o operacional do Elite, por assinatura.","/sinais"],
 ["Formação","Educação para investidores em três níveis. É um produto separado da assinatura Elite.","/educacao"],
 ["Select","Serviço de gestão conforme elegibilidade, condições, riscos e contrato. A referência de comissão do afiliado é 30% do excedente elegível, sem comissão de líder.","/select"],
 ["Private","Atendimento patrimonial individual, sujeito a elegibilidade e regras próprias de comissão e contratação.","/private"],
 ["Mentoria e consultoria","Serviços especializados com escopo e condições individuais. A divulgação depende de autorização comercial.","/servicos"]
 ].map(([name,body,url])=><article key={name} className={card}><h3 className="font-serif text-xl">{name}</h3><p className="mt-2 text-sm leading-6 text-paper/75">{body}</p><a className="mt-3 inline-block text-sm font-semibold underline" href={url}>Conhecer {name}</a></article>)}</div><p className="mt-4 text-xs text-paper/65">Não ofereça produtos fora do seu escopo aprovado. Serviços financeiros podem exigir autorização profissional e regulatória.</p></div></section>
 <section id="ferramentas" className={section}><div className={wrap+" grid items-center gap-6 lg:grid-cols-2"}><div><h2 className={heading}>Seu painel guia a operação</h2><p className="mt-3 text-paper/75">Depois da aprovação, você acompanha as 14 etapas, registra suas redes e resultados, consulta gráficos de crescimento, apresenta vendas, calcula cenários e abre chamados. Os registros declarados são revisados pela equipe.</p>
 <h3 className="mt-5 font-serif text-xl">Ferramentas e custos</h3><p className="mt-2 text-sm text-paper/75">ChatGPT Plus, X Premium, Meta Business Suite, Muse e n8n são opções de trabalho. Preços, limites e necessidade variam. Você pode começar pelas ferramentas disponíveis e validar sua operação antes de contratar ou automatizar.</p><a href="/afiliado/login" className={button+" mt-5"}>Entrar no portal</a></div><PartnerEditorialVisuals locale="pt" area="affiliate"/></div></section>
 <section id="carreira" className={section}><div className={wrap}><h2 className={heading}>Como você pode evoluir</h2><p className="mt-3 text-paper/75">Todos começam desenvolvendo sua operação. O crescimento pode abrir novas responsabilidades, mediante avaliação e acordo.</p><div className="mt-6 grid gap-4 lg:grid-cols-3">
 {[
 ["Formiga · Afiliado","Constrói a própria audiência e divulga produtos autorizados.","/characters/partners-etapa-formiga.webp",affiliateContact,"Começar como afiliado"],
 ["Lobo · Líder","Pode coordenar uma equipe de afiliados, com responsabilidade por resultados e qualidade.","/characters/lobo-xilo-partner-wolf.webp",leaderContact,"Conhecer os critérios"],
 ["Harpia · Sócio","Pode ser considerado para participação empresarial em processo separado, sujeito a avaliação jurídica e contratual.","/characters/partners-etapa-harpia.webp",economicContact,"Manifestar interesse"]
 ].map(([title,body,src,url,label])=><article key={title} className={card}><Image src={src} alt="" width={540} height={480} className="mx-auto h-44 w-auto object-contain" loading="lazy"/><h3 className="mt-3 font-serif text-xl">{title}</h3><p className="mt-2 text-sm leading-6 text-paper/75">{body}</p><a className={ghost+" mt-4"} href={url}>{label}</a></article>)}</div>
 {settings.equitySection&&<div id="estrutura" className={card+" mt-6"}><h3 className="font-serif text-xl">Participação societária, separada das vendas</h3><p className="mt-2 text-sm leading-6 text-paper/75">A estrutura prevê sociedade independente com participação de {settings.equity}% no capital do Varejo Investidor. Isso não representa comissão, remuneração automática, oferta pública ou divisão do faturamento. Quantidade e percentuais individuais dependem de instrumento jurídico; contato não implica aporte.</p></div>}
 <div className="mt-6 grid gap-4 md:grid-cols-2"><article className={card}><h3 className="font-serif text-xl">Escritório físico</h3><p className="mt-2 text-sm text-paper/75">Líderes podem apresentar projetos de expansão local e internacional. A existência de um projeto não significa escritório em operação.</p><a href={officeContact} className="mt-3 inline-block underline">Apresentar projeto</a></article><article className={card}><h3 className="font-serif text-xl">Analista e Research Desk</h3><p className="mt-2 text-sm text-paper/75">Profissionais qualificados podem ser avaliados para elaborar análises e sinais, dentro dos requisitos, autorizações e responsabilidades específicos.</p><a href={analystContact} className="mt-3 inline-block underline">Conhecer os critérios</a></article></div>
 <article className={card+" mt-5"}><h3 className="font-serif text-xl">Reconhecimento e experiências</h3><p className="mt-2 text-sm leading-6 text-paper/75">Contribuições e desempenho podem ser avaliados para programas de reconhecimento. Eventuais experiências de Fórmula 1 e acesso aos boxes da McLaren por parceria com corretoras dependem de convite, regulamento, elegibilidade e disponibilidade. Não são benefícios garantidos.</p></article>
 <p className="mt-5 text-xs text-paper/65">O Varejo atua com uma visão internacional. O site oferece 24 idiomas, o que não significa que todos os produtos ou mercados estejam autorizados em cada país.</p>
 </div></section>
 <PartnerFaq title="Perguntas frequentes" items={[...faq.map(q=>settings.faq.find(x=>x.q.trim().toLowerCase()===q.q.toLowerCase())??q),...settings.faq.filter(x=>!faq.some(q=>q.q.toLowerCase()===x.q.trim().toLowerCase()))]}/>
 <section id="formularios" className={section}><div className={wrap+" grid items-center gap-8 lg:grid-cols-2"}><div><h2 className={heading}>Você não precisa começar sozinho.</h2><p className="mt-3 text-paper/75">Afilie-se, conheça a estrutura e converse com nossa equipe para saber qual é o próximo passo.</p><div className="mt-5 flex flex-wrap gap-3"><a href={lastlink} className={button}>Afilie-se ao Elite</a><a href={affiliateContact} className={ghost}>Falar com a equipe</a>{groupUrl&&<a href={groupUrl} className={ghost} target="_blank" rel="noopener noreferrer">Grupo de afiliados</a>}</div><p className="mt-4 text-sm text-paper/75"><a href="/careers" className="underline">Trabalhe Conosco</a> · Vagas profissionais são distintas do programa de afiliados.</p></div><PartnersFeatureArt scene="closing"/></div></section>
 </main><SupportFooter locale={locale} t={t} onLocaleChange={changeLocale}/>
 </div>;
}
