"use client";

import { useEffect, useState } from "react";
import { GlobalCountryGlobe, type GlobePoint } from "../atlas/GlobalCountryGlobe";
import { forexSessionUkMs } from "../../data/forexSessionUkMs";
import { isNativeMarketLocale } from "../../data/marketUkMsCopy";
import { FaqEditorialHeading } from "../FaqEditorialArt";

const sessions = [
  { code: "AUS", name: ["Sydney", "Sydney"], center: [151.21, -33.87], zone: "Australia/Sydney", open: 8, close: 17, pairs: "AUD/USD · NZD/USD · AUD/JPY" },
  { code: "JPN", name: ["Tóquio", "Tokyo"], center: [139.69, 35.68], zone: "Asia/Tokyo", open: 9, close: 18, pairs: "USD/JPY · EUR/JPY · AUD/JPY" },
  { code: "GBR", name: ["Londres", "London"], center: [-0.13, 51.51], zone: "Europe/London", open: 8, close: 17, pairs: "EUR/USD · GBP/USD · EUR/GBP" },
  { code: "USA", name: ["Nova York", "New York"], center: [-74.01, 40.71], zone: "America/New_York", open: 8, close: 17, pairs: "EUR/USD · USD/CAD · GBP/USD" },
] satisfies (GlobePoint & { zone: string; open: number; close: number; pairs: string })[];
const nativeSessions = Object.fromEntries((["uk", "ms"] as const).map((locale) =>
  [locale, sessions.map((session, i) => ({
    ...session, name: [forexSessionUkMs[locale].cities[i], forexSessionUkMs[locale].cities[i]] as [string,string],
  }))])) as Record<"uk"|"ms", typeof sessions>;
const codes = sessions.map(s => s.code);
const bishref = "https://www.bis.org/publications/202509-commentary-otc-derivatives";
const marketHoursHref = "https://www.oanda.com/us-en/skills-and-insights/education/trading-asset-classes/forex/when-is-the-best-time-for-forex-trading/";

function local(now: Date, zone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: zone, weekday: "short", hourCycle: "h23", hour: "2-digit", minute: "2-digit" }).formatToParts(now);
  return { weekday: parts.find(p => p.type === "weekday")?.value, hour: Number(parts.find(p => p.type === "hour")?.value), minute: Number(parts.find(p => p.type === "minute")?.value) };
}
function clock(n: number) { return String(n).padStart(2, "0"); }

