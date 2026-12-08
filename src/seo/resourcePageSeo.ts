type Copy = { title: string; description: string };
type Localized = readonly [Copy, Copy, Copy];

const resources: Record<string, Localized> = {
  "/ferramentas/calculadora-forex": [
    { title: "Calculadora Forex: risco, lote e pips", description: "Simule valor por pip, tamanho da posição, risco e alvos cambiais antes de operar. Ajuste a moeda da conta e a distância do stop." },
    { title: "Forex calculator: risk, lot size and pips", description: "Estimate pip value, position size, trade risk and targets for a currency pair using your account currency and stop distance." },
    { title: "Calculadora Forex: riesgo, lotes y pips", description: "Estima el valor por pip, el tamaño de posición, el riesgo y los objetivos según la moneda de tu cuenta y la distancia del stop." },
  ],
  "/ferramentas/calculadora-juros-compostos": [
    { title: "Calculadora de juros compostos", description: "Projete a evolução do patrimônio com capital inicial, aportes, taxa e prazo. Compare o valor nominal com o poder de compra após a inflação." },
    { title: "Compound interest calculator", description: "Model wealth from an initial balance, contributions, return and time. Compare nominal balances with inflation-adjusted purchasing power." },
    { title: "Calculadora de interés compuesto", description: "Proyecta tu patrimonio con capital inicial, aportes, tasa y plazo, y compara el valor nominal con el poder adquisitivo ajustado por inflación." },
  ],
  "/ferramentas/raio-x-carteira-global": [
    { title: "Raio-X da Carteira Global", description: "Visualize como seus investimentos se concentram por moeda, mercado e classe de ativo e avalie a diversificação da carteira." },
    { title: "Global Portfolio X-Ray", description: "See how investments are concentrated by currency, market and asset class, and review the diversification of your global portfolio." },
    { title: "Radiografía de la cartera global", description: "Visualiza la concentración de tus inversiones por moneda, mercado y clase de activo, y evalúa la diversificación de tu cartera." },
  ],
  "/ferramentas/calendario-economico": [
    { title: "Calendário econômico", description: "Consulte o horário de decisões de juros e divulgações de emprego, inflação e outros indicadores que movimentam os mercados globais." },
    { title: "Economic calendar", description: "Find the scheduled times for rate decisions, employment and inflation reports, and other releases that move markets." },
    { title: "Calendario económico", description: "Consulta los horarios de decisiones de tipos y publicaciones de empleo, inflación y otros indicadores que mueven los mercados." },
  ],
  "/eventos": [
    { title: "Eventos presenciais", description: "Veja a programação dos encontros presenciais sobre economia global, Forex, criptoativos e patrimônio, com a metodologia Formiga, Lobo e Harpia." },
    { title: "In-person events", description: "Explore Varejo Investidor's in-person sessions on the global economy, Forex, crypto and wealth building." },
    { title: "Eventos presenciales", description: "Consulta la programación de encuentros sobre economía global, Forex, criptoactivos y patrimonio de Varejo Investidor." },
  ],
  "/reels/pos-padrao-ouro": [
    { title: "Pós-padrão-ouro | Reels Studio", description: "Veja a apresentação em vídeo sobre a transição para o sistema monetário pós-padrão-ouro." },
    { title: "After the gold standard | Reels Studio", description: "Watch a video presentation about the transition away from the gold standard." },
    { title: "Después del patrón oro | Reels Studio", description: "Mira una presentación en vídeo sobre la transición al sistema monetario posterior al patrón oro." },
  ],
};

const forexAliases = new Set(["/calculadora-de-risco", "/ferramentas/calculadora-de-risco", "/ferramentas/lote-correto-forex"]);

export function resourcePageSeo(path: string, locale: string): Copy | null {
  const row = resources[forexAliases.has(path) ? "/ferramentas/calculadora-forex" : path];
  if (!row) return null;
  const copy = row[locale === "pt" ? 0 : locale === "es" ? 2 : 1];
  return path.startsWith("/reels/") ? copy : { title: copy.title + " | Varejo Investidor", description: copy.description };
}
