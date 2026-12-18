"use client";

import Image from "next/image";
import { FinanceCardMark } from "./FinanceCardVisual";
import { FreeChannelCTA, SiteChrome, SupportFooter } from "./SiteSections";
import { getMarketLabel, type MarketSlug } from "../data/marketContent";
import {
  getPlatformContent,
  getPlatformLabels,
  getPlatformPath,
  indexablePlatformLocales,
  platformSlugs,
} from "../data/platformContent";
import { isRtlLocale, isSupportedLocale, localeToHtmlLang, translations, type Locale } from "../i18n";
import { persistLanguageChoice } from "../i18n/languageCatalog";
import { localizedPath, verifiedLocalizedPath } from "../i18n/routing";
import { isLimitedWebsiteLocale } from "../i18n/locales";
import { WebsiteLanguageChannelLinks } from "./WebsiteLanguageChannelLinks";
import { getPlatformEditorial, platformHubPath, platformSources } from "./platforms/platformEditorial";
import { CTraderDownloads } from "./platforms/CTraderDownloads";
import { getCTraderDownloads } from "./platforms/ctraderDownloadCopy";
import s from "./platforms/platformEditorial.module.css";

import { newPlatformLocaleCopy } from "../data/newPlatformLocaleCopy";

const relatedMarkets: MarketSlug[] = ["forex", "ouro", "petroleo", "commodities"];

