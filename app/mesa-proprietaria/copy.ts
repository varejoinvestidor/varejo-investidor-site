export type DeskCopy = {
  title: string;
  labels: [string, string, string, string, string, string, string, string, string];
  intro: string;
  model: [string, string][];
  phases: [string, string][];
  risks: [string, string][];
  example: string;
  elite: string;
  checklist: string[];
  faq: [string, string][];
  note: string;
};
export const pt: DeskCopy = {
  title: "Mesa proprietária",
  labels: ["Mercados", "Dois modelos, dois tipos de risco", "Da avaliação à conta", "Regras que definem o risco", "Exemplo didático em USD", "Compatibilidade com o Canal Elite", "Perguntas frequentes", "Conheça o Canal Elite", "Regras de programas: fontes oficiais"],
  intro: "Entenda o que uma mesa proprietária faz, como funcionam os programas de avaliação e o que verificar antes de usar sinais externos em uma conta do programa.",
  model: [
    ["Mesa institucional", "Uma empresa negocia por conta própria e assume o risco sobre o próprio capital. Isso difere de uma corretora que executa ordens de clientes."],
    ["Programa de avaliação", "O participante tenta cumprir metas e limites de risco sob contrato. A avaliação e a etapa seguinte podem ser simuladas; conta ‘financiada’ não significa necessariamente capital real disponível ao participante."],
  ],
  phases: [
    ["Leia o contrato", "Confira entidade, jurisdição, taxas, reinícios, mercados, plataforma, restrições e política de pagamento."],
    ["Passe pela avaliação", "Quando houver desafio, entenda como a meta, os dias mínimos e os limites são medidos; atingir a meta não compensa quebrar uma regra."],
    ["Confirme o tipo de conta", "Após aprovação, verifique se a conta continua simulada ou se as ordens passam a ser executadas com capital real."],
    ["Acompanhe as condições", "Limites, regras de consistência e critérios para solicitar pagamentos podem continuar valendo após a aprovação."],
  ],
  risks: [
    ["Perda diária e total", "Compare os dois limites e saiba se o piso é fixo ou acompanha o saldo ou patrimônio conforme as regras do plano."],
    ["Saldo e patrimônio", "Veja se o cálculo inclui posições abertas, comissões e financiamento; conheça o horário e o fuso de reinício diário."],
    ["Janelas e instrumentos", "Verifique tamanho máximo, ativos habilitados e permissões em notícias, durante a noite e no fim de semana."],
    ["Custos e pagamentos", "Confira taxas iniciais e recorrentes, reinícios e regras de consistência, elegibilidade e retirada; uma taxa paga não garante aprovação nem pagamento."],
  ],
  example: "Numa conta fictícia de US$ 50.000 com limite diário de US$ 2.500, perder US$ 900 em operações encerradas e US$ 400 em posições abertas deixa US$ 1.200 de folga diária, se o plano contar ambas as perdas e sem outros custos. O limite total pode reduzir essa folga, e ela não é um orçamento recomendado.",
  elite: "O Elite pode servir para estudar contexto, tese e invalidação. Usar um sinal numa conta de avaliação ou financiada só é compatível quando as regras escritas do plano permitem sinal externo e o modo de execução escolhido. Em caso de dúvida, obtenha confirmação por escrito antes de executar.",
  checklist: [
    "Confirme se a mesa permite sinais de terceiros e se distingue execução manual, cópia e automação.",
    "Confira instrumento, especificação do contrato, horário permitido, tamanho de posição e limites efetivos da conta.",
    "Não compartilhe credenciais nem delegue a operação sem autorização expressa; digitar a ordem manualmente não contorna uma proibição.",
    "Sem autorização clara, use o material do Elite só para estudo, sem replicar o sinal na conta do programa.",
  ],
  faq: [
    ["Posso perder dinheiro mesmo numa conta simulada?", "Sim. Taxas de avaliação, assinatura ou reinício podem ser cobradas em dinheiro real, ainda que as operações sejam simuladas."],
    ["Uma conta financiada é sempre uma conta real?", "Não. O contrato deve esclarecer se a negociação é simulada, real ou se há transição entre as duas."],
    ["O Elite garante que eu passe ou receba pagamentos?", "Não. O Elite não administra sua conta, não garante compatibilidade nem promete aprovação, rentabilidade ou pagamento."],
  ],
  note: "Material educativo, sem indicação de mesas ou recomendação de investimento. Os exemplos não representam condições comerciais de um programa específico.",
};
