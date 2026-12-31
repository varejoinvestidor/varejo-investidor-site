"use client";

import { IchimokuExploded } from "../../../src/components/markets/IchimokuExploded";
import { IchimokuPrelaunchCard } from "../../../src/components/IchimokuPrelaunchCard";
import { EditorialCardIllustration, type CardIllustration } from "../../../src/components/EditorialCardIllustration";
import { FinanceCardMark, type FinanceMark } from "../../../src/components/FinanceCardVisual";
import { FaqEditorialHeading } from "../../../src/components/FaqEditorialArt";
import { IchimokuCrossExample } from "../../../src/components/markets/IchimokuCrossExample";
import { IchimokuScenes } from "../../../src/components/markets/IchimokuScenes";
import { SiteChrome, SupportFooter, useSiteLocale } from "../../../src/components/SiteSections";
import { ichimokuGuide, ichimokuFormulaSource } from "../../../src/data/ichimokuGuide";
import { ichimokuText, isIchimokuRolloutLocale } from "../../../src/data/ichimokuRolloutUi";
import { isVerifiedWebsiteLocaleRoute } from "../../../src/i18n/websiteLocaleRoutes";
import { localizedPath } from "../../../src/i18n/routing";
import "./ichimoku.css";

const marketArt: Record<string, CardIllustration> = {
  "/acoes": "allocation",
  "/forex": "broker-forex",
  "/cripto": "broker-cripto",
  "/commodities": "analysis",
};

const methodArt: Record<string, CardIllustration> = {
  "/nivel-formiga": "formiga",
  "/nivel-lobo": "lobo",
  "/nivel-harpia": "strategy",
  "/sinais": "analysis",
  "/select": "lobo",
  "/private": "legacy",
  "/servicos": "conversation",
};

const marketMarks: Record<string, FinanceMark> = {
  "/acoes": "volume", "/forex": "liquidity", "/cripto": "time", "/commodities": "lots",
};

const methodMarks: Record<string, FinanceMark> = {
  "/nivel-formiga": "pips", "/nivel-lobo": "risk", "/nivel-harpia": "world",
  "/sinais": "volume", "/select": "growth", "/private": "capital", "/servicos": "balance",
};

const componentMarks = ["growth", "balance", "liquidity", "lots", "time"] as const satisfies readonly FinanceMark[];
const workflowMarks = ["pips", "lots", "balance", "risk"] as const satisfies readonly FinanceMark[];
const faqMarks = ["lots", "growth", "time", "balance", "balance", "lots", "time", "time", "risk", "time", "time", "pips"] as const satisfies readonly FinanceMark[];

function GuideMark({ kind }: { kind: FinanceMark }) {
  return <FinanceCardMark kind={kind} className="ichimoku-card-mark" />;
}

const formulas = [
  ["9", "(116 + 100) ÷ 2 = 108"],
  ["26", "(120 + 88) ÷ 2 = 104"],
  ["A", "(108 + 104) ÷ 2 = 106"],
  ["B", "(128 + 80) ÷ 2 = 104"],
  ["C", "109"],
] as const;