const faq = {
  pt: [
    ["O Forex tem uma bolsa central?", "Não. O câmbio de balcão (OTC) circula entre bancos, provedores de liquidez, corretoras e outros participantes. Futuros de moeda, por outro lado, têm pregão e dados próprios da bolsa onde são negociados."],
    ["Quando o Forex abre e fecha?", "A semana do mercado spot normalmente começa no domingo à tarde em Nova York e termina na sexta-feira à tarde no mesmo fuso. As janelas de Sydney, Tóquio, Londres e Nova York descrevem períodos de atividade regional, não uma abertura oficial única. Use os horários do seu instrumento e da corretora para execução."],
    ["Por que as sessões mudam de horário no Brasil?", "Sydney, Londres e Nova York adotam horários de verão em calendários diferentes. Tóquio não adota. Por isso uma janela fixa no relógio local pode aparecer uma hora antes ou depois para quem está no Brasil."],
    ["Qual é a diferença entre volume, liquidez e volatilidade?", "Volume é quanto foi negociado; liquidez é a capacidade de negociar sem deslocar muito o preço; volatilidade é quanto o preço oscila. Uma notícia pode aumentar a volatilidade mesmo quando há pouco volume disponível no preço desejado."],
    ["O volume do meu gráfico é o volume do Forex global?", "Em geral, não. No spot, o volume pode contar atualizações de preço (tick volume) ou refletir apenas a fonte da corretora. O volume de futuros registra negócios da bolsa específica; a pesquisa do BIS estima o giro global de balcão."],
    ["Como ler EUR/USD, GBP/JPY e USD/BRL?", "A primeira moeda é a base e a segunda é a moeda de cotação: EUR/USD a 1,10 significa US$ 1,10 por euro. GBP/JPY é um cruzamento sem USD. USD/BRL é cotado em reais por dólar e pode ter horários e spreads distintos conforme o produto."],
    ["Sobreposição de sessões garante spread menor?", "Não. Em momentos normais, a presença de mais participantes pode aumentar a profundidade. Feriados, divulgação de dados, fim de sessão e mudanças de liquidez podem alargar spreads e causar deslizamento."],
    ["Uma sessão fechada torna impossível negociar aquele par?", "Não necessariamente. Por exemplo, o iene pode ser negociado em Londres mesmo após o fim da sessão de Tóquio. A janela de uma cidade e o horário oferecido pelo seu instrumento são coisas diferentes."],
  ],
  en: [
    ["Does Forex have a single exchange?", "No. Spot foreign exchange trades over the counter through banks, dealers, brokers and other participants. Currency futures have their own exchange, order book and data."],
    ["When does Forex open and close?", "The spot trading week generally starts Sunday afternoon in New York and ends Friday afternoon in the same time zone. Sydney, Tokyo, London and New York describe periods of regional activity, not a single official opening bell. Check the hours for your instrument and broker."],
    ["Why do session times shift?", "Sydney, London and New York observe daylight saving on different calendars; Tokyo does not. A fixed local session window can therefore shift by an hour on your own clock."],
    ["How do volume, liquidity and volatility differ?", "Volume is how much trades. Liquidity is the ability to trade without moving price materially. Volatility describes how much price changes. A news release can raise volatility while depth at your desired price is thin."],
    ["Is chart volume the same as global FX turnover?", "Usually not. A spot chart may show price updates (tick volume) or only the broker feed. Futures volume belongs to a given exchange; the BIS survey estimates worldwide OTC turnover."],
    ["How do I read EUR/USD, GBP/JPY and USD/BRL?", "The first is the base currency, the second the quote: EUR/USD at 1.10 means USD 1.10 per euro. GBP/JPY is a cross without USD. USD/BRL quotes reais per dollar and can have different hours or spreads by instrument."],
    ["Do session overlaps guarantee a tighter spread?", "No. More active desks can add depth in normal conditions, but holidays, releases and liquidity changes can widen spreads and lead to slippage."],
    ["Can a pair trade outside its home session?", "Yes. Yen pairs can still trade in London after Tokyo's session ends. A city's session window and your instrument's tradable hours are different things."],
  ],
};

