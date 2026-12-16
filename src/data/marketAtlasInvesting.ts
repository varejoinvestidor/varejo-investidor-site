export const marketAtlasInvesting = {
  etfs: {
    pt: {
      title: "Mapa global dos ETFs",
      intro: "Explore onde os ETFs são listados e regulados. O país da bolsa, o domicílio jurídico do fundo e a origem dos ativos da carteira podem ser três lugares diferentes.",
      faq: [
        ["Qual é a diferença entre índice e ETF?", "O índice é uma régua, com metodologia própria. O ETF é o veículo negociado em bolsa: ele tem carteira, custos e preço de negociação. Muitos ETFs seguem índices, mas nem todo ETF tem gestão passiva."],
        ["Listagem, domicílio e exposição são a mesma coisa?", "Não. Listagem é onde a cota negocia; domicílio é onde o fundo foi constituído; exposição descreve de onde vem seu risco econômico. Um só fundo pode ter listagens em várias bolsas."],
        ["Por que a cota pode negociar acima ou abaixo do patrimônio por cota?", "O preço nasce das ordens em bolsa; o patrimônio líquido por cota deriva da avaliação da carteira. Horários diferentes entre mercados e menor liquidez podem ampliar o ágio ou o deságio observado."],
        ["Qual é a diferença entre spread, taxa e erro de aderência?", "Spread é a diferença entre a melhor compra e a melhor venda; a taxa incide sobre o fundo. O erro de aderência mede quanto varia a diferença de retorno entre o ETF e o índice ao longo do tempo."],
        ["Comprar em reais elimina o câmbio?", "Não. A moeda de negociação não determina a exposição da carteira. Um ETF cotado em reais pode refletir variações cambiais; uma classe com hedge busca reduzi-las conforme seu mandato."],
        ["Acumulação e distribuição mudam a exposição?", "A classe de acumulação reinveste os rendimentos no fundo; a de distribuição paga valores aos cotistas, conforme as regras do produto. Fundos com a mesma classe ainda podem ter carteiras e riscos diferentes."],
      ],
    },
    en: {
      title: "Global ETF map",
      intro: "Explore where ETFs are listed and regulated. The exchange, the fund's legal domicile, and the countries represented in its holdings can all differ.",
      faq: [
        ["How does an index differ from an ETF?", "An index is a benchmark with its own methodology. An ETF is a vehicle traded on an exchange, with holdings, costs and a market price. Many ETFs track indexes, but not every ETF is passive."],
        ["Are listing venue, domicile and exposure the same?", "No. Listing venue is where shares trade; domicile is where the fund was established; exposure describes where its economic risk comes from. One fund can be listed on multiple exchanges."],
        ["Why might an ETF trade above or below net asset value?", "Exchange orders determine the trading price; net asset value per share reflects the value of the portfolio. Different market hours and lower liquidity can widen the apparent premium or discount."],
        ["How do spread, fees and tracking error differ?", "The spread is the gap between the best bid and ask; fees are charged to the fund. Tracking error measures how much the return gap between an ETF and its index varies over time."],
        ["Does buying in reais remove currency risk?", "No. The trading currency does not determine a portfolio's exposure. An ETF quoted in reais can reflect FX changes; a hedged class aims to reduce that exposure according to its mandate."],
        ["How do accumulating and distributing classes differ?", "Accumulating classes reinvest income in the fund; distributing classes pay investors under the product's terms. Funds with the same class structure can still hold different assets and carry different risks."],
      ],
    },
    points: [
      { code: "BRA", center: [-46.63, -23.55], name: ["São Paulo · B3", "São Paulo · B3"], body: ["A B3 lista fundos de índice de diferentes exposições. Uma listagem brasileira não significa que a carteira invista apenas no Brasil.", "B3 lists index funds with different exposures. A Brazilian listing does not mean the portfolio invests only in Brazil."], href: "https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/etf-de-renda-variavel.htm", source: "B3" },
      { code: "USA", center: [-74.01, 40.71], name: ["Nova York · Listagem", "New York · Listing"], body: ["A SEC explica a diferença entre preço de tela e valor patrimonial e como spreads e custos afetam a negociação de cotas.", "The SEC explains market prices versus net asset value and how spreads and costs affect share trading."], href: "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-24", source: "SEC · Investor.gov" },
      { code: "IRL", center: [-6.26, 53.35], name: ["Dublin · Domicílio UCITS", "Dublin · UCITS domicile"], body: ["A Irlanda autoriza fundos no regime europeu UCITS, incluindo ETFs. O domicílio irlandês não indica em que bolsa a cota é negociada nem onde estão os ativos.", "Ireland authorizes funds under the European UCITS framework, including ETFs. Irish domicile does not specify the listing exchange or the location of holdings."], href: "https://www.centralbank.ie/regulation/industry-market-sectors/funds/ucits", source: "Central Bank of Ireland" },
      { code: "JPN", center: [139.77, 35.68], name: ["Tóquio · ETFs na JPX", "Tokyo · JPX ETFs"], body: ["A Tokyo Stock Exchange mantém uma lista de ETFs por tipo de exposição. A descrição do índice ajuda a distinguir o mercado da cota do mercado dos ativos.", "The Tokyo Stock Exchange lists ETFs by exposure type. Index descriptions help distinguish the share's trading venue from the markets represented in the fund."], href: "https://www.jpx.co.jp/english/equities/products/index.html", source: "Japan Exchange Group" },
      { code: "AUS", center: [151.21, -33.87], name: ["Sydney · Produtos listados", "Sydney · Listed products"], body: ["Na ASX, ETFs são uma categoria de produtos negociados em bolsa. O documento do produto é o que descreve exposição, estrutura e riscos.", "On the ASX, ETFs are one category of exchange-traded products. The product disclosure document describes exposure, structure and risks."], href: "https://www.asx.com.au/markets/trade-our-cash-market/overview/etfs-and-other-etps", source: "ASX" },
    ],
  },
  cripto: {
    pt: {
      title: "Mapa global dos criptoativos",
      intro: "O protocolo pode ser global, mas custódia, intermediação e veículos de bolsa têm jurisdições próprias. Este mapa separa a rede das regras aplicáveis ao serviço ou produto.",
      faq: [
        ["O que muda entre comprar cripto e ter um ETP?", "Na aquisição direta, a titularidade e a possibilidade de movimentação dependem do arranjo de custódia. No ETP, o investidor tem uma participação no produto financeiro, não controle das chaves do ativo subjacente."],
        ["Custódia em corretora e autocustódia são a mesma coisa?", "Não. A custódia por terceiro depende de sua operação e dos termos do serviço. Na autocustódia, quem controla as chaves assume a responsabilidade por sua guarda, recuperação e uso."],
        ["Uma stablecoin vale sempre uma unidade da moeda de referência?", "Não. Paridade é um objetivo do desenho do ativo. Sua manutenção depende, entre outros fatores, das reservas ou do mecanismo econômico, da possibilidade de resgate e da liquidez."],
        ["Por que a mesma cripto tem preços diferentes em duas plataformas?", "Cada plataforma tem ordens, liquidez, custos e pares de negociação próprios. A moeda de cotação e o horário também afetam uma comparação."],
        ["Negociação 24 horas significa liquidez constante?", "Não. A atividade de redes e de muitas plataformas pode continuar sem horário bancário, mas a profundidade dos livros de ofertas varia; produtos listados seguem a sessão de sua bolsa."],
        ["Uma licença cobre todo produto oferecido por uma plataforma?", "Não necessariamente. A autorização pode depender da entidade jurídica, do serviço, do produto e da jurisdição. Um registro não é garantia de solvência nem de retorno."],
      ],
    },
    en: {
      title: "Global cryptoasset map",
      intro: "A protocol can be global while custody, intermediation and exchange-traded products remain jurisdiction-specific. This map separates the network from the rules applicable to each service or product.",
      faq: [
        ["How does buying a cryptoasset differ from holding an ETP?", "With direct acquisition, ownership and transfer depend on the custody arrangement. With an ETP, the investor holds an interest in the financial product, not control of the underlying asset's keys."],
        ["Are exchange custody and self-custody the same?", "No. Third-party custody depends on the provider's operations and terms. In self-custody, whoever controls the keys is responsible for their safekeeping, recovery and use."],
        ["Is a stablecoin always worth one unit of its reference currency?", "No. A peg is a design objective. Maintaining it depends in part on reserves or economic mechanisms, redemption access and liquidity."],
        ["Why can two platforms quote the same asset at different prices?", "Each platform has its own orders, liquidity, costs and trading pairs. The quote currency and time of observation can also affect the comparison."],
        ["Does round-the-clock trading mean constant liquidity?", "No. Networks and many venues can operate beyond banking hours, but order-book depth varies. Listed products follow their exchange's trading session."],
        ["Does a license cover every product a platform offers?", "Not necessarily. Authorization can depend on the legal entity, service, product and jurisdiction. Registration is not a guarantee of solvency or returns."],
      ],
    },
    points: [
      { code: "BRA", center: [-47.88, -15.79], name: ["Brasília · Prestadores de serviços", "Brasília · Service providers"], body: ["O Banco Central reúne orientações sobre prestadores de serviços de ativos virtuais. O enquadramento de um token como valor mobiliário é uma questão distinta.", "Brazil's central bank publishes guidance on virtual asset service providers. Whether a token qualifies as a security is a separate question."], href: "https://www.bcb.gov.br/detalhenoticia/20918/nota?s=08", source: "Banco Central do Brasil" },
      { code: "USA", center: [-77.04, 38.91], name: ["Washington · ETPs à vista", "Washington · Spot ETPs"], body: ["A SEC autorizou mudanças nas regras de listagem e negociação para ETPs de bitcoin à vista. A decisão sobre o produto não é aprovação do bitcoin como investimento.", "The SEC approved listing and trading rule changes for spot bitcoin ETPs. That product decision did not endorse bitcoin as an investment."], href: "https://www.sec.gov/newsroom/speeches-statements/gensler-statement-spot-bitcoin-011023", source: "SEC" },
      { code: "FRA", center: [2.35, 48.86], name: ["Paris · Regime europeu MiCA", "Paris · EU MiCA framework"], body: ["A ESMA reúne materiais sobre o MiCA, marco europeu para categorias de criptoativos, emissores e prestadores de serviços abrangidos.", "ESMA publishes material on MiCA, the EU framework for covered categories of cryptoassets, issuers and service providers."], href: "https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica", source: "ESMA" },
      { code: "HKG", center: [114.17, 22.32], name: ["Hong Kong · Plataformas", "Hong Kong · Trading platforms"], body: ["A SFC publica listas de plataformas de ativos virtuais e distingue entidades licenciadas de requerentes. Os status não são equivalentes.", "The SFC publishes virtual asset platform lists and distinguishes licensed entities from applicants. These statuses are not equivalent."], href: "https://www.sfc.hk/en/Welcome-to-the-Fintech-Contact-Point/Virtual-assets/Virtual-asset-trading-platforms-operators/Lists-of-virtual-asset-trading-platforms", source: "Hong Kong SFC" },
      { code: "SGP", center: [103.82, 1.35], name: ["Singapura · Intermediação", "Singapore · Intermediation"], body: ["O diretório da MAS permite consultar instituições por atividade, inclusive serviços de tokens de pagamento digital. A autorização é da entidade e da atividade, não do ativo negociado.", "The MAS directory lets users look up institutions by activity, including digital payment token services. Authorization concerns the entity and activity, not the asset being traded."], href: "https://eservices.mas.gov.sg/fid/institution?activity=Digital+Payment+Token+Service", source: "Monetary Authority of Singapore" },
    ],
  },
  "fundos-imobiliarios": {
    pt: {
      title: "Mapa dos FIIs e do imobiliário listado",
      intro: "FII é uma estrutura brasileira. O mapa compara veículos de exposição imobiliária em diferentes mercados sem confundir cotas de FII, REITs e ações de empresas do setor.",
      faq: [
        ["Qual é a diferença entre FII, REIT e ação imobiliária?", "FII é um fundo brasileiro. REIT é uma estrutura definida por cada jurisdição, que pode adotar formatos societários diferentes. Uma empresa imobiliária listada não é automaticamente um REIT."],
        ["Qual a diferença entre fundos de tijolo, papel e híbridos?", "Tijolo concentra exposição a imóveis; papel, a instrumentos financeiros imobiliários como CRIs; híbridos combinam estratégias. A política do fundo explica seus limites e fontes de receita."],
        ["O que mede a vacância em um fundo de imóveis?", "A vacância física mede espaço desocupado; a financeira estima perda potencial de receita sob a metodologia usada. Um prédio ocupado ainda pode ter carência, inadimplência ou concentração relevante de inquilinos."],
        ["Um rendimento recente alto significa renda sustentável?", "Não. A distribuição pode incluir receitas extraordinárias, como venda de imóvel. Comparar a origem do resultado com as receitas e despesas recorrentes ajuda a separar os dois efeitos."],
        ["O que o P/VP mostra e o que ele não mostra?", "Compara o preço em bolsa com o valor patrimonial por cota. Avaliações, datas de referência, dívidas e riscos da carteira influenciam a leitura; um desconto não demonstra, por si só, que a cota esteja barata."],
        ["Como os juros afetam fundos de imóveis e de crédito?", "Juros podem mexer nos custos de financiamento e na avaliação dos imóveis. Nos fundos de crédito, os efeitos dependem também do indexador, dos vencimentos, das garantias e da capacidade de pagamento dos devedores."],
      ],
    },
    en: {
      title: "Global map of FIIs and listed real estate",
      intro: "FII is a Brazilian structure. This map compares real estate vehicles across markets without treating FII units, REITs and listed property-company shares as interchangeable.",
      faq: [
        ["How do an FII, a REIT and a property stock differ?", "An FII is a Brazilian fund. A REIT is a structure defined by each jurisdiction and can take different legal forms. A listed property company is not automatically a REIT."],
        ["How do property, credit and hybrid FIIs differ?", "Property funds focus on real estate; credit funds focus on real-estate-linked instruments such as CRIs; hybrids combine strategies. The fund's investment policy explains its limits and income sources."],
        ["What does vacancy measure in a property fund?", "Physical vacancy measures unoccupied space; financial vacancy estimates lost rental income under the stated methodology. Occupied properties can still have rent-free periods, defaults or tenant concentration."],
        ["Does a high recent distribution mean sustainable income?", "No. Distributions may include one-off proceeds such as a property sale. Comparing sources of income with recurring revenue and expenses helps separate the two effects."],
        ["What does price-to-NAV show and what does it miss?", "It compares the market price with net asset value per unit. Appraisals, valuation dates, liabilities and portfolio risks all matter. A discount alone does not show that a unit is undervalued."],
        ["How do interest rates affect property and credit funds?", "Rates can change financing costs and property valuations. For credit funds, benchmark rates, maturities, collateral and borrowers' ability to pay also affect the outcome."],
      ],
    },
    points: [
      { code: "BRA", center: [-46.63, -23.55], name: ["São Paulo · FIIs brasileiros", "São Paulo · Brazilian FIIs"], body: ["O FII brasileiro pode investir em imóveis ou ativos financeiros ligados ao setor. A política do fundo define a exposição efetiva de suas cotas.", "A Brazilian FII may invest in properties or real-estate-linked financial assets. The fund policy defines its actual exposure."], href: "https://www.gov.br/investidor/pt-br/investir/tipos-de-investimentos/fundos-de-investimentos-imobiliarios-fii/politica-de-investimentos-ativos-em-que-os-fii-investem", source: "Portal do Investidor · CVM" },
      { code: "USA", center: [-74.01, 40.71], name: ["Nova York · REITs negociados", "New York · Publicly traded REITs"], body: ["REITs de participação patrimonial e REITs de hipotecas têm fontes de receita e riscos diferentes. Nem todo REIT é listado em bolsa.", "Equity REITs and mortgage REITs have different income sources and risks. Not all REITs trade on an exchange."], href: "https://www.investor.gov/introduction-investing/investing-basics/investment-products/real-estate-investment-trusts-reits", source: "SEC · Investor.gov" },
      { code: "JPN", center: [139.77, 35.68], name: ["Tóquio · J-REITs", "Tokyo · J-REITs"], body: ["Os J-REITs listados em Tóquio dão exposição a carteiras de imóveis sob a estrutura japonesa. O segmento da carteira importa tanto quanto o país da listagem.", "Tokyo-listed J-REITs offer portfolio exposure under Japan's REIT structure. Property sectors matter as well as the listing jurisdiction."], href: "https://www.jpx.co.jp/english/equities/products/reits/outline/", source: "Japan Exchange Group" },
      { code: "SGP", center: [103.82, 1.35], name: ["Singapura · S-REITs", "Singapore · S-REITs"], body: ["Um REIT listado em Singapura pode deter imóveis em outros países. A localização dos ativos e a moeda de suas receitas precisam ser lidas separadamente.", "A Singapore-listed REIT may hold property abroad. Asset locations and revenue currencies are separate considerations."], href: "https://www.moneysense.gov.sg/investments/understanding-real-estate-investment-trusts-reits/", source: "MoneySense Singapore" },
      { code: "AUS", center: [151.21, -33.87], name: ["Sydney · A-REITs", "Sydney · A-REITs"], body: ["A ASX reúne A-REITs com diferentes tipos de imóveis e estruturas. A categoria não torna os riscos dos veículos equivalentes.", "The ASX lists A-REITs with different property types and structures. The category does not make their risks equivalent."], href: "https://www.asx.com.au/markets/trade-our-cash-market/overview/A-REITs", source: "ASX" },
    ],
  },
} as const;
