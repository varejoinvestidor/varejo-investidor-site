import type { EtfScene, EtfSceneState } from "./etfSceneCopy";

type Local = readonly [pt: string, en: string];
type Item = readonly [label: Local, value: Local, weight?: number];
type State = readonly [label: Local, headline: Local, detail: Local, ...items: Item[]];
type Scene = readonly [kind: EtfScene["kind"], title: Local, summary: Local, ...states: State[]];

const equities: readonly Scene[] = [
  // 01 · Infrastructure of capital
  ["flow", ["Da empresa à bolsa", "From company to exchange"], ["Identifique quando o dinheiro chega à empresa e quando só muda de investidor.", "Identify when cash reaches the company and when it simply changes hands."],
    [["Emissão", "Issuance"], ["Capital novo para a empresa", "New capital for the company"], ["Numa emissão primária, a empresa vende ações novas e recebe os recursos, descontadas as despesas.", "In a primary offering, the company sells newly issued shares and receives the proceeds, less expenses."],
      [["Emissor", "Issuer"], ["Cria novas ações", "Issues new shares"]], [["Investidor", "Investor"], ["Paga pela subscrição", "Pays for the subscription"]], [["Empresa", "Company"], ["Recebe os recursos", "Receives the proceeds"]]],
    [["Revenda", "Resale"], ["Ações existentes mudam de mãos", "Existing shares change hands"], ["No mercado secundário, a compra de uma ação de outro investidor normalmente não injeta dinheiro novo na empresa.", "In the secondary market, buying shares from another investor typically does not raise new capital for the company."],
      [["Comprador", "Buyer"], ["Paga pelas ações", "Pays for the shares"]], [["Vendedor", "Seller"], ["Recebe o pagamento", "Receives the payment"]], [["Empresa", "Company"], ["Sem captação nova", "No new proceeds"]]]],
  // 02 · Trading
  ["cards", ["O tipo de ordem muda o resultado", "Order type changes the outcome"], ["Livro de ofertas fictício; a execução depende das ordens disponíveis.", "Hypothetical order book; execution depends on available orders."],
    [["A mercado", "Market order"], ["Prioridade à execução", "Execution takes priority"], ["Uma compra de 100 ações encontra 40 a R$ 20,00 e 60 a R$ 20,10: o preço médio seria R$ 20,06, antes de custos.", "A buy for 100 shares finds 40 at $20.00 and 60 at $20.10: the average fill would be $20.06 before costs."],
      [["Primeira oferta", "First ask"], ["40 a R$ 20,00", "40 at $20.00"]], [["Segunda oferta", "Second ask"], ["60 a R$ 20,10", "60 at $20.10"]], [["Preço médio", "Average fill"], ["R$ 20,06", "$20.06"]]],
    [["Com limite", "Limit order"], ["Preço máximo, sem garantia de execução", "A price cap, not a guaranteed fill"], ["Com limite de R$ 20,00 no mesmo livro, até 40 ações seriam compradas se ainda estivessem disponíveis; o restante poderia ficar na fila.", "At a $20.00 limit in the same book, up to 40 shares could fill if still available; the rest could remain queued."],
      [["Preço máximo", "Price cap"], ["R$ 20,00", "$20.00"]], [["Execução possível", "Possible fill"], ["Até 40 ações", "Up to 40 shares"]], [["Ordem restante", "Unfilled shares"], ["Pode ficar na fila", "May remain queued"]]]],
  // 03 · Venues and actors
  ["grid", ["Bolsa, moeda e liquidação", "Venue, currency, and settlement"], ["A bolsa define regras de negociação; outros intermediários executam e registram a operação.", "The exchange sets trading rules; other participants execute and record the trade."],
    [["Mercado local", "Local market"], ["Uma ação negociada na B3", "A share traded on B3"], ["No exemplo, a empresa brasileira tem ação negociada em reais; o acesso passa pela corretora e pela infraestrutura local.", "In this example, a Brazilian share trades in reais through a broker and the local market infrastructure."],
      [["Bolsa", "Exchange"], ["B3", "B3"]], [["Moeda de negociação", "Trading currency"], ["Real", "Brazilian real"]], [["Custódia", "Custody"], ["Registra a posição", "Records holdings"]]],
    [["Mercado externo", "Foreign market"], ["Uma empresa negociada em Nova York", "A company listed in New York"], ["Além do emissor, confira a sessão da bolsa, a moeda e as regras de custódia; o retorno em reais pode divergir do preço em dólares.", "Beyond the issuer, check exchange hours, currency, and custody rules; returns in reais can differ from the dollar share-price return."],
      [["Bolsa", "Exchange"], ["Ex.: Nasdaq", "E.g. Nasdaq"]], [["Moeda de negociação", "Trading currency"], ["Dólar", "US dollar"]], [["Câmbio", "Exchange rate"], ["Afeta o retorno em reais", "Affects returns measured in reais"]]]],
  // 04 · Instruments and issuer profiles
  ["families", ["Dois direitos, dois perfis", "Different rights, different profiles"], ["A classe da ação define direitos; a atividade da empresa determina o que move o negócio.", "The share class defines rights; the company's business determines its financial drivers."],
    [["Ordinária", "Common share"], ["O voto pode fazer parte da posição", "Voting can be part of the holding"], ["Uma ação ordinária normalmente tem direito a voto; a influência efetiva depende da classe e de quem controla o capital.", "A common share typically carries voting rights; actual influence depends on the class and ownership control."],
      [["Direito", "Right"], ["Voto, em geral", "Usually voting"]], [["Estatuto", "Company bylaws"], ["Define regras", "Sets the rules"]]],
    [["Preferencial", "Preferred share"], ["A prioridade depende dos termos", "Priority depends on the terms"], ["Uma preferencial pode priorizar dividendos, mas isso não garante pagamento nem se aplica igualmente a todo emissor.", "A preferred share can carry dividend priority, but that does not guarantee payment or apply identically to every issuer."],
      [["Possível prioridade", "Possible priority"], ["Dividendos", "Dividends"]], [["Voto", "Voting"], ["Pode ser limitado", "May be limited"]]],
    [["Perfil de empresa", "Issuer profile"], ["Compare negócios, não só códigos", "Compare businesses, not just tickers"], ["Uma fabricante cíclica depende do nível de atividade; uma concessionária regulada responde de modo diferente à demanda e às regras tarifárias.", "A cyclical manufacturer depends on economic activity; a regulated utility responds differently to demand and tariff rules."],
      [["Cíclica", "Cyclical"], ["Volume e margens", "Volumes and margins"]], [["Regulada", "Regulated"], ["Tarifas e concessões", "Tariffs and concessions"]]]],
  // 05 · Price drivers
  ["metrics", ["Preço, lucro e expectativas", "Price, earnings, and expectations"], ["Dois exemplos fictícios mostram por que lucro e preço não precisam andar juntos.", "Two hypothetical examples show why earnings and prices need not move together."],
    [["Surpresa no resultado", "Earnings surprise"], ["Crescer pode não bastar", "Growth may not be enough"], ["O lucro cresce 8%, mas o consenso esperava 12%. A reação pode refletir a surpresa, não só o crescimento.", "Earnings grow 8%, but consensus expected 12%. The reaction may reflect the surprise, not just the growth."],
      [["Lucro observado", "Actual growth"], ["+8%", "+8%"]], [["Expectativa", "Expected growth"], ["+12%", "+12%"]], [["Surpresa", "Surprise"], ["−4 p.p.", "−4 pp"]]],
    [["Mudança de múltiplo", "Multiple changes"], ["Mesmo lucro, outro preço", "Same earnings, different price"], ["Com lucro por ação de R$ 4, múltiplos hipotéticos de 15× e 12× implicam R$ 60 e R$ 48. O cenário não prevê preço.", "At $4 in earnings per share, hypothetical multiples of 15× and 12× imply $60 and $48. This is not a price forecast."],
      [["Lucro por ação", "Earnings per share"], ["R$ 4", "$4"]], [["A 15×", "At 15×"], ["R$ 60", "$60"]], [["A 12×", "At 12×"], ["R$ 48", "$48"]]]],
  // 06 · Financial and macro indicators
  ["metrics", ["Separe os números do negócio do cenário", "Separate business metrics from the backdrop"], ["Leia indicadores junto com o balanço, o setor e o horizonte analisado.", "Read metrics alongside financial statements, industry context, and time horizon."],
    [["Empresa", "Company"], ["Lucro no papel não é caixa livre", "Accounting profit is not free cash flow"], ["Em um exemplo fictício, estoques e investimentos consomem caixa apesar de a margem operacional subir.", "In a hypothetical example, inventory and investment use up cash even as operating margin rises."],
      [["Margem operacional", "Operating margin"], ["Rentabilidade da operação", "Operating profitability"]], [["Capital de giro", "Working capital"], ["Caixa preso no negócio", "Cash tied up in operations"]], [["Caixa livre", "Free cash flow"], ["Caixa após investimentos", "Cash after investment"]]],
    [["Economia", "Economy"], ["Juro maior tem mais de um canal", "Higher rates have multiple channels"], ["O custo de financiamento pode subir; o efeito no preço depende também de demanda, endividamento e expectativas.", "Funding costs may rise; the price effect also depends on demand, leverage, and expectations."],
      [["Juros", "Rates"], ["Custo de financiar", "Cost of funding"]], [["Inflação", "Inflation"], ["Pressão sobre preços e custos", "Pressure on prices and costs"]], [["Atividade", "Activity"], ["Afeta volumes vendidos", "Affects sales volumes"]]]],
  // 07 · Analytical approaches
  ["cards", ["Duas maneiras de testar uma tese", "Two ways to test an investment thesis"], ["Toda leitura precisa de uma hipótese e de evidência que poderia contradizê-la.", "Every approach needs a hypothesis and evidence that could contradict it."],
    [["Fundamentos", "Fundamentals"], ["Preço baixo pode refletir deterioração", "A low price can reflect deterioration"], ["Teste se uma melhora de margem seria sustentável; perda de clientes ou aumento da dívida pode enfraquecer essa hipótese.", "Test whether a margin recovery could last; customer losses or rising debt may weaken that thesis."],
      [["Hipótese", "Hypothesis"], ["Margens se recuperam", "Margins recover"]], [["Evidência", "Evidence"], ["Pedidos, custos e caixa", "Orders, costs, and cash"]], [["Invalidação", "Invalidation"], ["Deterioração persistente", "Persistent deterioration"]]],
    [["Cenário setorial", "Industry scenario"], ["Uma tendência não beneficia todos por igual", "A trend does not help all firms equally"], ["Uma demanda setorial maior pode favorecer quem tem capacidade ociosa, mas o ganho pode desaparecer com custos mais altos.", "Rising industry demand may help firms with spare capacity, but higher costs can erase the gains."],
      [["Demanda", "Demand"], ["Volume de pedidos", "Order volumes"]], [["Oferta", "Supply"], ["Capacidade disponível", "Spare capacity"]], [["Risco", "Risk"], ["Custos anulam o ganho", "Costs absorb the gains"]]]],
  // 08 · Risk
  ["balance", ["Dominar a carteira é diferente de aparecer nela", "A portfolio holding is not necessarily a small exposure"], ["Duas carteiras fictícias têm o mesmo número de blocos, mas pesos diferentes.", "Two hypothetical portfolios have the same number of groups, but different weights."],
    [["Concentrada", "Concentrated"], ["Uma empresa pesa 55%", "One company weighs 55%"], ["Se só a maior posição caísse 20%, o efeito isolado seria −11% na carteira, antes de custos.", "If only the largest holding fell 20%, its isolated effect would be −11% on the portfolio before costs."],
      [["Maior posição", "Largest holding"], ["55%", "55%"], 55], [["Outras posições", "Other holdings"], ["45%", "45%"], 45]],
    [["Menor peso", "Lower weight"], ["Uma empresa pesa 15%", "One company weighs 15%"], ["Na mesma queda hipotética, o efeito isolado seria −3%. Isso não elimina risco de mercado ou dificuldade de vender.", "In the same hypothetical decline, the isolated effect would be −3%. Market risk and difficulty selling would remain."],
      [["Maior posição", "Largest holding"], ["15%", "15%"], 15], [["Outras posições", "Other holdings"], ["85%", "85%"], 85]],
    [["Liquidez", "Liquidity"], ["A cotação não garante a saída", "A quote does not guarantee an exit"], ["Uma ordem grande num papel pouco negociado pode consumir vários níveis de preço, aumentando o custo para sair.", "A large order in a thinly traded stock can exhaust several price levels and raise the cost of exiting."],
      [["Spread", "Spread"], ["Diferença compra/venda", "Bid–ask difference"]], [["Profundidade", "Depth"], ["Quantidade por preço", "Quantity at each price"]]]],
  // 09 · Sectors
  ["grid", ["Cada setor tem um motor", "Each sector has a different engine"], ["Um mesmo choque econômico pode produzir efeitos diferentes conforme a atividade e o balanço.", "The same economic shock can have different effects depending on the business and its balance sheet."],
    [["Financeiro e consumo", "Financials and consumer"], ["Crédito e renda disponível", "Credit and disposable income"], ["Juros mais altos não são automaticamente positivos para bancos e podem pesar sobre compras financiadas no varejo.", "Higher rates are not automatically positive for banks and can weigh on financed retail purchases."],
      [["Bancos", "Banks"], ["Margem, crédito e inadimplência", "Margins, credit, and defaults"]], [["Varejo", "Retail"], ["Renda, crédito e estoque", "Income, credit, and inventory"]]],
    [["Energia e indústria", "Energy and industrials"], ["O preço do insumo muda de lado", "Input prices cut both ways"], ["Uma alta na energia pode aumentar a receita de um produtor e pressionar a margem de uma indústria consumidora.", "Higher energy prices can lift a producer's revenue and squeeze an energy-intensive manufacturer's margins."],
      [["Produtor", "Producer"], ["Preço de venda e volume", "Selling price and volume"]], [["Indústria", "Industry"], ["Insumos e repasse de custos", "Inputs and cost pass-through"]]],
    [["Tecnologia e saúde", "Technology and health care"], ["Crescimento e ciclos regulatórios", "Growth and regulatory cycles"], ["Empresas com receita recorrente e empresas dependentes de aprovações têm calendários e riscos distintos.", "Recurring-revenue companies and businesses dependent on approvals have different schedules and risks."],
      [["Tecnologia", "Technology"], ["Receita, retenção e investimento", "Revenue, retention, and investment"]], [["Saúde", "Health care"], ["Pesquisa e regras do setor", "Research and sector rules"]]]],
  // 10 · Research
  ["checklist", ["Registre antes de revisar", "Write it down before reviewing"], ["Transforme uma leitura em um processo que você possa retomar após o próximo resultado.", "Turn market analysis into a process you can revisit after the next earnings release."],
    [["Antes do resultado", "Before the release"], ["Uma hipótese verificável", "A testable hypothesis"], ["Em vez de anotar só “a ação vai subir”, registre qual número mudaria sua interpretação.", "Instead of writing only “the stock will rise,” record which metric would change your interpretation."],
      [["Fonte", "Source"], ["Documento do emissor", "Issuer disclosure"]], [["Hipótese", "Hypothesis"], ["Variável e prazo", "Variable and time frame"]], [["Contraponto", "Counterpoint"], ["O que invalidaria", "What would disprove it"]]],
    [["Depois do resultado", "After the release"], ["Compare a tese com os fatos", "Compare the thesis with facts"], ["Separe revisão de premissa, oscilação de preço e novidade do balanço; nenhuma delas implica ordem automática.", "Distinguish a revised assumption, a price move, and new financial information; none is an automatic trade."],
      [["Evidência", "Evidence"], ["Realizado versus esperado", "Actual versus expected"]], [["Revisão", "Review"], ["Mantém ou altera a hipótese", "Retain or revise the thesis"]], [["Registro", "Record"], ["Fonte e data", "Source and date"]]]],
];