export function ForexSessionAtlas({ lang }: { lang: "pt" | "en" | "uk" | "ms" }) {
  const [country, setCountry] = useState("GBR");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const sync = () => setNow(new Date());
    sync();
    const timer = window.setInterval(sync, 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const pt = lang === "pt";
  const native = isNativeMarketLocale(lang) ? forexSessionUkMs[lang] : null;
  const shownSessions = isNativeMarketLocale(lang) ? nativeSessions[lang] : sessions;
  const selected = shownSessions.find(s => s.code === country) ?? shownSessions[2];
  const timing = sessions.map(s => {
    if (!now) return null;
    const t = local(now, s.zone);
    return { time: `${clock(t.hour)}:${clock(t.minute)}`, active: t.weekday !== "Sat" && t.weekday !== "Sun" && t.hour >= s.open && t.hour < s.close };
  });
  const activeCount = timing.filter(t => t?.active).length;
  return (
    <div lang={pt ? "pt-BR" : lang} dir="ltr">
      <section id="sessoes-forex" className="scroll-mt-24 px-4 py-12 md:px-8 md:py-16" aria-labelledby="forex-sessions-title">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-widest text-gold">Forex · 24/5</p>
          <h2 id="forex-sessions-title" className="mt-3 font-serif text-4xl tracking-tight md:text-6xl">{(native?.title ?? (pt ? "O mapa das sessões de Forex" : "The Forex session map"))}</h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-paper/80">{(native?.intro ?? (pt ? "O câmbio funciona em rede. Quando a atividade desacelera em uma região, outras mesas continuam negociando. Gire o globo ou selecione uma cidade para ver o fuso local, a abertura, o fechamento e exemplos de pares." : "FX trades through a network of desks. As activity slows in one region, others can keep trading. Rotate the globe or select a city to see its local time, session window and example pairs."))}</p>
          <div className="mt-7 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <GlobalCountryGlobe country={country} onCountryChange={setCountry} availableCodes={codes} points={shownSessions} lang={lang} />
            <div className="min-w-0 space-y-4">
              <article className="rounded-xl border border-paper/20 bg-white p-5">
                <h3 className="text-xl font-bold">{selected.name[pt ? 0 : 1]}</h3>
                <p className="mt-2">{(native?.pairs ?? (pt ? "Pares para observar: " : "Example pairs: "))}<strong>{selected.pairs}</strong></p>
                <p className="mt-2 text-sm">{native ? (now ? native.now.replace("{n}", String(activeCount)) : native.calculating)
                  : (now ? pt ? `${activeCount} de 4 sessões dentro da janela padrão agora (horário local).` : `${activeCount} of 4 sessions are within their typical local window now.` : pt ? "Calculando horários locais…" : "Calculating local times…")}</p>
              </article>
              <ul className="grid gap-3 sm:grid-cols-2" aria-label={(native?.hours ?? (pt ? "Horários de cada sessão" : "Hours by session"))}>
                {shownSessions.map((s, i) => (
                  <li key={s.code}>
                    <button type="button" aria-pressed={country === s.code} onClick={() => setCountry(s.code)} className="flex min-h-24 w-full flex-col items-start gap-1 rounded-xl border border-paper/20 bg-white p-4 text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold aria-pressed:border-gold">
                      <strong>{s.name[pt ? 0 : 1]}</strong>
                      <span className="text-sm tabular-nums">{clock(s.open)}:00 – {clock(s.close)}:00 {(native?.local ?? (pt ? "local" : "local time"))}</span>
                      <span className="text-sm tabular-nums">{timing[i] ? `${timing[i]!.time} · ${timing[i]!.active ? ((native?.inWindow ?? (pt ? "Na janela" : "In window"))) : ((native?.out ?? (pt ? "Fora da janela" : "Outside window")))}` : "…"}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="text-sm leading-6 text-paper/80">{(native?.hint ?? (pt ? "Horários típicos, com ajuste de horário de verão pelo fuso de cada cidade. O mapa não confirma feriados, pausas da corretora ou disponibilidade de um par. Na sobreposição Londres–Nova York, muitas mesas atuam ao mesmo tempo; isso não garante liquidez ou spread em cada operação." : "Typical windows, adjusted for daylight saving in each city. The map does not verify holidays, broker breaks or a pair's trading status. London and New York overlap, but more active desks do not guarantee liquidity or spreads on a trade."))}{" "}{native ? "OANDA" : <a className="underline" href={marketHoursHref}>{pt ? "Referência: OANDA" : "Source: OANDA"}</a>}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="px-4 py-8 md:px-8" aria-labelledby="forex-volume-title">
        <div className="mx-auto grid max-w-7xl gap-5 rounded-2xl border border-paper/20 bg-white p-5 md:grid-cols-[1fr_2fr] md:p-8">
          <div><h2 id="forex-volume-title" className="font-serif text-3xl">{(native?.volume ?? (pt ? "Quanto o Forex movimenta?" : "How much trades in FX?"))}</h2><p className="mt-3 text-3xl font-bold">{(native?.number ?? (pt ? "US$ 9,6 trilhões/dia" : "US$9.6 trillion/day"))}</p></div>
          <p className="max-w-3xl leading-7">{(native?.context ?? (pt ? "Média global de abril de 2025, segundo o BIS. O valor é o giro de balcão e inclui spot, swaps, forwards, opções e outros instrumentos de câmbio; não é volume em tempo real nem volume exclusivo do varejo. A mesma pesquisa coloca o dólar em um dos lados de aproximadamente 89% das transações." : "Worldwide April 2025 daily average from the BIS. This is OTC turnover across spot, swaps, forwards, options and other FX instruments, not a live volume figure or a retail-only measure. The US dollar was on one side of roughly 89% of trades."))}{" "}{native ? null : <a className="underline" href={bishref}>{pt ? "Ver a pesquisa do BIS" : "See the BIS survey"}</a>}</p>
        </div>
      </section>
      <section id="forex-perguntas" className="scroll-mt-24 px-4 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <FaqEditorialHeading art="lobo"><h2 className="font-serif text-4xl">{(native?.faqTitle ?? (pt ? "Perguntas frequentes sobre Forex" : "Frequently asked questions about Forex"))}</h2></FaqEditorialHeading>
          <div className="mt-5 grid items-start gap-3 lg:grid-cols-2">
            {(native?.faq ?? faq[pt ? "pt" : "en"]).map(([question, answer]) => (
              <details key={question} className="rounded-xl border border-paper/20 bg-white px-5">
                <summary className="min-h-12 cursor-pointer py-4 font-bold">{question}</summary>
                <p className="pb-5 text-sm leading-7 text-paper/85">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