const mt5VisualSteps = [
  {
    "id": "conta",
    "tab": "Conta demo",
    "title": "Instale o MT5 e conecte a conta demo",
    "intro": "Instalar o app e conectar uma conta são etapas diferentes. Você não precisa depositar para praticar.",
    "steps": [
      "Instale o MT5 pelo site oficial. Em Contas, toque em adicionar e procure o servidor de demonstração informado pela corretora.",
      "Se já tiver uma conta demo, conecte-a com número da conta, senha de negociação e servidor. Caso contrário, procure a opção de demonstração oferecida pelo servidor.",
      "Confira se a conta ativa é Demo. Não use os dados de uma conta real para este exercício."
    ],
    "check": "Não conectou? Confira o nome exato do servidor e se a conta foi criada para MT5, não para MT4.",
    "screen": "Contas",
    "rows": [
      [
        "Adicionar conta",
        "+"
      ],
      [
        "Servidor",
        "Servidor demo"
      ],
      [
        "Login",
        "Número da conta"
      ],
      [
        "Conta ativa",
        "DEMO"
      ]
    ],
    "reference": "https://www.metatrader5.com/en/mobile-trading/android/help/settings_accounts"
  },
  {
    "id": "cotacoes",
    "tab": "Cotações",
    "title": "Adicione o ativo e leia as regras do símbolo",
    "intro": "Cada corretora escolhe os símbolos disponíveis e pode usar nomes diferentes para o mesmo mercado.",
    "steps": [
      "Em Cotações, toque no + e procure EURUSD. Para petróleo WTI, o nome pode ser WTI ou USOIL, se a corretora oferecer o ativo.",
      "Toque no símbolo e abra Detalhes ou Especificação. Confira o tamanho do contrato, o volume mínimo e o incremento de volume.",
      "Compare Bid (preço de venda) e Ask (preço de compra). A diferença é o spread e pode mudar ao longo da sessão."
    ],
    "check": "Antes de avançar, veja se o ativo está na lista e confirme as regras do símbolo na própria conta demo.",
    "screen": "Cotações",
    "rows": [
      [
        "Adicionar símbolo",
        "+"
      ],
      [
        "Pesquisar",
        "EURUSD"
      ],
      [
        "Compra / venda",
        "Ask / Bid"
      ],
      [
        "Detalhes",
        "Contrato e volume"
      ]
    ],
    "reference": "https://www.metatrader5.com/en/mobile-trading/android/help/quotes"
  },
  {
    "id": "grafico",
    "tab": "Gráfico",
    "title": "Mude o período e adicione o Ichimoku",
    "intro": "O período define quanto tempo cada vela representa; não muda o ativo que você está vendo.",
    "steps": [
      "No menu do símbolo em Cotações, abra Gráfico e selecione H4. Cada vela de H4 agrupa quatro horas.",
      "Abra Indicadores, selecione a janela principal e procure Ichimoku Kinko Hyo. Para o primeiro teste, mantenha os parâmetros padrão.",
      "Alterne entre H4 e H1 e observe como o contexto muda. A nuvem não é, sozinha, um comando para comprar ou vender."
    ],
    "check": "Veja se o símbolo e o período estão certos e se o indicador aparece na janela principal.",
    "screen": "Gráfico",
    "rows": [
      [
        "Período",
        "H4"
      ],
      [
        "Indicadores",
        "Ichimoku"
      ]
    ],
    "reference": "https://www.metatrader5.com/en/mobile-trading/iphone/help/chart"
  },
  {
    "id": "ordem",
    "tab": "Ordem e histórico",
    "title": "Faça a primeira ordem de teste e abra o histórico",
    "intro": "O objetivo é entender o que acontece com uma ordem. Compra e venda aqui são exercícios, não indicações de mercado.",
    "steps": [
      "Na conta demo, escolha Nova ordem no menu do símbolo. Confira o ativo, o tipo de ordem e o volume permitido. 0,01 lote é só um exemplo.",
      "Configure Stop Loss e Take Profit se a boleta e o tipo de ordem permitirem. Revise todos os campos antes de praticar uma compra ou venda virtual.",
      "Acompanhe a posição em Negociação. Depois de encerrá-la na demo, compare o registro em Histórico: ordens, execuções e posições são visões diferentes."
    ],
    "check": "Você deve conseguir localizar uma ordem pendente, uma posição aberta e uma execução. Um stop não garante o preço final de saída.",
    "screen": "Nova ordem · DEMO",
    "rows": [
      [
        "Símbolo",
        "EURUSD"
      ],
      [
        "Volume ilustrativo",
        "0,01"
      ],
      [
        "Proteções",
        "Stop Loss / Take Profit"
      ],
      [
        "Após encerrar",
        "Histórico"
      ]
    ],
    "reference": "https://www.metatrader5.com/en/mobile-trading/android/help/history"
  }
] as const;
const mt5GuideStyles = ".mt5g{margin-top:1.35rem;color:var(--p-ink);min-width:0}.mt5g p{line-height:1.62}.mt5g-kicker{letter-spacing:.105em;text-transform:uppercase;font:700 .76rem/1.3 system-ui;color:var(--p-muted);margin:0 0 .8rem}.mt5g-intro{max-width:66ch;color:var(--p-muted);margin:0 0 1rem}.mt5g-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;border:1px solid var(--p-edge);background:var(--p-edge);border-radius:.6rem;overflow:hidden;margin-bottom:1rem}.mt5g-nav a{display:flex;gap:.55rem;align-items:center;min-height:46px;padding:.65rem .85rem;background:var(--p-card);color:var(--p-ink);font:620 .88rem/1.3 system-ui;text-decoration:none}.mt5g-nav a:hover,.mt5g-nav a:focus-visible{text-decoration:underline;text-underline-offset:3px}.mt5g-nav span{font:750 .73rem/1 monospace;color:var(--p-muted)}.mt5g-scene{display:grid;gap:1.25rem;padding:1.65rem 0;border-top:1px solid var(--p-edge);scroll-margin-top:110px;min-width:0}.mt5g-scene:target{outline:1px solid var(--p-edge);outline-offset:5px}.mt5g-scene h3{font:500 clamp(1.5rem,4vw,2.2rem)/1.13 Georgia,serif;margin:0 0 .65rem;color:var(--p-ink);text-wrap:balance}.mt5g-detail{display:grid;gap:.55rem;margin:.85rem 0;padding-inline-start:1.35rem;list-style:decimal;color:var(--p-muted);line-height:1.56}.mt5g-check{border-inline-start:3px solid currentColor;padding:.42rem .8rem;margin:.9rem 0;color:var(--p-muted);background:var(--p-card);font-size:.9rem}.mt5g-ref{color:var(--p-ink);font-weight:650;text-decoration:underline;text-underline-offset:3px}.mt5g-figure{margin:0;min-width:0;align-self:center;padding:clamp(.8rem,3vw,1.5rem);border-radius:.65rem;background:#eeebe6;color:#222329;border:1px solid #d7d4ce}.mt5g-phone{width:min(100%,340px);margin:0 auto;border:1px solid #35373a;border-radius:1rem;overflow:hidden;background:#fdfcfa;box-shadow:0 6px 16px #40383120;font:500 .82rem/1.35 system-ui}.mt5g-phone-header{display:flex;justify-content:space-between;gap:.5rem;padding:.8rem;background:#24252a;color:#fff}.mt5g-phone-header small{color:#f1efec;letter-spacing:.06em;white-space:nowrap}.mt5g-phone ul{margin:0;padding:0;list-style:none}.mt5g-phone li{display:grid;grid-template-columns:1.22rem minmax(0,1fr) minmax(0,1fr);gap:.5rem;align-items:center;padding:.65rem .7rem;border-bottom:1px solid #e8e3dd}.mt5g-phone li:last-child{border-bottom:0}.mt5g-phone li strong{text-align:right;overflow-wrap:anywhere}.mt5g-dot{display:grid;place-items:center;width:1.2rem;height:1.2rem;border-radius:50%;color:#fff;background:#713a45;font:750 .67rem/1 system-ui}.mt5g-chart{display:block;width:100%;height:auto;background:#fcfaf7;border-bottom:1px solid #e8e3dd}.mt5g-figure figcaption{margin:.72rem 0 0;text-align:center;font:500 .76rem/1.4 system-ui;color:#4e4945}@media(min-width:740px){.mt5g-nav{grid-template-columns:repeat(4,minmax(0,1fr))}.mt5g-scene{grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:clamp(1.5rem,4vw,3rem);padding:1.9rem 0}}";

