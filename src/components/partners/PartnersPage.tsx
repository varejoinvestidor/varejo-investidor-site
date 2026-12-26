"use client";

import Image from "next/image";
import { FinanceCardMark, type FinanceMark } from "../FinanceCardVisual";
import { EditorialCardIllustration, type CardIllustration } from "../EditorialCardIllustration";
import { SiteChrome, SupportFooter, useSiteLocale } from "../SiteSections";
import { LANGUAGE_CATALOG } from "../../i18n/languageCatalog";
import { isRtlLocale, SUPPORTED_LOCALES } from "../../i18n/locales";
import { commercialAuditLabels } from "../../data/commercialAuditLabels";
import { localizedPath } from "../../i18n/routing";
import { partnersCopyFor, type PartnerCategory } from "../../partners/copy";
import { portalCopy } from "../../partners/portalCopy";
import { DEFAULT_PARTNERS_PUBLIC, type PartnersPublicSettings } from "../../partners/publicSettingsModel";
import { INSTITUTIONAL_CHARACTER_ART } from "../../data/institutionalCharacterArt";
import { PartnersFeatureArt } from "./PartnersFeatureArt";
import { PartnerEditorialVisuals } from "./PartnerEditorialVisuals";
import mobile from "./PartnersMobileLayout.module.css";
import {PartnersPortuguese} from "./PartnersPortuguese";
import { CommercialDonut, CommercialSimulator, EquitySimulator, PartnerFaq, exampleRows } from "./CommercialTools";

const eliteBrazilAttribution = "No Elite Brasil, a indicação pelo link de afiliado na Lastlink vale por até 45 dias após o clique. Se o comprador clicar em links de mais de um afiliado, a comissão vai para o último clique elegível. Se houver cupom ativo, ele pode ser digitado no checkout: o cupom aplica o desconto, mas não identifica o afiliado.";

const stages = [
  { src: "/characters/partners-etapa-formiga.webp", width: 1312, height: 1199, name: "Formiga", role: "Afiliado", rate: "affiliate" as const, phrase: "Construa sua própria operação comercial.", href: "#form-afiliado", cta: "Quero ser afiliado" },
  { src: "/characters/lobo-xilo-partner-wolf.webp", width: 904, height: 1000, name: "Lobo", role: "Líder", rate: "leader" as const, phrase: "Construa equipes. Desenvolva mercados.", href: "#form-lider", cta: "Quero liderar um mercado" },
  { ...INSTITUTIONAL_CHARACTER_ART.harpia, name: "Harpia", role: "Sócio", rate: "equity" as const, phrase: "Não apenas participe da operação. Participe da construção da organização.", href: "#estrutura", cta: "Conhecer a estrutura societária" },
];

const btn = "vi-site-btn vi-site-btn-channel inline-flex min-h-12 items-center justify-center border px-5 text-xs font-bold uppercase tracking-[0.14em]";
const ghost = "vi-site-btn vi-site-btn-secondary inline-flex min-h-12 items-center justify-center border px-5 text-xs font-bold uppercase tracking-[0.14em]";

const affiliateRoleMarks = ["growth", "reserve", "world"] as const satisfies readonly FinanceMark[];

const onboardingArt: readonly CardIllustration[] = ["formiga", "conversation", "analysis", "institutions", "strategy"];

