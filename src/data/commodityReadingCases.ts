export type CommodityReadingSlug = "commodities" | "ouro" | "petroleo";

export type CommodityReadingContent = {
  eyebrow: string;
  title: string;
  caseTitle: string;
  scenario: string;
  takeaway: string;
  monitorTitle: string;
  monitor: readonly { title: string; detail: string }[];
  disclaimer: string;
};

type ReadingLanguage = "pt" | "en" | "es";
type ReadingCase = Omit<CommodityReadingContent, "eyebrow" | "monitorTitle" | "disclaimer">;

const labels = {
  pt: {
    eyebrow: "Exemplo didático",
    monitorTitle: "O que acompanhar",
    disclaimer: "Números fictícios para fins educacionais; não são cotações, projeções ou recomendações.",
  },
  en: {
    eyebrow: "Worked example",
    monitorTitle: "What to watch",
    disclaimer: "Hypothetical figures for education; not market quotes, forecasts, or recommendations.",
  },
  es: {
    eyebrow: "Ejemplo práctico",
    monitorTitle: "Qué observar",
    disclaimer: "Cifras ficticias con fines educativos; no son cotizaciones, previsiones ni recomendaciones.",
  },
} satisfies Record<ReadingLanguage, Pick<CommodityReadingContent, "eyebrow" | "monitorTitle" | "disclaimer">>;