function Mt5VisualTutorial() {
  return (
    <div className="mt5g">
      <style>{mt5GuideStyles}</style>
      <p className="mt5g-kicker">Guia visual · MT5 no celular</p>
      <p className="mt5g-intro">Da conta demo ao histórico da primeira ordem. As ilustrações destacam onde tocar, mas não são capturas do app. Ícones e menus podem variar entre Android, iPhone e versões.</p>
      <nav className="mt5g-nav" aria-label="Etapas do guia do MetaTrader 5">
        {mt5VisualSteps.map(({ id, tab }, i) => <a key={id} href={"#mt5-" + id}><span aria-hidden="true">{"0" + (i + 1)}</span>{tab}</a>)}
      </nav>
      {mt5VisualSteps.map((step, i) => (
        <section key={step.id} id={"mt5-" + step.id} className="mt5g-scene" aria-labelledby={"mt5-title-" + step.id}>
          <div>
            <p className="mt5g-kicker">{"Etapa 0" + (i + 1)}</p>
            <h3 id={"mt5-title-" + step.id}>{step.title}</h3>
            <p className="mt5g-intro">{step.intro}</p>
            <ol className="mt5g-detail">{step.steps.map(text => <li key={text}>{text}</li>)}</ol>
            <p className="mt5g-check"><strong>Antes de avançar: </strong>{step.check}</p>
            <a className="mt5g-ref" href={step.reference} target="_blank" rel="noopener noreferrer">Ver as telas na documentação oficial ↗</a>
          </div>
          <figure className="mt5g-figure">
            <div className="mt5g-phone">
              <div className="mt5g-phone-header"><strong>{step.screen}</strong><small>GUIA VISUAL</small></div>
              {step.id === "grafico" && (
                <svg className="mt5g-chart" viewBox="0 0 330 150" role="img" aria-label="Velas e nuvem em exemplo fictício, sem cotações reais">
                  <g stroke="#e2ddd6" strokeWidth="1"><path d="M16 36H314M16 68H314M16 100H314M16 132H314M62 17V132M127 17V132M192 17V132M257 17V132"/></g>
                  <path d="M20 111L58 91 91 101 126 84 160 75 195 89 226 67 258 57 309 65L309 94 257 84 226 98 194 106 160 110 126 112 90 121 57 115 20 126Z" fill="#54799e" opacity=".22"/>
                  <path d="M22 104L58 89 90 97 125 82 159 73 194 78 226 62 259 48 305 52" fill="none" stroke="#803c48" strokeWidth="2"/>
                  <path d="M22 112L58 104 90 106 125 94 159 88 194 91 226 81 259 69 305 71" fill="none" stroke="#365f86" strokeWidth="2"/>
                  {[[36,70,105,78,90],[65,54,94,64,78],[94,56,103,67,82],[123,42,88,51,67],[152,30,73,41,58],[181,36,85,46,62],[210,28,73,35,52],[239,19,59,26,42],[268,16,49,22,37],[297,11,45,18,31]].map(([x,h,l,o,c],n) => <g key={x} stroke={n===2||n===5?"#803c48":"#2f3e4c"}><path d={"M"+x+" "+h+"V"+l}/><rect x={x-4} y={o} width="8" height={c-o} fill={n===2||n===5?"#803c48":"#2f3e4c"}/></g>)}
                </svg>
              )}
              <ul>{step.rows.map(([label, value], n) => <li key={label}><span className="mt5g-dot" aria-hidden="true">{n+1}</span><span>{label}</span><strong>{value}</strong></li>)}</ul>
            </div>
            <figcaption>Esquema ilustrativo · {step.tab}</figcaption>
          </figure>
        </section>
      ))}
    </div>
  );
}