export default function PartnersPage({ settings = DEFAULT_PARTNERS_PUBLIC, publicPtGroupUrl = null }: { settings?: PartnersPublicSettings; publicPtGroupUrl?: string|null }) {
  const { locale, changeLocale, t } = useSiteLocale();
  const copy = portalCopy(locale);
  const [siteLanguageLabel, equityCardLabel] = commercialAuditLabels(locale);
  const siteLanguageCount = new Intl.NumberFormat(locale).format(SUPPORTED_LOCALES.length);
  const siteLanguages = `${siteLanguageCount}${locale === "zh" || locale === "ja" || locale === "ko" ? "" : " "}${siteLanguageLabel}`;
  const products = partnersCopyFor(locale).products;
  const formCopy = partnersCopyFor(locale);
  const contactCopy: Record<PartnerCategory, { label: string; message: string }> = {
    affiliate: { label: formCopy.affiliateCta, message: locale === "pt" ? "Olá! Quero ser afiliado do Varejo Investidor Elite." : `${formCopy.affiliateCta} — Varejo Investidor Elite.` },
    leader: { label: formCopy.leaderCta, message: locale === "pt" ? "Olá! Quero ser líder comercial do Varejo Investidor." : `${formCopy.leaderCta} — Varejo Investidor.` },
    economic: { label: locale === "pt" ? "Tenho interesse em ser sócio" : formCopy.economicCta, message: locale === "pt" ? "Olá! Tenho interesse na estrutura societária do Varejo Investidor." : `${formCopy.economicCta}: ${formCopy.economicTitle} — Varejo Investidor.` },
    office: { label: formCopy.officesCta, message: locale === "pt" ? "Olá! Quero apresentar um projeto de escritório para o Varejo Investidor." : `${formCopy.officesCta} — Varejo Investidor.` },
    analyst: { label: formCopy.deskCta, message: locale === "pt" ? "Olá! Quero ser analista do Elite Research Desk do Varejo Investidor." : `${formCopy.deskCta} — Varejo Investidor.` },
  };
  const contactHref = (role: PartnerCategory) => {
    const url = new URL(t.support.link);
    url.searchParams.set("text", contactCopy[role].message);
    return url.toString();
  };
  const rows = exampleRows(locale, settings.affiliate, settings.leader, settings.house);
  const faq = settings.faq.length ? settings.faq : copy.faq;
  const faqItems = locale === "pt" ? [...faq.map((item) =>
    item.q.trim() === "Como são atribuídas as vendas?" && !item.a.includes(eliteBrazilAttribution)
      ? { ...item, a: `${item.a.trim()} ${eliteBrazilAttribution}`.trim() }
      : item,
  ), ...[
    {q:"Como acesso a área do afiliado?",a:"Solicite o cadastro à equipe. Depois da aprovação interna, use o e-mail cadastrado para receber acesso individual. Materiais e convites do portal têm liberação própria. Entrar no grupo de WhatsApp não aprova o cadastro."},
    {q:"Quais são as seis possibilidades de receita?",a:"Vendas elegíveis dos produtos do Varejo Investidor, Facebook, X, YouTube, Binance Square e indicação IB a corretoras. Cada uma exige elegibilidade, autorização e cumprimento das regras aplicáveis. Não há promessa de renda."},
    {q:"Como acompanho minha operação?",a:"No portal individual, o afiliado acompanha as 14 etapas, as redes, os relatórios comerciais, o suporte e materiais autorizados. Dados declarados e verificados permanecem separados."},
  ].filter(item=>!faq.some(x=>x.q.trim()===item.q))] : faq;
  const commercialHeaders = ["Receita elegível","Afiliado","Líder","Varejo Investidor"];
  const roleHeaders = ["Modalidade","Objetivo","Participação","Estrutura","Atuação"];
  const roles = [
    ["Formiga · Afiliado","Desenvolver clientes",`${settings.affiliate}% comercial`,"Comercial","Distribuição"],
    ["Lobo · Líder","Desenvolver mercados",`${settings.leader}% da operação liderada`,"Comercial","Liderança"],
    ["Harpia · Sócio","Desenvolver a organização",settings.equitySection ? `Indireta, pela sociedade de ${settings.equity}%` : "Sujeita a avaliação e contrato","Societária","Construção empresarial"],
  ];
  const rate = (key: "affiliate" | "leader" | "equity") => (key === "affiliate" ? settings.affiliate : key === "leader" ? settings.leader : settings.equity);

  if(locale==="pt")return <PartnersPortuguese settings={settings} groupUrl={publicPtGroupUrl}/>;

  return (
    <div className="partners-page min-h-screen bg-ink text-paper">
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
      <main dir={isRtlLocale(locale) ? "rtl" : "ltr"} className="page-content">
        <section className="px-5 pb-16 pt-28 md:px-8 md:pt-36">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#3dce8a]">{copy.kicker}</p>
              <h1 className="mt-4 font-serif text-4xl leading-[1.02] tracking-[-0.04em] md:text-6xl">{settings.heroTitle || copy.heroTitle}</h1>
              <p className="mt-5 max-w-3xl text-lg leading-8 text-paper/75">{settings.heroSubtitle || copy.heroSub}</p>
              <p className="mt-4 max-w-3xl text-base leading-8 text-paper/60">{copy.heroBody}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#ecossistema" className={btn}>{copy.ctaEco}</a>
                <a href={contactHref("affiliate")} className={ghost}>{copy.ctaJoin}</a>
                {locale==="pt"&&publicPtGroupUrl&&<a href="#grupo-afiliados-pt" className={ghost}>Grupo de afiliados</a>}
              </div>
              <ul className="mt-8 flex flex-wrap gap-6 text-sm text-paper/70">
                <li>{copy.since}</li>
                <li>{siteLanguages}</li>
                <li>{copy.markets}</li>
              </ul>
            </div>
            <PartnerEditorialVisuals locale={locale} area="hero" />
          </div>
        </section>

        <section className="border-t border-white/10 px-5 py-16 md:px-8">
          <div className="mx-auto grid max-w-6xl min-w-0 items-center gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
            <div>
              <h2 className="max-w-4xl font-serif text-4xl leading-tight md:text-5xl">{copy.ambitionTitle}</h2>
              <p className="mt-8 font-serif text-5xl tracking-[-0.04em] text-[#3dce8a] md:text-7xl">US$ 1 trilhão</p>
              <p className="mt-6 max-w-3xl text-base leading-8 text-paper/70">{copy.ambitionText}</p>
            </div>
            <PartnersFeatureArt scene="ambition" />
          </div>
        </section>

        <section id="ecossistema" className="border-t border-white/10 px-5 py-16 md:px-8">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-serif text-4xl md:text-5xl">{copy.pathsTitle}</h2>
            <p className="mt-4 max-w-3xl text-paper/70">{copy.pathsSub}</p>
            <div className="mt-12 grid gap-10 lg:grid-cols-3">
              {stages.map((stage) => (
                <article key={stage.name} className="flex h-full flex-col border border-white/10 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#3dce8a]">{stage.name} · {stage.role}</p>
                  <p className="mt-3 font-serif text-3xl leading-tight">{stage.rate === "equity" ? equityCardLabel : `${rate(stage.rate)}%`}</p>
                  <div className="mt-4 flex h-[300px] items-end justify-center">
                    <Image src={stage.src} unoptimized={stage.rate === "leader"} alt={stage.name} width={stage.width} height={stage.height} className="max-h-[300px] w-auto max-w-full object-contain object-bottom" />
                  </div>
                  <p className="mt-4 min-h-[3.5rem] text-sm leading-7 text-paper/75">{stage.phrase}</p>
                  <a href={stage.rate === "equity" ? (settings.equitySection?stage.href:contactHref("economic")) : contactHref(stage.rate)} className={`${btn} mt-auto`}>{stage.cta}</a>
                </article>
              ))}
            </div>
            <p className="mt-6 text-xs leading-6 text-paper/45">{copy.levelsNote}</p>
          </div>
        </section>

        <section id="afiliados" className="border-t border-white/10 px-5 py-16 md:px-8">
          <div className="mx-auto grid max-w-6xl min-w-0 gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div>
              <h2 className="font-serif text-4xl">{copy.affiliateTitle}</h2>
              <p className="mt-4 text-paper/70">{copy.affiliateText}</p>
              {locale === "pt" ? (
                <div id="afiliar-elite" className="mt-8 scroll-mt-28 border border-white/10 p-5 sm:p-6" aria-labelledby="afiliar-elite-title">
                  <h3 id="afiliar-elite-title" className="font-serif text-2xl">Como se afiliar ao Elite Brasil</h3>
                  <p className="mt-2 text-sm leading-6 text-paper/75">
                    Faça a afiliação diretamente na Lastlink. O link de convite é diferente do seu link pessoal de vendas.
                  </p>
                  <ol className="mt-5 space-y-3">
                    {[
                      { title: "Abra o convite oficial", text: 'Na Lastlink, toque em “Quero me afiliar”.' },
                      { title: "Entre na sua conta", text: "Se for sua primeira vez, crie a conta e aceite os termos do Elite." },
                      { title: "Escolha a carteira", text: "Selecione onde receber as comissões. Se precisar, configure a carteira na Lastlink." },
                      { title: "Divulgue seu link pessoal", text: "Depois de ativar a afiliação, copie o seu link de vendas. É ele que identifica a indicação; o cupom só aplica o desconto." },
                    ].map((step, index) => (
                      <li key={step.title} className="flex min-w-0 items-start gap-3 rounded-lg border border-white/10 px-3 py-3 sm:gap-4 sm:px-4">
                        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#0f8f56] text-sm font-bold text-white">{index + 1}</span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-paper">{step.title}</p>
                          <p className="mt-1 text-sm leading-6 text-paper/75">{step.text}</p>
                          {index === 0 && (
                            <a href="https://lastlink.com/p/CE761BB8E/affiliate" className={`${btn} mt-3 max-w-full rounded-md px-3 text-center sm:px-5`}>Abrir convite na Lastlink</a>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                  <a href={contactHref("affiliate")} className="mt-5 inline-block text-sm font-semibold underline underline-offset-4">Falar com a equipe de parcerias</a>
                  <div className="mt-5 border-t border-white/10 pt-5">
                    <h4 className="font-serif text-xl">Grupo oficial dos afiliados</h4>
                    <p className="mt-2 text-sm leading-6 text-paper/75">Conheça o programa em português, tire dúvidas e acompanhe as orientações de implantação. Entrar no grupo não significa aprovação no portal, autorização comercial ou recebimento de comissão.</p>
                    {publicPtGroupUrl&&<a id="grupo-afiliados-pt" href={publicPtGroupUrl} target="_blank" rel="noopener noreferrer" className={`${btn} mt-4 max-w-full rounded-md text-center`}>Entrar no grupo de afiliados · WhatsApp</a>}
                    <p className="mt-3 text-xs leading-6 text-paper/60">O WhatsApp pode exibir seu número aos demais participantes. Nunca compartilhe credenciais, dados de clientes ou materiais privados no grupo.</p>
                    <a href="/afiliado/login" className={`${ghost} mt-4 max-w-full rounded-md text-center`}>Área do afiliado · acesso aprovado</a>
                  </div>
                </div>
              ) : (
                <a href={contactHref("affiliate")} className={`${btn} mt-8`}>{copy.affiliateAction}</a>
              )}
            </div>
            <div>
              <ul className="space-y-5 text-sm leading-7 text-paper/75">
                {copy.affiliateRoles.map((item, index) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <FinanceCardMark kind={affiliateRoleMarks[index] ?? "research"} />
                    <div className="min-w-0">
                      <p className="font-bold text-paper">{item.title}</p>
                      <p>{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-6 border border-white/10 p-5">
                <h3 className="font-serif text-xl">{copy.affiliateExample.title}</h3>
                <p className="mt-2 text-sm leading-7 text-paper/75">{copy.affiliateExample.text}</p>
              </div>
            </div>
          </div>
          <div className="mx-auto mt-8 max-w-6xl">
            <PartnerEditorialVisuals locale={locale} area="affiliate" />
          </div>
        </section>

        {locale==="pt"&&<section id="operacao-parceiros" className="border-t border-white/10 px-5 py-16 md:px-8">
          <div className="mx-auto max-w-6xl min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-paper/65">Estrutura de implantação</p>
            <h2 className="mt-3 font-serif text-4xl">Você não começa um negócio do zero.</h2>
            <p className="mt-4 max-w-3xl leading-7 text-paper/75">Use uma estrutura construída desde 2018: produtos, metodologia, tecnologia, modelos de conteúdo e orientações de operação. Sua responsabilidade é desenvolver sua própria audiência e seus canais, com autoria, qualidade e atendimento adequado.</p>
            <h3 className="mt-8 font-serif text-2xl">Seis possibilidades de receita</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Varejo Investidor",`Referência comercial de ${settings.affiliate}% sobre vendas elegíveis do Elite atribuídas ao afiliado. Outros produtos seguem acordo específico.`],
                ["Facebook","Monetização de conteúdo próprio na sua Página, se elegível pelo programa da Meta."],
                ["X","Recompensas por conteúdo autoral, conforme as regras de monetização da plataforma."],
                ["YouTube","Receita de criador por anúncios e outras funcionalidades, quando aprovado no programa."],
                ["Binance Square","Receitas de criador conforme elegibilidade e termos do programa, sem duplicar indicações."],
                ["IB de corretoras","Comissões sobre spreads e taxas elegíveis conforme contrato, autorização e mercado."]
              ].map(([name,description])=><article key={name} className="min-w-0 rounded-lg border border-white/10 p-5"><h4 className="font-serif text-xl">{name}</h4><p className="mt-2 text-sm leading-6 text-paper/75">{description}</p></article>)}
            </div>
            <p className="mt-4 text-xs leading-6 text-paper/65">São possibilidades independentes, não rendimento garantido. Cada uma depende de elegibilidade, regras locais, atribuição, custos e receita efetivamente liquidada.</p>
            <h3 className="mt-9 font-serif text-2xl">Da inscrição à operação própria</h3>
            <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Afiliação e cadastro","Afilie-se ao Elite na Lastlink, manifeste interesse e aguarde a análise interna."],
                ["Estrutura de mídia","Com acesso aprovado, acompanhe o checklist de 14 etapas e configure suas próprias redes."],
                ["Implantação e validação","Receba materiais liberados, configure conteúdo e ferramentas; teste as rotas antes de publicar. Crie os canais gratuitos por último."],
                ["Acompanhamento e evolução","Acompanhe vendas atribuídas, comissões, suporte e evolução. Liderança, sociedade e funções profissionais dependem de avaliação própria."]
              ].map(([title,description],i)=><li key={title} className="min-w-0 border border-white/10 p-4"><p className="text-xs font-bold text-paper/65">0{i+1}</p><h4 className="mt-2 font-serif text-xl">{title}</h4><p className="mt-2 text-sm leading-6 text-paper/75">{description}</p></li>)}
            </ol>
            <p className="mt-5 text-sm leading-6 text-paper/75">O Elite oferece sinais e análises pelo WhatsApp e aulas sobre seu próprio operacional; a Formação é separada. Confira os quatro planos no <a href="/sinais" className="font-semibold underline underline-offset-4">site oficial do Elite</a>. O afiliado não executa ordens nem recebe pagamentos em nome do cliente.</p>
            <div className="mt-6 flex flex-wrap gap-3"><a href={contactHref("affiliate")} className={btn}>Solicitar cadastro</a><a href="/afiliado/login" className={ghost}>Acessar a área do afiliado</a></div>
          </div>
        </section>}

        <section id="lideres" className="border-t border-white/10 px-5 py-16 md:px-8">
          <div className="mx-auto grid max-w-6xl items-center gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
            <div>
              <h2 className="max-w-3xl font-serif text-4xl">{copy.leaderTitle}</h2>
              <p className="mt-4 max-w-3xl text-paper/70">{copy.leaderText}</p>
              <p className="mt-4 max-w-3xl text-sm text-paper/50">{copy.leaderNote}</p>
              <p className="mt-6 font-serif text-2xl">O afiliado desenvolve clientes. O líder desenvolve operações.</p>
              <a href={contactHref("leader")} className={`${btn} mt-8`}>Quero desenvolver um mercado</a>
            </div>
            <EditorialCardIllustration name="lobo" />
          </div>
        </section>

        <section id="divisao-comercial" aria-labelledby="partners-commercial-title" className="scroll-mt-28 border-t border-white/10 px-5 py-16 md:px-8">
          <div className={`mx-auto grid max-w-6xl items-center gap-6 lg:gap-10 ${mobile.commercialGrid}`}>
            <CommercialDonut affiliate={settings.affiliate} leader={settings.leader} house={settings.house} />
            <div className={mobile.copy}>
              <h2 id="partners-commercial-title" className="font-serif text-4xl">{copy.splitTitle}</h2>
              <p className="mt-4 text-paper/70">{copy.splitSub}</p>
              <ul className="mt-6 space-y-3 text-sm leading-7">
                <li>Afiliado {settings.affiliate}%. Distribuição, audiência e aquisição de clientes.</li>
                <li>Líder {settings.leader}%. Coordenação e expansão da operação.</li>
                <li>Varejo Investidor {settings.house}%. {copy.houseRole}</li>
              </ul>
              <div className={`mt-6 ${mobile.desktopTable}`}>
                <table className="text-left text-sm" aria-label="Exemplos de divisão comercial">
                  <thead className="text-paper/65"><tr>{commercialHeaders.map((header)=><th scope="col" className="py-2" key={header}>{header}</th>)}</tr></thead>
                  <tbody>{rows.map((row)=><tr key={row.gross} className="border-t border-white/10"><th scope="row" className="py-2 font-semibold">{row.gross}</th><td>{row.affiliate}</td><td>{row.leader}</td><td>{row.house}</td></tr>)}</tbody>
                </table>
              </div>
              <ul className={mobile.mobileList} aria-label="Exemplos de divisão comercial" data-partner-mobile-list="commercial">
                {rows.map(row=><li key={row.gross}><small>{commercialHeaders[0]}</small><strong>{row.gross}</strong><dl>
                  {[row.affiliate,row.leader,row.house].map((value,k)=><div key={commercialHeaders[k+1]}><dt>{commercialHeaders[k+1]}</dt><dd>{value}</dd></div>)}
                </dl></li>)}
              </ul>
            </div>
          </div>
          <div className="mx-auto max-w-6xl">
            <CommercialSimulator locale={locale} affiliate={settings.affiliate} leader={settings.leader} house={settings.house} title={copy.simTitle} disclaimer={copy.simDisclaimer} />
          </div>
        </section>

        {settings.equitySection ? (
          <section id="estrutura" className="border-t border-white/10 px-5 py-16 md:px-8">
            <div className="mx-auto max-w-6xl">
              <h2 className="max-w-4xl font-serif text-4xl">{copy.equityTitle}</h2>
              <p className="mt-6 font-serif text-4xl text-[#3dce8a]">{settings.equity}% do Varejo Investidor</p>
              <p className="mt-4 max-w-3xl text-paper/70">{copy.equityText}</p>
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                <article className="border border-white/10 p-4">
                  <EditorialCardIllustration name="institutions" compact />
                  <h3 className="font-serif text-2xl">Varejo Investidor</h3>
                  <p className="mt-2 text-sm text-paper/70">100% do capital societário.</p>
                </article>
                <article className="border border-white/10 p-4">
                  <EditorialCardIllustration name="allocation" compact />
                  <h3 className="font-serif text-2xl">Demais participações</h3>
                  <p className="mt-2 text-sm text-paper/70">{100 - settings.equity}%.</p>
                </article>
                <article className="border border-white/10 p-4">
                  <EditorialCardIllustration name="conversation" compact />
                  <h3 className="font-serif text-2xl">Sociedade independente</h3>
                  <p className="mt-2 text-sm text-paper/70">{settings.equity}%. Os sócios ficam abaixo desta sociedade. Quantidade e percentuais individuais não estão definidos.</p>
                </article>
              </div>
              <p className="mt-6 max-w-3xl text-sm leading-7 text-paper/55">{copy.equityNo}</p>
              <EquitySimulator locale={locale} equity={settings.equity} enabled={settings.equitySimulator} />
              <a href={contactHref("economic")} className={`${btn} mt-8`}>Conhecer a estrutura societária</a>
            </div>
          </section>
        ) : null}

        <section className="border-t border-white/10 px-5 py-16 md:px-8">
          <div className={mobile.roleComparison} data-partner-comparison>
            <div className={mobile.desktopTable}>
              <table className={mobile.roleTable} aria-label="Modalidades no programa de parceiros" aria-describedby="partner-comparison-note">
                <thead className="text-paper/65"><tr>{roleHeaders.map((header)=><th scope="col" className="py-2" key={header}>{header}</th>)}</tr></thead>
                <tbody>{roles.map(([name,...details])=><tr key={name} className="border-t border-white/10"><th scope="row" className="py-3 font-semibold">{name}</th>{details.map((value,k)=><td key={roleHeaders[k+1]}>{value}</td>)}</tr>)}</tbody>
              </table>
            </div>
            <ul className={mobile.mobileList} aria-label="Modalidades no programa de parceiros" aria-describedby="partner-comparison-note" data-partner-mobile-list="roles">
              {roles.map(([name,...details])=><li key={name}><strong>{name}</strong><dl>
                {details.map((value,k)=><div key={roleHeaders[k+1]}><dt>{roleHeaders[k+1]}</dt><dd>{value}</dd></div>)}
              </dl></li>)}
            </ul>
            <p id="partner-comparison-note" className={mobile.roleComparisonNote}>{copy.compareLine}</p>
          </div>
        </section>

        <section className="border-t border-white/10 px-5 py-16 md:px-8">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-serif text-4xl">Uma infraestrutura de produtos. Diferentes oportunidades comerciais.</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {products.map((product) => (
                <article key={product.title} className="border border-white/10 p-5">
                  <h3 className="font-serif text-2xl">{product.title}</h3>
                  <PartnerEditorialVisuals locale={locale} area="product" productHref={product.href} />
                  <p className="mt-3 text-sm leading-7 text-paper/70">{product.text}</p>
                  <p className="mt-3 text-sm text-paper">{product.price}</p>
                  <a href={localizedPath(product.href, locale)} className="mt-4 inline-flex text-xs font-bold uppercase tracking-[0.14em] text-[#3dce8a]">{product.cta}</a>
                </article>
              ))}
            </div>
            <p className="mt-4 text-xs text-paper/45">As regras comerciais podem variar por produto, país e plataforma de pagamento.</p>
          </div>
        </section>

        <section id="reconhecimento-parceiros" className="scroll-mt-24 border-t border-white/10 px-5 py-12 md:px-8 md:py-16" aria-labelledby="partners-rewards-title">
          <div className="mx-auto grid max-w-6xl min-w-0 items-center gap-6 rounded-xl border border-gold/20 bg-paper/[0.04] p-5 md:p-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div>
              <h2 id="partners-rewards-title" className="font-serif text-3xl md:text-4xl">{copy.rewardsTitle}</h2>
              <p className="mt-4 max-w-3xl text-paper/80">{copy.rewardsText}</p>
              <p className="mt-4 text-xs leading-6 text-paper/65">{copy.rewardsNote}</p>
            </div>
            <Image src="/characters/partners-reconhecimento.webp" alt="" width={840} height={560}
              unoptimized loading="lazy" sizes="(min-width:1024px) 500px, 90vw" className="mx-auto h-auto w-full max-w-[540px] rounded-lg object-contain" />
          </div>
        </section>

        <section id="escritorios" className="border-t border-white/10 px-5 py-16 md:px-8">
          <div className="mx-auto max-w-6xl">
            <h2 className="max-w-3xl font-serif text-4xl">{copy.officesTitle}</h2>
            <p className="mt-4 max-w-3xl text-paper/70">{copy.officesText}</p>
            <p className="mt-3 text-xs text-paper/45">{copy.officesNote}</p>
            <div id="form-escritorio" className="mt-5 scroll-mt-28">
                <a href={contactHref("office")} className={`${btn} max-w-full rounded-md px-3 text-center sm:px-5`}>{contactCopy.office.label} · WhatsApp</a>
              </div>
          </div>
        </section>

        <section className="border-t border-white/10 px-5 py-16 md:px-8">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-serif text-4xl">{copy.globalTitle}</h2>
            <p className="mt-4 max-w-3xl text-paper/70">{copy.globalText}</p>
            <div className="mt-8">
              <PartnerEditorialVisuals locale={locale} area="expansion" />
            </div>
            <ul className="mt-6 flex flex-wrap gap-2">
              {LANGUAGE_CATALOG.map((lang) => (
                <li key={lang.locale} className="border border-white/10 px-3 py-2 text-xs">{lang.nativeName}</li>
              ))}
            </ul>
            {settings.markets.length ? (
              <ul className="mt-6 flex flex-wrap gap-2 text-sm">
                {settings.markets.map((market) => (
                  <li key={market.code} className="border border-white/10 px-3 py-2">{market.code} · {market.status === "active" ? "ativo" : market.status === "developing" ? "em desenvolvimento" : "interesse"}</li>
                ))}
              </ul>
            ) : <p className="mt-6 text-sm text-paper/55">{copy.noPresence}</p>}
          </div>
        </section>

        <section className="border-t border-white/10 px-5 py-16 md:px-8">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-serif text-4xl">{copy.stepsTitle}</h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-5">
              {copy.steps.map((step, index) => (
                <li key={step.title} className="border border-white/10 p-4">
                  <p className="text-[11px] text-[#3dce8a]">0{index + 1}</p>
                  <EditorialCardIllustration name={onboardingArt[index] ?? "study"} compact />
                  <h3 className="mt-2 font-serif text-xl">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-paper/70">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="formularios" className="border-t border-white/10 px-5 py-16 md:px-8">
          <div className="mx-auto grid max-w-6xl gap-10">
            <div>
              <h2 className="font-serif text-3xl">Afiliado</h2>
              <div id="form-afiliado" className="mt-5 scroll-mt-28">
                <a href={contactHref("affiliate")} className={`${btn} max-w-full rounded-md px-3 text-center sm:px-5`}>{contactCopy.affiliate.label} · WhatsApp</a>
              </div>
            </div>
            <div>
              <h2 className="font-serif text-3xl">Líder</h2>
              <div id="form-lider" className="mt-5 scroll-mt-28">
                <a href={contactHref("leader")} className={`${btn} max-w-full rounded-md px-3 text-center sm:px-5`}>{contactCopy.leader.label} · WhatsApp</a>
              </div>
            </div>
            {settings.equitySection ? (
              <div>
                <h2 className="font-serif text-3xl">Estrutura societária</h2>
                <p className="mt-2 text-sm text-paper/55">Manifestação de interesse. Sem pagamento, aporte ou compromisso financeiro.</p>
                <div id="form-sociedade" className="mt-5 scroll-mt-28">
                <a href={contactHref("economic")} className={`${btn} max-w-full rounded-md px-3 text-center sm:px-5`}>{contactCopy.economic.label} · WhatsApp</a>
              </div>
              </div>
            ) : null}
          </div>
        </section>

        <PartnerFaq title={copy.faqTitle} items={faqItems} />

        <section className="border-t border-white/10 px-5 py-20 md:px-8">
          <div className="mx-auto grid max-w-6xl min-w-0 items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10">
            <div className="min-w-0">
              <h2 className="max-w-3xl font-serif text-4xl md:text-5xl">{copy.finalTitle}</h2>
              <p className="mt-4 max-w-2xl text-paper/70">{copy.finalText}</p>
              <p className="mt-6 font-serif text-3xl text-[#3dce8a]">{copy.finalLine}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a href={contactHref("affiliate")} className={btn}>Quero ser afiliado</a>
                <a href={contactHref("leader")} className={ghost}>Quero ser líder</a>
                <a href="#estrutura" className={ghost}>Conhecer a estrutura societária</a>
                <a href={contactHref("office")} className={ghost}>Apresentar um projeto de expansão</a>
              </div>
              <details className="mt-10 max-w-3xl">
                <summary className="cursor-pointer text-sm text-paper/60">Elite Research Desk</summary>
                <p className="mt-3 text-sm text-paper/55">{copy.careers}</p>
                <div id="form-analista" className="mt-5 scroll-mt-28">
                <a href={contactHref("analyst")} className={`${btn} max-w-full rounded-md px-3 text-center sm:px-5`}>{contactCopy.analyst.label} · WhatsApp</a>
              </div>
              </details>
              <p className="mt-6 text-sm text-paper/55"><a className="text-[#3dce8a]" href={localizedPath("/careers", locale)}>Trabalhe Conosco</a></p>
            </div>
            <PartnersFeatureArt scene="closing" />
          </div>
        </section>
      </main>
      <SupportFooter locale={locale} t={t} onLocaleChange={changeLocale} />
    </div>
  );
}