const cases = {
  commodities: {
    pt: {
      title: "O preço à vista não é o retorno da estratégia",
      caseTitle: "Como o futuro pode cair com o preço à vista estável?",
      scenario: "Imagine uma commodity a US$ 100 à vista e um contrato futuro a US$ 105. Você acompanha uma posição comprada nesse contrato. No vencimento, o preço à vista continua em US$ 100 e o futuro converge para o mesmo valor.",
      takeaway: "O contrato recuou US$ 5 por unidade, ou 4,76% sobre a cotação inicial, embora o preço à vista não tenha mudado. Esse percentual não é o retorno sobre a margem depositada nem o resultado de um fundo, que depende da metodologia de rolagem, das garantias e dos custos.",
      monitor: [
        { title: "Curva de futuros", detail: "Compare os vencimentos para ver se os preços sobem ou descem ao longo da curva e como essa diferença muda." },
        { title: "Oferta física e estoques", detail: "Cruze estoques, sazonalidade e gargalos de transporte para entender por que a entrega imediata e a futura têm preços diferentes." },
        { title: "Instrumento e rolagem", detail: "Confira qual contrato o produto acompanha, quando troca de vencimento e quais custos o separam do preço à vista." },
      ],
    },
    en: {
      title: "Spot prices and strategy returns are not the same",
      caseTitle: "How can futures fall when the spot price is flat?",
      scenario: "Imagine a commodity trading at US$100 spot and a futures contract at US$105. You follow a long position in that contract. At expiry, spot is still US$100 and the futures price converges to the same level.",
      takeaway: "The contract fell by US$5 per unit, or 4.76% of its initial quoted price, even though spot did not move. That percentage is neither the return on posted margin nor the return on a fund, which depends on its rolling method, collateral, and costs.",
      monitor: [
        { title: "Futures curve", detail: "Compare maturities to see whether prices rise or fall along the curve and how that gap changes." },
        { title: "Physical supply and inventories", detail: "Look at inventories, seasonal trends, and transport bottlenecks to explain price differences between immediate and future delivery." },
        { title: "Instrument and roll", detail: "Check which contract the product tracks, when it switches maturities, and which costs separate it from the spot price." },
      ],
    },
    es: {
      title: "El precio al contado no es el rendimiento de la estrategia",
      caseTitle: "¿Cómo puede caer el futuro sin que cambie el precio al contado?",
      scenario: "Imagina una materia prima a US$ 100 al contado y un contrato de futuros a US$ 105. Sigues una posición compradora en ese contrato. Al vencimiento, el precio al contado sigue en US$ 100 y el futuro converge a ese mismo nivel.",
      takeaway: "El contrato cayó US$ 5 por unidad, un 4,76% sobre su cotización inicial, aunque el precio al contado no se movió. Ese porcentaje no es la rentabilidad sobre el margen depositado ni la de un fondo, que depende de cómo renueva los contratos, las garantías y los costes.",
      monitor: [
        { title: "Curva de futuros", detail: "Compara vencimientos para ver si los precios suben o bajan a lo largo de la curva y cómo cambia esa diferencia." },
        { title: "Oferta física e inventarios", detail: "Cruza inventarios, estacionalidad y cuellos de botella del transporte para entender por qué difieren los precios de entrega inmediata y futura." },
        { title: "Instrumento y renovación", detail: "Comprueba qué contrato sigue el producto, cuándo cambia de vencimiento y qué costes lo separan del precio al contado." },
      ],
    },
  },
  ouro: {
    pt: {
      title: "A mesma alta do ouro pode virar queda em reais",
      caseTitle: "Ouro em dólar +5%, dólar em real −5%",
      scenario: "Imagine que o ouro passe de US$ 2.000 para US$ 2.100 por onça troy, enquanto o dólar cai de R$ 5,00 para R$ 4,75. Sem proteção cambial, a conversão vai de R$ 10.000 para R$ 9.975 por onça, antes de custos.",
      takeaway: "O ouro subiu 5% em dólares, mas caiu 0,25% em reais. Os dois movimentos se multiplicam: 1,05 × 0,95 = 0,9975. Juros reais podem ajudar a explicar o preço em dólar, mas não eliminam o efeito da moeda nem determinam sozinhos a direção do metal.",
      monitor: [
        { title: "Juros reais dos EUA", detail: "Acompanhe o rendimento de títulos indexados à inflação: quando sobe, tende a elevar o custo de oportunidade de manter um ativo sem cupom." },
        { title: "USD/BRL e proteção cambial", detail: "Separe a variação do metal da variação do dólar e verifique se o veículo usado neutraliza parte do câmbio." },
        { title: "Quem compra e por quê", detail: "Observe fluxos de fundos, compras de bancos centrais e busca por proteção; esses fatores podem contrariar o sinal dos juros." },
      ],
    },
    en: {
      title: "A gold rally in dollars can turn into a loss in reais",
      caseTitle: "Gold in dollars +5%, dollar in reais −5%",
      scenario: "Imagine gold rising from US$2,000 to US$2,100 per troy ounce while the dollar falls from R$5.00 to R$4.75. Without a currency hedge, the converted price moves from R$10,000 to R$9,975 per ounce, before costs.",
      takeaway: "Gold gained 5% in dollars but fell 0.25% in Brazilian reais. The moves compound: 1.05 × 0.95 = 0.9975. Real yields can help explain the dollar price, but they neither remove currency exposure nor determine gold’s direction on their own.",
      monitor: [
        { title: "U.S. real yields", detail: "Watch yields on inflation-linked Treasuries: rising yields tend to increase the opportunity cost of holding an asset that pays no coupon." },
        { title: "USD/BRL and currency hedging", detail: "Separate the move in gold from the move in the dollar, and check whether the product hedges part of the currency exposure." },
        { title: "Who is buying and why", detail: "Watch fund flows, central bank purchases, and demand for protection; these factors can pull against the signal from yields." },
      ],
    },
    es: {
      title: "Una subida del oro en dólares puede ser una caída en reales",
      caseTitle: "Oro en dólares +5%, dólar en reales −5%",
      scenario: "Imagina que el oro sube de US$ 2.000 a US$ 2.100 por onza troy y que el dólar baja de R$ 5,00 a R$ 4,75. Sin cobertura cambiaria, el precio convertido pasa de R$ 10.000 a R$ 9.975 por onza, antes de costes.",
      takeaway: "El oro subió un 5% en dólares, pero cayó un 0,25% en reales brasileños. Ambos movimientos se multiplican: 1,05 × 0,95 = 0,9975. Los tipos reales pueden ayudar a explicar el precio en dólares, pero no eliminan la exposición cambiaria ni determinan por sí solos la dirección del oro.",
      monitor: [
        { title: "Tipos reales de EE. UU.", detail: "Sigue el rendimiento de los bonos del Tesoro ligados a la inflación: si aumenta, suele elevar el coste de oportunidad de mantener un activo que no paga cupón." },
        { title: "USD/BRL y cobertura cambiaria", detail: "Separa el movimiento del metal del movimiento del dólar y comprueba si el vehículo cubre parte de la exposición cambiaria." },
        { title: "Quién compra y por qué", detail: "Observa los flujos de fondos, las compras de bancos centrales y la demanda de protección; pueden contrarrestar la señal de los tipos reales." },
      ],
    },
  },
  petroleo: {
    pt: {
      title: "Uma surpresa nos estoques não determina a direção",
      caseTitle: "Esperava-se alta de 2 milhões; houve queda de 1 milhão",
      scenario: "Em um relatório semanal fictício, a expectativa era de aumento de 2 milhões de barris nos estoques de petróleo bruto dos EUA. O dado mostra queda de 1 milhão: 3 milhões de barris abaixo do esperado. No mesmo relatório, os estoques de gasolina sobem.",
      takeaway: "A surpresa no bruto não prova que o consumo final acelerou. Ela pode refletir mais processamento nas refinarias ou menos importações, enquanto o acúmulo de gasolina pede investigação. O preço ainda pode cair se outros dados enfraquecerem a leitura de demanda ou se a surpresa já estiver parcialmente no preço.",
      monitor: [
        { title: "Composição do relatório", detail: "Leia bruto, gasolina e destilados junto com processamento das refinarias e fluxos de importação e exportação." },
        { title: "Expectativa, sazonalidade e tendência", detail: "Compare o dado com o consenso e com outras semanas; uma única leitura é pouco para confirmar mudança estrutural." },
        { title: "Brent, WTI e curva", detail: "Observe se o movimento aparece nos dois referenciais e nos vencimentos próximos e distantes; choques regionais não precisam mover tudo do mesmo jeito." },
      ],
    },
    en: {
      title: "A surprise in inventories does not settle the direction",
      caseTitle: "A two-million-barrel build was expected; stocks fell by one million",
      scenario: "In a hypothetical weekly report, U.S. crude inventories were expected to rise by two million barrels. The report shows a fall of one million, three million barrels below expectations. Gasoline inventories rise in the same report.",
      takeaway: "The crude surprise does not prove that final consumption picked up. It may reflect higher refinery runs or lower imports, while the gasoline build warrants a closer look. Prices can still fall if other data point to weaker demand or if the surprise was already partly priced in.",
      monitor: [
        { title: "Report breakdown", detail: "Read crude, gasoline, and distillate stocks alongside refinery runs and import and export flows." },
        { title: "Expectations, seasonality, and trend", detail: "Compare with consensus and prior weeks; a single reading is not enough to show a structural change." },
        { title: "Brent, WTI, and the curve", detail: "Check both benchmarks and near- and far-dated contracts; a regional disruption does not have to move them all the same way." },
      ],
    },
    es: {
      title: "Una sorpresa en los inventarios no determina la dirección",
      caseTitle: "Se esperaba un aumento de 2 millones; los inventarios cayeron 1 millón",
      scenario: "En un informe semanal ficticio, se esperaba un aumento de 2 millones de barriles en los inventarios de crudo de EE. UU. El dato muestra una caída de 1 millón: 3 millones de barriles menos de lo esperado. En el mismo informe suben las existencias de gasolina.",
      takeaway: "La sorpresa del crudo no demuestra que el consumo final haya repuntado. Puede reflejar más actividad en las refinerías o menos importaciones, mientras que el aumento de las existencias de gasolina requiere otra lectura. El precio aún puede caer si otros datos apuntan a una demanda más débil o si el mercado ya anticipaba parte de la sorpresa.",
      monitor: [
        { title: "Composición del informe", detail: "Lee los inventarios de crudo, gasolina y destilados junto con la actividad de refinación y los flujos de importación y exportación." },
        { title: "Expectativas, estacionalidad y tendencia", detail: "Compara con el consenso y con semanas anteriores; una sola lectura no confirma un cambio estructural." },
        { title: "Brent, WTI y curva de futuros", detail: "Observa ambos referentes y los vencimientos cercanos y lejanos; un choque regional no tiene por qué moverlos a todos igual." },
      ],
    },
  },
} satisfies Record<CommodityReadingSlug, Record<ReadingLanguage, ReadingCase>>;

export function getCommodityReadingContent(slug: string, locale: string): CommodityReadingContent | null {
  const language = locale.toLowerCase().split(/[-_]/, 1)[0];
  if (language !== "pt" && language !== "en" && language !== "es") return null;
  if (slug !== "commodities" && slug !== "ouro" && slug !== "petroleo") return null;
  return { ...labels[language], ...cases[slug][language] };
}