const gold: readonly Scene[] = [
  // 01 · Monetary order
  ["families", ["Ouro e títulos cumprem papéis diferentes", "Gold and bonds play different roles"], ["O ouro não é promessa de pagamento de um emissor, mas também não gera cupom.", "Gold is not an issuer’s payment promise, but it also pays no coupon."],
    [["Ouro físico", "Physical gold"], ["Sem emissor, sem juros", "No issuer, no interest"], ["O metal físico não depende de um emissor para pagar juros; ainda há custo de custódia e risco de perda de valor.", "Physical metal does not depend on an issuer to pay interest; storage costs and price risk remain."],
      [["Fluxo de caixa", "Cash flow"], ["Sem cupom", "No coupon"]], [["Propriedade", "Ownership"], ["Verifique guarda e titularidade", "Check storage and title"]]],
    [["Título soberano", "Sovereign bond"], ["Renda contratual com risco", "Contractual payments involve risk"], ["Um título com cupom tem pagamentos previstos; seu valor pode oscilar com juros, inflação e risco do emissor.", "A coupon bond has scheduled payments; its value can vary with rates, inflation, and issuer risk."],
      [["Fluxo de caixa", "Cash flow"], ["Cupom e principal", "Coupon and principal"]], [["Risco", "Risk"], ["Crédito e juros", "Credit and rates"]]]],
  // 02 · Market mechanics
  ["flow", ["À vista e no vencimento", "Spot and expiry"], ["O modo de negociação determina o que você recebe e quando.", "Trading mechanics determine what you receive and when."],
    [["À vista", "Spot"], ["Preço para liquidação próxima", "Price for near-term settlement"], ["No mercado à vista, o metal é negociado para liquidação em prazo curto, conforme as condições da praça e do contrato.", "In the spot market, gold trades for near-term settlement under the venue’s and trade’s terms."],
      [["Cotação", "Quote"], ["Referência por onça-troy", "Reference per troy ounce"]], [["Liquidação", "Settlement"], ["Prazo curto", "Near term"]], [["Acesso", "Access"], ["Regras da praça", "Market conventions"]]],
    [["Futuro", "Futures"], ["Contrato com vencimento", "A contract with an expiry"], ["Um futuro tem regras de ajuste e margem; dependendo do contrato, posições abertas no vencimento podem gerar entrega ou liquidação financeira.", "Futures have margin and settlement rules; a position left open at expiry may lead to delivery or cash settlement, depending on the contract."],
      [["Vencimento", "Expiry"], ["Data do contrato", "Contract date"]], [["Margem", "Margin"], ["Garantias e ajustes", "Collateral and adjustments"]], [["Encerramento", "Closeout"], ["Leia as regras de liquidação", "Read settlement terms"]]]],
  // 03 · Participants
  ["cards", ["Três participantes, três objetivos", "Three participants, three objectives"], ["O mesmo metal pode ser reserva, produto de venda ou exposição em carteira.", "The same metal can be a reserve asset, a product for sale, or a portfolio exposure."],
    [["Banco central", "Central bank"], ["Diversificação de reservas", "Reserve diversification"], ["Um banco central pode manter ouro com horizonte e objetivos diferentes dos de um operador de curto prazo.", "A central bank may hold gold with a different horizon and objective from those of a short-term trader."],
      [["Decisão", "Decision"], ["Composição de reservas", "Reserve composition"]], [["Horizonte", "Horizon"], ["Institucional", "Institutional"]]],
    [["Mineradora", "Miner"], ["Receita e custo de produção", "Revenue and production costs"], ["A mineradora pode usar contratos para reduzir parte da exposição ao preço; extração, energia e câmbio também afetam o resultado.", "A miner may use contracts to reduce part of its price exposure; extraction, energy, and currencies also affect earnings."],
      [["Receita", "Revenue"], ["Metal vendido", "Gold sold"]], [["Custo", "Cost"], ["Operação e energia", "Operations and energy"]]],
    [["Investidor", "Investor"], ["Exposição com um objetivo definido", "Exposure for a defined objective"], ["Quem avalia uma exposição ao ouro deve separar diversificação, proteção e posição de curto prazo.", "An investor assessing gold exposure should distinguish diversification, hedging, and short-term positioning."],
      [["Objetivo", "Objective"], ["Função na carteira", "Portfolio role"]], [["Veículo", "Vehicle"], ["Muda custos e riscos", "Changes costs and risks"]]]],
  // 04 · Price drivers
  ["risk", ["O preço reage a forças concorrentes", "Price responds to competing forces"], ["Juros reais, dólar, demanda e fluxo podem reforçar ou neutralizar uns aos outros.", "Real yields, the dollar, demand, and flows can reinforce or offset one another."],
    [["Juro real sobe", "Real yields rise"], ["Aumenta o custo de oportunidade", "Opportunity cost rises"], ["Se os títulos oferecem rendimento real maior, o ouro sem cupom pode ficar relativamente menos atraente; outros fatores podem contrariar esse efeito.", "If bonds offer higher real yields, non-yielding gold may look less attractive; other forces can offset this effect."],
      [["Títulos", "Bonds"], ["Rendimento real maior", "Higher real yield"]], [["Ouro", "Gold"], ["Não paga cupom", "Pays no coupon"]]],
    [["Busca por proteção", "Demand for protection"], ["A demanda pode subir em crise", "Demand can rise in a crisis"], ["Em períodos de aversão a risco, parte do capital pode buscar ouro; em uma corrida por caixa, o ouro também pode ser vendido.", "During risk aversion, some capital may seek gold; in a rush for cash, investors can also sell it."],
      [["Proteção", "Protection"], ["Possível entrada de capital", "Possible inflows"]], [["Caixa", "Cash"], ["Possível venda por liquidez", "Possible liquidity-driven selling"]]]],
  // 05 · Indicators
  ["metrics", ["Indicador não é sinal automático", "An indicator is not an automatic signal"], ["Compare dados de mesmo prazo e confira a data e a fonte de cada série.", "Compare data for matching horizons and check the date and source of each series."],
    [["Taxa real", "Real yield"], ["O horizonte da taxa importa", "The yield horizon matters"], ["Ilustração: 4% nominais e 2% de inflação esperada no mesmo prazo sugerem uma taxa real de aproximadamente 2%.", "Illustration: 4% nominal yields and 2% expected inflation for the same term imply a real yield of about 2%."],
      [["Taxa nominal", "Nominal yield"], ["4% fictícios", "Hypothetical 4%"]], [["Inflação esperada", "Expected inflation"], ["2% fictícios", "Hypothetical 2%"]], [["Taxa real aproximada", "Approximate real yield"], ["2%", "2%"]]],
    [["Fluxos e posição", "Flows and positioning"], ["Movimento observado não prevê preço", "Observed flows do not predict price"], ["Fluxos de fundos e posição em futuros ajudam a entender mudanças de exposição, mas cobrem segmentos diferentes e podem ter defasagem.", "Fund flows and futures positions help explain shifts in exposure, but cover different segments and can lag."],
      [["Fundos", "Funds"], ["Entradas e saídas", "Inflows and outflows"]], [["Futuros", "Futures"], ["Posições por grupo", "Positions by group"]], [["Publicação", "Release"], ["Verifique a defasagem", "Check the reporting lag"]]]],
  // 06 · Strategic and tactical roles
  ["cards", ["O horizonte muda o que deve ser avaliado", "Time horizon changes what matters"], ["Compare funções para uma carteira, não promessas de retorno.", "Compare portfolio roles, not promises of return."],
    [["Estratégia", "Strategic"], ["Diversificação ao longo do tempo", "Diversification over time"], ["Entre vários ativos, o ouro pode responder de modo distinto a choques; correlações mudam e não garantem proteção.", "Relative to other assets, gold may react differently to shocks; correlations change and do not guarantee protection."],
      [["Prazo", "Horizon"], ["Mais longo", "Longer-term"]], [["Critério", "Criterion"], ["Papel e peso na carteira", "Role and portfolio weight"]]],
    [["Tática", "Tactical"], ["Uma hipótese com prazo e contraponto", "A thesis with a time frame and counterpoint"], ["Uma leitura de curto prazo pode partir de um evento. Defina o que enfraqueceria a hipótese, sem transformar o evento em ordem.", "A short-term thesis may start with an event. Define what would weaken the thesis without turning the event into a trade order."],
      [["Hipótese", "Hypothesis"], ["Um choque específico", "A specific shock"]], [["Invalidação", "Invalidation"], ["O que contraria a leitura", "What contradicts the view"]], [["Custos", "Costs"], ["Spread e liquidez", "Spread and liquidity"]]]],
  // 07 · Risk management
  ["balance", ["O tamanho altera o impacto", "Position size changes the impact"], ["Dois pesos fictícios, com o mesmo movimento de preço e o restante da carteira estável.", "Two hypothetical weights with the same price move and the rest of the portfolio unchanged."],
    [["Peso de 5%", "5% weight"], ["Queda isolada: −0,5% na carteira", "Isolated decline: −0.5% to the portfolio"], ["Com 5% em ouro, uma queda de 10% no metal tiraria 0,5% da carteira, sem considerar custos e câmbio.", "With 5% in gold, a 10% decline in the metal would take 0.5% off the portfolio before costs and currency effects."],
      [["Ouro", "Gold"], ["5%", "5%"], 5], [["Outros ativos", "Other assets"], ["95%", "95%"], 95]],
    [["Peso de 20%", "20% weight"], ["Queda isolada: −2% na carteira", "Isolated decline: −2% to the portfolio"], ["Com peso de 20%, a mesma queda teria quatro vezes o impacto. O exemplo não sugere um peso ideal.", "At a 20% weight, the same decline would have four times the impact. This example does not suggest an ideal weight."],
      [["Ouro", "Gold"], ["20%", "20%"], 20], [["Outros ativos", "Other assets"], ["80%", "80%"], 80]]],
  // 08 · Exposure vehicles
  ["grid", ["Mesmo tema, carteiras diferentes", "Same theme, different holdings"], ["Leia o veículo e a forma de exposição antes de comparar custos ou desempenho.", "Read how the vehicle gets exposure before comparing costs or performance."],
    [["Ouro físico", "Physical gold"], ["Metal sob custódia", "Metal in custody"], ["Comprar metal exige conferir autenticidade, regras de custódia e diferença entre preço de compra e revenda.", "Buying metal requires checking authenticity, storage terms, and the gap between purchase and resale prices."],
      [["Exposição", "Exposure"], ["Metal físico", "Physical metal"]], [["Fricção", "Friction"], ["Guarda, seguro e ágio", "Storage, insurance, and markup"]]],
    [["Fundo ou ETF", "Fund or ETF"], ["A cota depende da carteira", "The share depends on the holdings"], ["Um fundo pode deter ouro físico ou usar outros instrumentos, dependendo do mandato. Aderência e custos variam.", "A fund may hold physical gold or use other instruments, depending on its mandate. Tracking and costs vary."],
      [["Documento", "Document"], ["Mandato e posições", "Mandate and holdings"]], [["Custo", "Cost"], ["Taxa e, se listado, spread", "Fee and, if listed, spread"]]],
    [["Ação de mineradora", "Mining stock"], ["Negócio, não lingote", "A business, not a bullion bar"], ["A ação traz risco de operação, financiamento e gestão. Sua cotação pode divergir do preço do ouro.", "A mining share adds operating, financing, and management risks. Its price can diverge from gold."],
      [["Receita", "Revenue"], ["Ligada ao volume e preço", "Tied to volume and price"]], [["Risco", "Risk"], ["Produção, custos, dívida", "Production, costs, and debt"]]]],
  // 09 · Dollar and reserves
  ["metrics", ["Ouro em dólar, resultado em reais", "Gold in dollars, returns in reais"], ["Dois cenários fictícios, com ouro +5% em dólar, sem custos e sem proteção cambial.", "Two hypothetical cases with gold up 5% in dollars, excluding costs and currency hedges."],
    [["Dólar cai", "Dollar falls"], ["−5,5% em reais", "−5.5% in reais"], ["Se o dólar cair 10% ante o real, os fatores se multiplicam: 1,05 × 0,90 − 1 = −5,5%.", "If the dollar falls 10% against the real, compound the changes: 1.05 × 0.90 − 1 = −5.5%."],
      [["Ouro em USD", "Gold in USD"], ["+5%", "+5%"]], [["USD/BRL", "USD/BRL"], ["−10%", "−10%"]], [["Ouro em BRL", "Gold in BRL"], ["−5,5%", "−5.5%"]]],
    [["Dólar sobe", "Dollar rises"], ["+15,5% em reais", "+15.5% in reais"], ["Se o dólar subir 10% ante o real, 1,05 × 1,10 − 1 = +15,5%. Reservas oficiais têm seus próprios objetivos e unidade de conta.", "If the dollar rises 10% against the real, 1.05 × 1.10 − 1 = +15.5%. Official reserves have their own objectives and reporting currency."],
      [["Ouro em USD", "Gold in USD"], ["+5%", "+5%"]], [["USD/BRL", "USD/BRL"], ["+10%", "+10%"]], [["Ouro em BRL", "Gold in BRL"], ["+15,5%", "+15.5%"]]]],
  // 10 · Research
  ["checklist", ["Da manchete à checagem", "From headline to verification"], ["Monte um registro para revisar o cenário sem confundir hipótese, dado e veículo.", "Keep a record so you can review the scenario without confusing a thesis, a data point, and the vehicle."],
    [["Montagem", "Setup"], ["Registre o mecanismo", "Write down the mechanism"], ["Se a hipótese depende de juros reais, registre qual prazo, fonte e mudança tornariam a interpretação menos plausível.", "If the thesis depends on real yields, record the horizon, source, and change that would make the interpretation less plausible."],
      [["Variável", "Variable"], ["Juro, dólar ou fluxo", "Yield, dollar, or flow"]], [["Fonte", "Source"], ["Série e data", "Series and date"]], [["Contraponto", "Counterpoint"], ["Evidência que enfraqueceria", "Evidence that would weaken it"]]],
    [["Revisão", "Review"], ["Separe resultado de explicação", "Separate outcome from explanation"], ["Compare o ouro, o câmbio e o veículo no mesmo intervalo. Um retorno diferente não prova que a hipótese estava errada.", "Compare gold, exchange rates, and the vehicle over the same interval. A different return does not prove the original thesis wrong."],
      [["Metal", "Metal"], ["Preço e moeda", "Price and currency"]], [["Veículo", "Vehicle"], ["Estrutura e custos", "Structure and costs"]], [["Conclusão", "Conclusion"], ["O que mudou na tese", "What changed in the thesis"]]]],
];

function localize(scenes: readonly Scene[], language: 0 | 1): readonly EtfScene[] {
  return scenes.map(([kind, title, summary, ...states]) => ({
    kind,
    title: title[language],
    summary: summary[language],
    states: states.map(([label, headline, detail, ...items]): EtfSceneState => ({
      label: label[language],
      headline: headline[language],
      detail: detail[language],
      items: items.map(([name, value, weight]) => ({
        label: name[language],
        value: value[language],
        ...(weight === undefined ? {} : { weight }),
      })),
    })),
  }));
}

const byMarket = {
  acoes: [localize(equities, 0), localize(equities, 1)],
  ouro: [localize(gold, 0), localize(gold, 1)],
} as const;

export function getMarketScenesB(slug: string, locale: string): readonly EtfScene[] | null {
  if (slug !== "acoes" && slug !== "ouro") return null;
  return byMarket[slug][locale === "pt" ? 0 : 1];
}
