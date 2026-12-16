import type { EtfScene, EtfSceneState } from "./etfSceneCopy";

type Row = readonly [label: string, value: string, weight?: number];

function state(label: string, headline: string, detail: string, ...rows: Row[]): EtfSceneState {
  return {
    label,
    headline,
    detail,
    items: rows.map(([label, value, weight]) => ({
      label,
      value,
      ...(weight === undefined ? {} : { weight }),
    })),
  };
}

export const fiiMarketScenes: readonly EtfScene[] = [
  {
    kind: "flow",
    title: "Do contrato ao caixa",
    summary: "Em um FII de imóveis, o aluguel previsto no contrato não é o mesmo que dinheiro recebido pelo fundo.",
    states: [
      state("Contrato", "O que está previsto?",
        "Valor, reajuste, carência e prazo ajudam a entender quando e quanto o fundo espera receber.",
        ["Aluguel", "Valor e data de pagamento"], ["Reajuste", "Índice e periodicidade"], ["Carência", "Prazo sem cobrança"]),
      state("Caixa", "O que entrou de fato?",
        "Atrasos podem adiar entradas. Despesas e obras consomem caixa, por isso aluguel bruto não equivale a rendimento.",
        ["Recebimento", "Aluguel efetivamente pago"], ["Saídas", "Despesas e obras"], ["Distribuição", "Não equivale ao aluguel bruto"]),
    ],
  },
  {
    kind: "balance",
    title: "O impacto da vacância na renda recorrente",
    summary: "Exemplo fictício: cinco unidades com aluguel mensal de R$ 20 mil cada quando ocupadas, sem atrasos nem despesas.",
    states: [
      state("Ocupação total", "R$ 100 mil por mês",
        "Com as cinco unidades alugadas, elas geram R$ 100 mil de receita bruta mensal.",
        ["Unidades alugadas", "5 de 5", 100], ["Unidades vagas", "0 de 5", 0], ["Receita bruta", "R$ 100 mil"]),
      state("Uma unidade vaga", "R$ 80 mil por mês",
        "Como todos os aluguéis são iguais neste exemplo, a receita bruta cai 20%; a distribuição não precisa cair na mesma proporção.",
        ["Unidades alugadas", "4 de 5", 80], ["Unidades vagas", "1 de 5", 20], ["Receita bruta", "R$ 80 mil"]),
    ],
  },
  {
    kind: "families",
    title: "Imóveis e recebíveis: de onde vem a renda?",
    summary: "Aluguel e crédito imobiliário podem gerar receitas recorrentes, mas respondem a riscos diferentes.",
    states: [
      state("Imóveis", "Renda depende da locação",
        "A qualidade do imóvel e dos contratos influencia a capacidade de manter inquilinos e negociar aluguéis.",
        ["Receita típica", "Aluguéis"], ["Risco operacional", "Vacância e obras"], ["Contrato", "Renovação e reajuste"]),
      state("Recebíveis", "Renda depende dos pagamentos",
        "No crédito imobiliário, veja quem deve, como a dívida é corrigida e em que condições as garantias podem ser executadas.",
        ["Receita típica", "Juros dos títulos"], ["Risco de crédito", "Atraso ou inadimplência"], ["Indexador", "Sensibilidade a juros ou inflação"]),
    ],
  },
  {
    kind: "checklist",
    title: "Onde o risco se concentra?",
    summary: "Cruze a dependência de poucos pagadores com as datas de renovação ou vencimento e a capacidade de absorver imprevistos.",
    states: [
      state("Concentração", "Poucos pagadores movem o caixa?",
        "Imóveis diferentes podem depender do mesmo inquilino; títulos diferentes podem depender do mesmo grupo devedor.",
        ["Pagadores", "Peso dos maiores grupos"], ["Imóveis", "Peso por região ou segmento"], ["Crédito", "Exposição por grupo devedor"]),
      state("Prazos", "Vários vencimentos caem juntos?",
        "Renovações na mesma época podem ampliar o risco de vacância; vencimentos de títulos podem concentrar o reinvestimento.",
        ["Locação", "Calendário de renovações"], ["Crédito", "Amortizações e vencimentos"], ["Reinvestimento", "Condições podem mudar"]),
      state("Estresse", "Que evento aperta o caixa?",
        "Teste separadamente a saída de um inquilino relevante, um atraso de pagamento e uma despesa extraordinária.",
        ["Ocupação", "Saída do maior locatário"], ["Crédito", "Atraso do maior devedor"], ["Caixa", "Obra não prevista"]),
    ],
  },
];