export function IchimokuGuidePage() {
  const { locale, changeLocale, t } = useSiteLocale();
  const rollout = isIchimokuRolloutLocale(locale) ? locale : null;
  const lang = rollout ?? (locale === "pt" ? "pt" : "en");
  const label = (key: keyof typeof ichimokuText.uk, pt: string, en: string) => rollout ? ichimokuText[rollout][key] : lang === "pt" ? pt : en;
  const data = ichimokuGuide[lang];
  const nav = (href: string) => localizedPath(href, locale);
  const canLink = (href: string) => !rollout || isVerifiedWebsiteLocaleRoute(rollout, href);
  const formulaLabels = ["Tenkan-sen", "Kijun-sen", "Senkou Span A", "Senkou Span B", "Chikou Span"];
  const palette = [
    { kind: "tenkan", title: label("tenkanTitle", "Linha vermelha · Tenkan", "Red line · Tenkan"), body: label("tenkanBody", "Referência de equilíbrio de 9 candles.", "Nine-candle equilibrium reference.") },
    { kind: "kijun", title: label("kijunTitle", "Linha azul · Kijun", "Blue line · Kijun"), body: label("kijunBody", "Linha-base de 26 candles; não é a nuvem azul.", "26-candle base line; distinct from the blue cloud.") },
    { kind: "sell", title: label("sellTitle", "Nuvem azul · venda", "Blue cloud · sell context"), body: label("sellBody", "Leitura vendedora no padrão Varejo.", "Varejo's convention for a bearish context.") },
    { kind: "buy", title: label("buyTitle", "Nuvem vermelha · compra", "Red cloud · buy context"), body: label("buyBody", "Leitura compradora no padrão Varejo.", "Varejo's convention for a bullish context.") },
    { kind: "chikou", title: label("chikouTitle", "Linha amarela · Chikou", "Yellow line · Chikou"), body: label("chikouBody", "Fechamento atual desenhado 26 candles para trás. Não é uma média móvel.", "The current close plotted 26 candles back. It is not a moving average.") },
  ];

  return (
    <>
      <SiteChrome locale={locale} t={t} onLocaleChange={changeLocale} />
      <main className="vi-tools-hub vi-ichimoku-guide" lang={label("htmlLang", "pt-BR", "en")} dir="ltr">
        <section className="vi-tools-hero">
          <div className="vi-tools-wrap vi-tools-hero-grid">
            <div>
              {canLink("/ferramentas") && <a href={nav("/ferramentas")} className="ichimoku-back">{label("back", "← Ferramentas", "← Investor tools")}</a>}
              <p className="vi-tools-kicker mt-4">{label("kicker", "Análise técnica · Padrão Varejo Investidor", "Technical analysis · The Varejo Investidor convention")}</p>
              <h1>{label("title", "Ichimoku: como ler a nuvem", "Ichimoku: how to read the cloud")}</h1>
              <p className="vi-tools-intro">{label("intro", "Aprenda a relacionar preço, tendência e equilíbrio sem transformar uma cor em uma ordem. Compare cenários e veja onde o indicador entra na metodologia do Varejo Investidor.", "Connect price, trend and equilibrium without treating a color as an order. Compare scenarios and see where the indicator fits in Varejo Investidor’s methodology.")}</p>
              <nav className="vi-tools-actions" aria-label={label("navigation", "Nesta página", "On this page")}>
                <a className="vi-tools-button vi-tools-primary" href="#arquitetura-ichimoku">{label("architecture", "Ver arquitetura 3D", "See the 3D architecture")}</a>
                <a className="vi-tools-button" href="#cenarios">{label("scenarios", "Testar cenários 3D", "Explore the 3D scenarios")}</a>
                {locale === "pt" && <a className="vi-tools-button" href="#laboratorio-de-trade">Praticar no laboratório</a>}
                <a className="vi-tools-button" href="#cruzamentos">{label("crossovers", "Entender os cruzamentos", "Understand the crossovers")}</a>
                <a className="vi-tools-button" href="#mercados">{label("compare", "Comparar mercados", "Compare markets")}</a>
                <a className="vi-tools-button" href="#metodologia">{label("application", "Ver aplicação no Varejo", "See how Varejo applies it")}</a>
              </nav>
            </div>
            <aside className="vi-tools-panel ichimoku-legend" aria-labelledby="ichimoku-legend-label">
              <h2 id="ichimoku-legend-label">{label("legendTitle", "A legenda dos nossos gráficos", "The legend used in our charts")}</h2>
              <ul>
                {palette.map(({kind,title,body}) => (
                  <li key={kind} data-ichimoku-color={kind}>
                    <span aria-hidden="true" />
                    <div><strong>{title}</strong><p>{body}</p></div>
                  </li>
                ))}
              </ul>
              <p className="ichimoku-muted">{label("legendBody", "As cores podem ser diferentes em outras plataformas. O que importa é a posição das linhas e do preço.", "Colors may differ across platforms. What matters is the relative position of the price and the lines.")}</p>
            </aside>
          </div>
        </section>

        <section className="vi-tools-wrap vi-tools-section" id="resposta-rapida" aria-labelledby="ichimoku-answer-title">
          <div className="vi-tools-panel vi-tools-card">
            <div className="ichimoku-card-heading"><GuideMark kind="time" /><h2 id="ichimoku-answer-title">{label("forecastTitle", "A nuvem do Ichimoku prevê o preço?", "Does the Ichimoku cloud predict the price?")}</h2></div>
            <p>{label("forecastBody", "Não. As duas linhas da nuvem são calculadas com dados disponíveis hoje e desenhadas à frente no gráfico. Uma nuvem à direita do último candle não contém cotações futuras.", "No. The cloud’s two lines are calculated from data already available and plotted ahead. A cloud drawn to the right of the latest candle does not contain future prices.")}</p>
            <p>{label("reproduce", "Para reproduzir a leitura, confira o período dos candles e os parâmetros usados na plataforma antes de comparar o gráfico com os exemplos deste guia.", "To reproduce a reading, check the candle interval and platform settings before comparing your chart with this guide’s examples.")}</p>
            <p><a className="vi-tools-button" href="#exemplo">{label("exampleCta", "Conferir o exemplo com números", "Check the worked example")}</a>{" "}
              <a className="vi-tools-button" href="https://www.metatrader5.com/en/terminal/help/indicators/trend_indicators/ikh" target="_blank" rel="noopener noreferrer">{label("manualSource", "Fonte: cálculo no manual do MetaTrader 5", "Source: MetaTrader 5 calculation guide")}</a></p>
          </div>
        </section>

        <section className="vi-tools-wrap vi-tools-section" id="como-adicionar" aria-labelledby="ichimoku-free-title">
          <article className="vi-tools-panel vi-tools-card ichimoku-free-card">
            <p className="vi-tools-kicker">{label("builtin", "Indicador nativo · Sem compra separada", "Built-in indicator · No separate purchase")}</p>
            <div className="ichimoku-card-heading"><GuideMark kind="capital" /><h2 id="ichimoku-free-title">{label("freeTitle", "O Ichimoku é gratuito", "Ichimoku is free")}</h2></div>
            <p>{label("install", "Na sua plataforma de negociação, abra um gráfico, vá em Indicadores e procure por Ichimoku. Ele também pode aparecer como Ichimoku Cloud, Nuvem de Ichimoku ou Ichimoku Kinko Hyo. Se a sua plataforma oferece a versão nativa, não é preciso comprar o indicador nem baixar um pacote externo.", "Open a chart in your trading platform, go to Indicators and search for Ichimoku. It may be listed as Ichimoku Cloud or Ichimoku Kinko Hyo. If your platform offers the built-in version, you do not need to buy the indicator or download a separate package.")}</p>
            <p>{label("priceCosts", "Exemplos: TradingView e MetaTrader 5. O indicador não tem cobrança separada; a plataforma ou o pacote de cotações pode ter custos próprios.", "Examples: TradingView and MetaTrader 5. There is no separate indicator fee; platform plans or market data may have their own costs.")}</p>
            <a className="vi-tools-button" href="https://www.metatrader5.com/en/terminal/help/indicators/trend_indicators/ikh" target="_blank" rel="noopener noreferrer">{label("manualButton", "Ver no manual do MetaTrader 5", "See the MetaTrader 5 manual")}<span aria-hidden="true">↗</span></a>
          </article>
        </section>

        <section className="vi-tools-wrap vi-tools-section" id="componentes">
          <p className="vi-tools-kicker">9 · 26 · 52 · 26</p>
          <h2>{label("fiveParts", "As cinco partes do Ichimoku", "The five parts of Ichimoku")}</h2>
          <p className="ichimoku-section-intro">{label("counts", "Os números representam candles, não necessariamente dias. Num gráfico de 4 horas, 26 períodos são 26 candles de 4 horas.", "The numbers refer to candles, not necessarily days. On a four-hour chart, 26 periods means 26 four-hour candles.")}</p>
          <div id="arquitetura-ichimoku" className="scroll-mt-24">
            <IchimokuExploded lang={lang} />
          </div>
          <div className="vi-tools-grid ichimoku-grid">
            {data.components.map(({ title, text }, i) => (
              <article className="vi-tools-panel vi-tools-card" key={title}>
                <div className="ichimoku-card-heading"><GuideMark kind={componentMarks[i] ?? "balance"} /><span className="ichimoku-card-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span></div>
                <h3>{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="vi-tools-wrap vi-tools-section ichimoku-rule" id="cenarios">
          <p className="vi-tools-kicker">{label("demos", "Demonstrações interativas", "Interactive demonstrations")}</p>
          <h2>{label("switchScenario", "Mude o cenário e compare a leitura", "Switch scenarios and compare the readings")}</h2>
          <p className="ichimoku-section-intro">{label("fictional", "Os gráficos abaixo são fictícios. Eles mostram como a leitura muda quando o preço atravessa a nuvem ou quando o Chikou encontra os candles anteriores.", "The charts below are fictional. They show how readings change when price crosses the cloud or when Chikou meets earlier candles.")}</p>
          <IchimokuScenes lang={lang} />
        </section>

        {locale === "pt" && (
          <section className="vi-tools-wrap vi-tools-section ichimoku-rule" id="laboratorio-de-trade" aria-labelledby="ichimoku-lab-title">
            <article className="vi-tools-panel vi-tools-card">
              <p className="vi-tools-kicker">Nível Lobo · aprendizagem prática</p>
              <div className="ichimoku-card-heading"><GuideMark kind="pips" /><h2 id="ichimoku-lab-title">Pratique o Ichimoku no Laboratório de Trade</h2></div>
              <p>Avance vela por vela em 12 desafios de Ichimoku. Decida comprar, vender ou observar antes de conhecer as próximas velas, e depois compare sua hipótese com o desfecho simulado.</p>
              <p className="ichimoku-muted">Exercícios educacionais com preços fictícios, sem dinheiro real, conexão com corretoras ou recomendação de investimento.</p>
              <a className="vi-tools-button vi-tools-primary" href="/ferramentas/laboratorio-de-trade">Abrir Laboratório de Trade <span aria-hidden="true">→</span></a>
            </article>
          </section>
        )}

        <section className="vi-tools-wrap vi-tools-section ichimoku-rule" id="cruzamentos" aria-labelledby="ichimoku-cross-title">
          <p className="vi-tools-kicker">{label("caseKicker", "Estudo de caso · valores fictícios", "Case study · fictional values")}</p>
          <h2 id="ichimoku-cross-title">{label("crossTitle", "O que um cruzamento confirma?", "What does a crossover confirm?")}</h2>
          <p className="ichimoku-section-intro">{label("crossIntro", "Um cruzamento pode chamar a atenção para uma mudança de equilíbrio. Compare a posição do preço e das linhas antes de decidir se existe uma hipótese a testar.", "A crossover can draw attention to a shift in equilibrium. Check the position of price and the lines before deciding whether there is a hypothesis to test.")}</p>
          <IchimokuCrossExample lang={lang} />
        </section>

        <section className="vi-tools-wrap vi-tools-section ichimoku-rule" id="exemplo">
          <p className="vi-tools-kicker">{label("numberKicker", "Exemplo numérico · valores fictícios", "Worked example · fictional values")}</p>
          <h2>{label("numberTitle", "Como os valores aparecem no gráfico", "How the values appear on a chart")}</h2>
          <div className="ichimoku-inspect">
            <div className="vi-tools-panel">
              <dl className="ichimoku-formulas">
                {formulas.map(([index,result],i) => (
                  <div key={index}><dt className="ichimoku-formula-label"><GuideMark kind={componentMarks[i] ?? "balance"} />{formulaLabels[i]}</dt><dd>{result}</dd></div>
                ))}
              </dl>
              <p className="ichimoku-muted">{label("extremes", "Para o Span B, 128 e 80 são os extremos de 52 candles. Para o Chikou, 109 é o fechamento do candle atual.", "For Span B, 128 and 80 are the extremes over 52 candles. For Chikou, 109 is the current candle’s close.")}</p>
            </div>
            <aside className="vi-tools-panel">
              <div className="ichimoku-card-heading"><GuideMark kind="pips" /><h3>{label("exampleTitle", "O que esse exemplo mostra?", "What does this example show?")}</h3></div>
              <p className="mt-3">{label("exampleBody", "O Span A (106) fica acima do Span B (104) na região projetada. Essa região é desenhada à frente, mas calculada com dados já conhecidos. O fechamento 109, mostrado pela linha amarela, fica 26 candles para trás.", "Span A (106) lies above Span B (104) in the forward-plotted area, which uses data already known. The yellow line plots the current close of 109 back by 26 candles.")}</p>
              <p className="mt-3">{label("compareTime", "Não compare 109 diretamente à nuvem projetada como se estivessem no mesmo candle. Para interpretar a posição do preço, use a nuvem no mesmo ponto do eixo do tempo.", "Do not compare 109 with the projected cloud as though they were on the same candle. To evaluate the position of price, use the cloud at the same point on the time axis.")}</p>
            </aside>
          </div>
        </section>

        <section className="vi-tools-wrap vi-tools-section ichimoku-rule" id="leitura">
          <h2>{label("workflow", "Um roteiro para ler o gráfico", "A workflow for reading the chart")}</h2>
          <ol className="ichimoku-workflow">
            {data.workflow.map(({ title, text }, i) => (
              <li className="vi-tools-panel" key={title}>
                <div className="ichimoku-card-heading"><GuideMark kind={workflowMarks[i] ?? "pips"} /><h3>{title}</h3></div>
                <p className="mt-2">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="vi-tools-wrap vi-tools-section ichimoku-rule" id="mercados" aria-labelledby="ichimoku-markets-title">
          <p className="vi-tools-kicker">{label("indicator", "Um indicador, diferentes mercados", "One indicator, different markets")}</p>
          <h2 id="ichimoku-markets-title">{label("markets", "Onde o Ichimoku pode ser usado?", "Where can Ichimoku be used?")}</h2>
          <p className="ichimoku-section-intro">{label("marketScope", "O cálculo pode ser aplicado a qualquer mercado com candles confiáveis de abertura, máxima, mínima e fechamento (OHLC). Isso não torna a leitura nem a execução equivalentes: cada ativo tem liquidez, horários, custos e lacunas de preço próprios.", "The calculation can be applied wherever open, high, low and close (OHLC) candles are reliable. That does not make interpretation or execution equivalent: assets differ in liquidity, trading hours, trading costs and gaps.")}</p>
          <div className="vi-tools-grid ichimoku-grid ichimoku-market-grid">
            {data.markets.map(({title,text,href}) => (
              <article className="vi-tools-panel vi-tools-card ichimoku-illustrated-card" key={href}>
                <div className="ichimoku-card-heading"><GuideMark kind={marketMarks[href] ?? "world"} /><h3>{title}</h3></div>
                <EditorialCardIllustration name={marketArt[href] ?? "analysis"} compact />
                <p>{text}</p>
                {canLink(href) && <a className="vi-tools-button" href={nav(href)}>{label("marketButton", "Conhecer o mercado", "Explore the market")}<span aria-hidden="true">→</span></a>}
              </article>
            ))}
          </div>
        </section>

        <section className="vi-tools-wrap vi-tools-section ichimoku-rule" id="metodologia">
          <div className="ichimoku-inspect">
            <div>
              <p className="vi-tools-kicker">{label("methods", "Formação · Research · Serviços", "Education · Research · Services")}</p>
              <h2>{label("methodTitle", "Como o Varejo aplica a leitura", "How Varejo uses this approach")}</h2>
              <p className="ichimoku-section-intro">{label("methodText", "O mesmo gráfico tem funções diferentes na educação, na leitura operacional e na avaliação patrimonial. O indicador é uma referência, não uma regra única de execução.", "The same chart serves different purposes in education, market analysis and wealth planning. The indicator is a reference, not a universal execution rule.")}</p>
            </div>
            <EditorialCardIllustration name="study" compact />
          </div>
          <div className="vi-tools-grid ichimoku-grid">
            {data.uses.map(({title,text,href}) => (
              <article className="vi-tools-panel vi-tools-card ichimoku-illustrated-card" key={href}>
                <div className="ichimoku-card-heading"><GuideMark kind={methodMarks[href] ?? "world"} /><h3>{title}</h3></div>
                <EditorialCardIllustration name={methodArt[href] ?? "study"} compact />
                <p>{text}</p>
                {canLink(href) && <a className="vi-tools-button" href={nav(href)}>{label("methodButton", "Conhecer", "Learn more")}<span aria-hidden="true">→</span></a>}
              </article>
            ))}
          </div>
        </section>

        <IchimokuPrelaunchCard locale={locale} />

        <section className="vi-tools-wrap vi-tools-section vi-tools-bottom" id="duvidas">
          <div>
            <FaqEditorialHeading art="lobo"><h2>{label("questions", "Perguntas frequentes", "Frequently asked questions")}</h2></FaqEditorialHeading>
            {data.faq.map(({ q, a }, i) => (
              <details className="vi-tools-panel" key={q}>
                <summary><span className="ichimoku-faq-question"><GuideMark kind={faqMarks[i] ?? "balance"} /><span>{q}</span></span></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <aside className="vi-tools-panel vi-tools-note">
            <div className="ichimoku-card-heading"><GuideMark kind="risk" /><h3>{label("limits", "Limites do indicador", "Limits of the indicator")}</h3></div>
            <ul className="ichimoku-limits">{data.limits.map(text => <li key={text}>{text}</li>)}</ul>
            <a className="vi-tools-button" href={ichimokuFormulaSource} target="_blank" rel="noopener noreferrer">{label("source", "Fonte técnica: TradingView", "Technical source: TradingView")}<span aria-hidden="true">↗</span></a>
          </aside>
        </section>
      </main>
      <SupportFooter locale={locale} t={t} onLocaleChange={changeLocale} />
    </>
  );
}