export function PlatformPage({ pageLocale, slug }: { pageLocale: Locale; slug: string }) {
  const locale = pageLocale;
  const t = translations[locale] ?? translations.en;
  const content = getPlatformContent(locale, slug);
  const labels = getPlatformLabels(locale);
  const { copy, copyLocale } = getPlatformEditorial(locale);
  if (!content) return null;

  const editorial = copy.cards[content.slug];
  const isMt5 = content.slug === "metatrader-5";
  const showMt5Tutorial = isMt5 && locale === "pt";
  const detailLocale = indexablePlatformLocales.some((item) => item === locale) ? locale : "en";
  const copyDir = "ltr";
  const editorLang = localeToHtmlLang(copyLocale);
  const nativeLang = localeToHtmlLang(locale);
  const platform = content.slug;
  const rolloutLocale = isLimitedWebsiteLocale(locale) ? locale : null;
  const rollout = rolloutLocale ? newPlatformLocaleCopy[rolloutLocale] : undefined;
  const toolsPath = verifiedLocalizedPath("/ferramentas", locale);

  const internalPath = (path: string) => rollout ? verifiedLocalizedPath(path, locale) : localizedPath(path, locale);
  const marketLinks = relatedMarkets.flatMap((market) => {
    const href = internalPath("/" + market);
    const label = (rollout?.markets as Partial<Record<MarketSlug, string>> | undefined)?.[market] ?? getMarketLabel(market, locale);
    return href ? [{ market, href, label }] : [];
  });
  const toolsHref = internalPath("/ferramentas");
  const channelsHref = internalPath("/canais-whatsapp");

  function changeLocale(nextLocale: Locale) {
    if (!isSupportedLocale(nextLocale)) return;
    persistLanguageChoice(nextLocale);
    const target = getPlatformPath(nextLocale, platform);
    if (window.location.pathname !== target) window.location.assign(target + window.location.hash);
  }

  return (
    <>
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
      <main className={s.page} lang={nativeLang} dir={isRtlLocale(locale) ? "rtl" : "ltr"}>
        <section className={s.hero}>
          <div className={s.wrap + " " + s.heroGrid}>
            <div>
              <a className={s.link} href={platformHubPath(locale)}>‹ {labels.eyebrow}</a>
              <div className={s.platformLogo} data-platform-brand={platform}>
                <Image src={`/brands/platforms/${platform}.png`} alt="" width={360} height={112} unoptimized />
              </div>
              <h1 className={s.headline}>{content.label}</h1>
              <p className={s.lead} lang={isMt5 ? localeToHtmlLang(detailLocale) : editorLang}>
                {isMt5 ? content.subtitle : editorial.use}
              </p>
              <div className={s.actions}>
                {content.slug === "ctrader" ? <a className={s.button} href="#downloads-ctrader" lang={nativeLang}>{getCTraderDownloads(locale).copy.title}</a> : <a className={s.button} href={platformSources[content.slug]} target="_blank" rel="noopener noreferrer" lang={editorLang}>{copy.sources} ↗</a>}
                <a className={s.secondary} href="#roteiro" lang={editorLang}>{copy.demo}</a>
              </div>
            </div>
            <div className={s.platformMedia}>
              <figure className={s.platformScene} data-platform-illustration={platform}>
                <Image src={`/banners/platforms/${platform}.webp`} alt="" width={690} height={460}
                  sizes="(min-width: 1000px) 480px, (min-width: 780px) 42vw, 94vw" unoptimized />
              </figure>
              <aside className={s.callout} lang={editorLang} dir={copyDir}>
                <p className={s.kicker}>{editorial.focus}</p>
                <dl className={s.facts}>
                  <div><dt>{copy.best}</dt><dd>{editorial.use}</dd></div>
                  <div><dt>{copy.limits}</dt><dd>{editorial.caveat}</dd></div>
                </dl>
              </aside>
            </div>
          </div>
        </section>

        {content.slug === "ctrader" && <CTraderDownloads locale={locale} />}

        <section id="roteiro" aria-labelledby="plataforma-roteiro" className={[s.wrap, s.section, s.anchor].join(" ")} lang={editorLang} dir={copyDir}>
          <h2 id="plataforma-roteiro" className={`${s.heading} ${s.markedTitle}`}><FinanceCardMark kind="lots" className={s.financeMark} /><span>{copy.demo}</span></h2>
          {showMt5Tutorial ? <Mt5VisualTutorial /> : (
            <ol role="list" className={s.grid + " " + s.steps}>
              {editorial.steps.map((step) => <li className={s.callout} key={step}>{step}</li>)}
            </ol>
          )}
          {showMt5Tutorial && (
            <div className={s.actions}>
              <a className={s.secondary} href="https://www.metatrader5.com/pt/download" target="_blank" rel="noopener noreferrer">Download oficial do MT5 ↗</a>
              <a className={s.secondary} href="https://www.metatrader5.com/en/terminal/help/startworking" target="_blank" rel="noopener noreferrer">Ajuda oficial do MetaTrader 5 ↗</a>
            </div>
          )}
          <p className={s.copy + " mt-4"}>{copy.risk}</p>
        </section>

        {isMt5 && (
          <section aria-label={content.label} className={[s.wrap, s.section, s.rule].join(" ")} lang={localeToHtmlLang(detailLocale)} dir={isRtlLocale(detailLocale) ? "rtl" : "ltr"}>
            <p className={s.copy + " " + s.blockIntro}>{content.intro}</p>
            <div className={s.grid}>
              {content.sections.map((section, index) => (
                <article key={section.title} className={s.card}>
                  <h2 className={`${s.cardTitle} ${s.markedTitle}`}><FinanceCardMark kind={(["volume", "liquidity", "risk"] as const)[index] ?? "world"} className={s.financeMark} /><span>{section.title}</span></h2>
                  <p className={s.copy}>{section.text}</p>
                  <ul className={s.tags}>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                </article>
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="plataforma-proximos" className={[s.wrap, s.section, s.rule].join(" ")}>
          <h2 id="plataforma-proximos" className={`${s.heading} ${s.markedTitle}`}><FinanceCardMark kind="world" className={s.financeMark} /><span>{labels.related}</span></h2>
          {marketLinks.length > 0 && <div className={s.links}>
            {marketLinks.map(({ market, href, label }) => (
              <a key={market} href={href} className={s.secondary}>{label}</a>
            ))}
          </div>}
          <div className={s.actions}>
            {!rolloutLocale && content.ctaHref && <a href={content.ctaHref} target="_blank" rel="noopener noreferrer" className={s.button}>{content.ctaLabel} ↗</a>}
            <a href={labels.articlesHref} className={s.secondary}>{labels.articles}</a>
            {toolsHref && <a href={toolsHref} lang={editorLang} className={s.secondary}>{copy.tools}</a>}
            {platformSlugs.filter((item) => item !== content.slug).map((item) => (
              <a key={item} href={getPlatformPath(locale, item)} className={s.secondary}>{getPlatformContent(locale, item)?.label}</a>
            ))}
          </div>
        </section>
        {!rollout ? <section className={s.wrap + " " + s.section}>{rolloutLocale ? <WebsiteLanguageChannelLinks locale={rolloutLocale} /> : <FreeChannelCTA t={t} locale={locale} />}</section> : channelsHref && (
          <section className={s.wrap + " " + s.section}>
            <a className={s.secondary} href={channelsHref}>{locale === "uk" ? "Офіційні канали WhatsApp" : "Saluran WhatsApp rasmi"}</a>
          </section>
        )}
      </main>
      <SupportFooter t={t} locale={locale} onLocaleChange={changeLocale} />
    </>
  );
}
