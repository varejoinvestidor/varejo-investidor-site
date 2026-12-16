export type DeskBusinessCopy = {
  business: string;
  intro: string;
  headings: [string, string, string];
  models: [string, string, string][];
  incentives: string;
  scenarios: string;
  assumptions: string;
  funds: [string, string, string, string, string];
  floors: string;
  floorIntro: string;
  floorColumns: [string, string, string];
  floorRows: [string, string];
  floorNote: string;
  contracts: string;
};
export const businessPt: DeskBusinessCopy = {
  business: "De onde vem a receita da mesa?",
  intro: "Separe três perguntas: de onde vem o dinheiro da empresa, onde as ordens são executadas e de onde vem o pagamento do participante. O nome comercial do programa não responde a nenhuma delas.",
  headings: ["Modelo", "Receita e custos da empresa", "O que o participante deve conferir"],
  models: [
    ["Mesa institucional com capital próprio", "O resultado das operações com capital real pode ser positivo ou negativo; a empresa suporta custos de execução, dados e equipe.", "O vínculo pode ser de emprego ou contratual. A remuneração do operador não equivale a um saldo de carteira próprio."],
    ["Programa de avaliação e conta simulada", "A empresa pode cobrar taxa única, mensalidade ou reinício e pagar recompensas contratuais. O lucro virtual da conta não é, por si só, receita realizada no mercado nem dinheiro disponível para saque.", "Confira o que é cobrado, condições de reembolso, critérios de pagamento e se avaliação e etapa seguinte continuam simuladas."],
    ["Programa com etapa de negociação real", "Quando há envio real de ordens, o resultado de mercado e os custos de execução podem compor a economia do programa. Taxas ou recompensas ainda podem seguir o contrato.", "Confirme quem fornece o capital, quem absorve as perdas e quando ocorre a passagem da simulação para o mercado real."],
  ],
  incentives: "Se o programa cobra novas tentativas, existe receita mesmo quando o participante não passa. Antes de pagar, confira o custo total de repetir a avaliação, a forma de cálculo do pagamento e quais resultados a empresa comprova. Não presuma como uma mesa específica ganha dinheiro sem informação confiável.",
  scenarios: "Demonstrativo: saldo simulado não é dinheiro a receber",
  assumptions: "Exemplo fictício em dólares: taxa não reembolsável de 150, resultado simulado elegível de 1.200 e recompensa contratual de 80%, se todas as regras forem cumpridas. Não é previsão nem condição de qualquer fornecedor.",
  funds: ["Taxa paga", "Resultado simulado elegível", "Pagamento bruto, se aprovado", "Valor após a taxa, antes de impostos", "Se a avaliação falhar e não houver reembolso"],
  floors: "Limite fixo × limite móvel",
  floorIntro: "Em outro exemplo fictício, a conta começa em US$ 50.000 e permite uma perda total de US$ 2.500 a partir de sua referência. No modelo móvel ilustrado, a referência é o maior saldo de fechamento.",
  floorColumns: ["Momento", "Piso fixo", "Piso móvel"],
  floorRows: ["Início: saldo de US$ 50.000", "Novo pico de fechamento: US$ 51.000"],
  floorNote: "O piso móvel do exemplo subiu US$ 1.000, mesmo sem mudança no limite nominal. Na prática, confira se a referência é intradiária, de fechamento ou pelo patrimônio com posições abertas, se há trava no piso e como o limite diário é calculado.",
  contracts: "Antes de contratar, procure o regulamento do plano específico, a entidade responsável, custos, condições de pagamento, restrições a sinais externos e a regra atualizada de perda. Se o contrato for vago, não trate a oferta como se as condições estivessem confirmadas.",
};
