// Map centers use [longitude, latitude]. These are editorial landmarks, not limit polygons or live data.
const oilRoutes = "https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints";

export const marketAtlasCommodities = {
  petroleo: {
    pt: {
      title: "Petróleo: referências de preço e rotas físicas",
      intro: "Do Mar do Norte ao estreito de Ormuz, veja onde referências de preço, armazenamento e transporte se encontram. Os pontos do mapa não representam fluxos em tempo real.",
      faq: [
        ["Qual é a diferença entre Brent e WTI?", "Brent é uma referência de precificação internacional. WTI é uma referência norte-americana; o futuro de WTI da NYMEX tem entrega física em Cushing. Qualidade, localização e logística ajudam a explicar o diferencial de preços."],
        ["O que os estoques em Cushing dizem sobre o mercado?", "Eles dão contexto à oferta disponível no ponto de entrega do WTI. Não representam todos os estoques dos Estados Unidos nem explicam sozinhos a direção do preço."],
        ["Por que estreitos e canais aparecem neste mapa?", "Concentram o tráfego em rotas marítimas. Um desvio pode alongar a viagem e aumentar frete e seguro, mesmo sem reduzir a produção de petróleo."],
        ["Petróleo bruto e derivados têm o mesmo preço?", "Não. Gasolina e diesel são produtos refinados e têm seus próprios mercados. Capacidade de refino, estoques, demanda e especificações podem afastar o preço dos derivados do preço do petróleo bruto."],
        ["O que os vencimentos do petróleo mostram?", "Contratos para meses diferentes podem ter preços distintos. A curva mostra como o mercado precifica cada prazo e não é uma previsão garantida do preço à vista futuro."],
        ["Anúncios de produção mudam a oferta imediatamente?", "Não necessariamente. Metas anunciadas, produção efetiva e carregamentos são medidas diferentes. O mercado também reage à distância entre o que esperava e o que foi anunciado."],
      ],
    },
    en: {
      title: "Crude oil: benchmarks and physical routes",
      intro: "From the North Sea to the Strait of Hormuz, explore where benchmarks, storage and shipping meet. Map markers do not represent live flows.",
      faq: [
        ["How do Brent and WTI differ?", "Brent is an international pricing benchmark. WTI is a North American benchmark; NYMEX WTI futures are physically delivered at Cushing. Quality, location and logistics help explain the price spread."],
        ["What do Cushing inventories tell us?", "They provide context for available supply at the WTI delivery point. They do not represent all U.S. inventories or determine the direction of prices on their own."],
        ["Why does the map show straits and canals?", "They concentrate traffic in key shipping routes. Rerouting can lengthen voyages and increase freight and insurance costs even if crude production stays unchanged."],
        ["Do crude oil and refined products have the same price?", "No. Gasoline and diesel are refined products with distinct markets. Refining capacity, inventories, demand and specifications can pull product prices away from the crude price."],
        ["What do oil futures expiries show?", "Contracts for different months can trade at different prices. The curve shows how the market prices each delivery month; it is not a guaranteed forecast of future spot prices."],
        ["Do production announcements immediately change supply?", "Not necessarily. Announced targets, actual output and cargo loadings are different measures. Prices also react to how the announcement compares with expectations."],
      ],
    },
    points: [
      {
        code: "CUSHING", center: [-96.77, 35.98],
        name: ["Cushing · WTI", "Cushing · WTI"],
        body: ["O ponto de entrega física do futuro de WTI reúne infraestrutura de dutos e armazenamento em Oklahoma.", "The physical delivery point for WTI futures is a pipeline and storage hub in Oklahoma."],
        href: "https://www.cmegroup.com/education/courses/introduction-to-crude-oil/crude-oil-fundamentals/delivery-of-wti-futures", source: "CME Group",
      },
      {
        code: "NORTH-SEA", center: [2.0, 60.4],
        name: ["Mar do Norte · Brent", "North Sea · Brent"],
        body: ["A ICE identifica o Mar do Norte como o polo de negociação do contrato futuro de Brent, referência para o petróleo bruto.", "ICE lists the North Sea as the trading hub for its Brent futures contract, a crude oil benchmark."],
        href: "https://www.ice.com/products/219/Brent-Crude-Futures", source: "ICE",
      },
      {
        code: "HORMUZ", center: [56.45, 26.55],
        name: ["Estreito de Ormuz", "Strait of Hormuz"],
        body: ["Passagem marítima na saída do Golfo Pérsico. Restrições à navegação podem atrasar cargas e elevar custos logísticos.", "A shipping passage at the mouth of the Persian Gulf. Navigation restrictions can delay cargoes and raise logistics costs."],
        href: oilRoutes, source: "EIA",
      },
      {
        code: "SUEZ", center: [32.34, 30.46],
        name: ["Canal de Suez · SUMED", "Suez Canal · SUMED"],
        body: ["O canal conecta o Mar Vermelho ao Mediterrâneo. O oleoduto SUMED é uma rota distinta para o petróleo bruto entre o golfo de Suez e o Mediterrâneo.", "The canal connects the Red Sea and Mediterranean. The SUMED pipeline is a separate crude route between the Gulf of Suez and the Mediterranean."],
        href: oilRoutes, source: "EIA",
      },
      {
        code: "MALACCA", center: [101.1, 2.7],
        name: ["Estreito de Malaca", "Strait of Malacca"],
        body: ["Corredor marítimo entre o oceano Índico e o Pacífico que conecta rotas de abastecimento a mercados asiáticos.", "A shipping corridor linking the Indian and Pacific oceans and connecting supply routes to Asian markets."],
        href: oilRoutes, source: "EIA",
      },
    ],
  },
  commodities: {
    pt: {
      title: "Commodities: a cadeia que forma os preços",
      intro: "Explore polos de produção, exportação e negociação de grãos, metais e energia. Uma referência de bolsa e um preço físico local respondem a fatores diferentes.",
      faq: [
        ["O que é uma commodity?", "É uma matéria-prima negociada de acordo com especificações, como soja, cobre ou gás natural. A padronização facilita a comparação, mas qualidade, origem e local de entrega ainda podem afetar o preço."],
        ["Qual é a diferença entre preço à vista e futuro?", "O preço à vista se refere à negociação com entrega próxima. O futuro segue regras padronizadas de um contrato com vencimento definido e pode prever entrega física ou liquidação financeira."],
        ["Por que a soja no porto pode ter outro preço que em Chicago?", "A diferença entre o preço físico local e a referência futura é chamada de base. Frete, armazenagem, qualidade e oferta e demanda locais podem mudar essa diferença."],
        ["A safra move os preços agrícolas do mesmo jeito todo ano?", "Não. Clima, calendário de plantio e colheita, estoques e demanda alteram a oferta disponível. Uma colheita maior só é parte do quadro: as expectativas e o ritmo de exportação também importam."],
        ["Por que grãos, metais e energia podem divergir?", "Cada grupo tem sua própria demanda, oferta e capacidade de armazenagem. Safras afetam grãos; mineração e atividade industrial pesam nos metais; clima e infraestrutura têm impacto sobre o gás natural."],
        ["Comprar um fundo de commodities é o mesmo que comprar a matéria-prima?", "Não necessariamente. Um fundo pode usar futuros, deter ativos físicos ou investir em empresas do setor, conforme sua estratégia. Custos e, quando aplicável, a troca de vencimentos ajudam a explicar diferenças de retorno."],
      ],
    },
    en: {
      title: "Commodities: the supply chains behind prices",
      intro: "Explore production, export and trading hubs for grains, metals and energy. An exchange benchmark and a local physical price respond to different factors.",
      faq: [
        ["What is a commodity?", "It is a raw material traded to specifications, such as soybeans, copper or natural gas. Standardization makes prices easier to compare, but quality, origin and place of delivery can still affect prices."],
        ["How are spot and futures prices different?", "Spot is a price for near-term delivery. Futures are standardized contracts with a defined expiry and may be physically or financially settled."],
        ["Why can the soybean price at a port differ from Chicago?", "The difference between a local cash price and the futures benchmark is called the basis. Freight, storage, quality and local supply and demand can change that difference."],
        ["Do harvests affect agricultural prices the same way every year?", "No. Weather, planting and harvest schedules, inventories and demand shape available supply. A larger harvest is only part of the picture: expectations and the pace of exports also matter."],
        ["Why can grains, metals and energy move differently?", "Each has distinct supply, demand and storage constraints. Harvests affect grains, mining and industry matter for metals, and weather and infrastructure can affect natural gas."],
        ["Is a commodity fund the same as owning the raw material?", "Not necessarily. A fund may use futures, hold physical assets or own sector companies, depending on its strategy. Costs and, where applicable, rolling futures can explain differences in returns."],
      ],
    },
    points: [
      {
        code: "SANTOS", center: [-46.31, -23.96],
        name: ["Santos · soja brasileira", "Santos · Brazilian soybeans"],
        body: ["O porto brasileiro dá nome a uma referência de soja FOB. Um contrato ligado a Santos e outro ligado a Chicago não medem necessariamente o mesmo preço físico.", "The Brazilian port gives its name to a FOB soybean benchmark. Contracts linked to Santos and Chicago do not necessarily track the same physical price."],
        href: "https://www.cmegroup.com/articles/faqs/faq-south-american-soybean-futures.html", source: "CME Group",
      },
      {
        code: "CHICAGO", center: [-87.63, 41.88],
        name: ["Chicago · grãos", "Chicago · grains"],
        body: ["A CBOT é referência para futuros agrícolas, incluindo soja. A cotação do contrato pode diferir do preço recebido por um produtor.", "CBOT is a benchmark venue for agricultural futures, including soybeans. Its contract price can differ from the price received by a producer."],
        href: "https://www.cmegroup.com/markets/agriculture/oilseeds/soybean/specs", source: "CME Group",
      },
      {
        code: "ESCONDIDA", center: [-69.06, -24.27],
        name: ["Escondida · cobre chileno", "Escondida · Chilean copper"],
        body: ["A mina de Escondida ilustra o papel da mineração chilena na oferta mundial de cobre. Produção na mina e preço na bolsa são etapas distintas da cadeia.", "The Escondida mine illustrates Chilean mining’s role in global copper supply. Mine output and exchange pricing are separate stages of the supply chain."],
        href: "https://eros.usgs.gov/earthshots/escondida-mine-chile", source: "USGS",
      },
      {
        code: "LONDON-METALS", center: [-0.08, 51.51],
        name: ["Londres · metais industriais", "London · industrial metals"],
        body: ["A London Metal Exchange é referência para contratos de metais como o cobre. A entrega física da LME utiliza uma rede internacional de armazéns, não apenas Londres.", "The London Metal Exchange is a benchmark for contracts in metals such as copper. LME physical delivery relies on an international warehouse network, not just London."],
        href: "https://www.lme.com/Metals/Non-ferrous/LME-Copper", source: "LME",
      },
      {
        code: "HENRY-HUB", center: [-92.05, 29.92],
        name: ["Henry Hub · gás natural", "Henry Hub · natural gas"],
        body: ["Esse polo da Louisiana serve de referência para futuros de gás natural nos Estados Unidos. A cotação não é automaticamente o preço pago por consumidores em outras regiões.", "This Louisiana hub is a benchmark for U.S. natural gas futures. Its quote is not automatically the price consumers pay in other regions."],
        href: "https://www.cmegroup.com/markets/energy/natural-gas/natural-gas.html", source: "CME Group",
      },
    ],
  },
} as const;
