type FormigaCopy = {
  title: string;
  intro: string;
  formationTitle: string;
  formationIntro: string;
  philosophyTitle: string;
  takeaways: [string, string, string, string, string];
  practice: {
    eyebrow: string; title: string; intro: string; totals: [string, string, string];
    reflection: string; next: string; note: string;
  };
  close: { title: string; text: string; cta: string };
};

export const formigaCopy: Partial<Record<string, FormigaCopy>> = {
  pt: {
    title: "Entenda seu dinheiro antes de investir.",
    intro: "A Formiga é o ponto de partida da Formação Varejo Investidor. Você organiza suas finanças, aprende como os mercados funcionam e pratica avaliar risco antes de comprometer seu dinheiro.",
    formationTitle: "Sua trilha em cinco etapas",
    formationIntro: "Comece por renda, contas e dívidas. Cada etapa acrescenta uma habilidade para você entender o que está fazendo antes de tomar a próxima decisão.",
    philosophyTitle: "Por que a Formiga?",
    takeaways: [
      "Mapeie o que entra, o que sai e quais dívidas pesam no mês.",
      "Monte uma rotina de revisão e defina uma primeira meta de caixa.",
      "Compare dois tipos de investimento por função, liquidez e risco.",
      "Explique o que pode dar errado antes de expor seu capital.",
      "Use uma lista de critérios para revisar uma decisão e saber se faz sentido avançar.",
    ],
    practice: {
      eyebrow: "Exercício Formiga 1",
      title: "Quanto sobra no seu mês?",
      intro: "Imagine que, neste mês, sua renda líquida foi de R$ 3.000 e suas despesas somaram R$ 2.700.",
      totals: ["Renda líquida", "Despesas do mês", "Saldo do mês"],
      reflection: "Os R$ 300 mostram o saldo deste mês. Eles não dizem quanto você pode deixar investido sem precisar resgatar.",
      next: "Teste com os seus números: separe gastos fixos, variáveis e parcelas. Anote as contas que já sabe que vencem nos próximos 30 dias e veja o que muda.",
      note: "Valores fictícios, apenas para o exercício.",
    },
    close: {
      title: "Comece pelo Canal Formiga",
      text: "No WhatsApp, acompanhe conteúdos curtos de educação financeira. Escolha um tema e aplique uma ideia à sua rotina antes de passar para o próximo.",
      cta: "Entrar de graça no WhatsApp",
    },
  },
  en: {
    title: "Understand your money before you invest.",
    intro: "Formiga is the starting point of the Varejo Investidor programme. Organise your finances, learn how markets work and practise weighing risk before putting your money on the line.",
    formationTitle: "Your five-step learning path",
    formationIntro: "Start with income, bills and debt. Each stage adds a skill that helps you make sense of your next decision.",
    philosophyTitle: "Why an ant?",
    takeaways: [
      "Track income and spending, and identify which debts put pressure on your budget.",
      "Set a weekly review routine and a first cash savings goal.",
      "Compare two investment types by purpose, liquidity and risk.",
      "Explain what could go wrong before putting your capital at risk.",
      "Use a checklist to review a decision and decide whether to move on.",
    ],
    practice: {
      eyebrow: "Formiga 1 exercise",
      title: "What is left at the end of the month?",
      intro: "Imagine your take-home pay this month was $3,000 and you spent $2,700.",
      totals: ["Take-home income", "Monthly expenses", "Monthly balance"],
      reflection: "The $300 is this month’s balance. It does not tell you how much you can keep invested without needing to withdraw it.",
      next: "Try it with your own numbers: separate fixed costs, variable costs and debt payments. List the bills due in the next 30 days and see what changes.",
      note: "Fictional amounts for practice only.",
    },
    close: {
      title: "Start with the Formiga channel",
      text: "Follow short financial education posts on WhatsApp. Pick one topic and try an idea in your own routine before moving on.",
      cta: "Join free on WhatsApp",
    },
  },
  es: {
    title: "Entiende tu dinero antes de invertir.",
    intro: "Hormiga es el punto de partida de la Formación Varejo Investidor. Organiza tus finanzas, aprende cómo funcionan los mercados y practica cómo evaluar el riesgo antes de comprometer tu dinero.",
    formationTitle: "Tu recorrido en cinco etapas",
    formationIntro: "Empieza por ingresos, gastos y deudas. En cada etapa, desarrolla una habilidad que te ayude a tomar la siguiente decisión.",
    philosophyTitle: "¿Por qué la hormiga?",
    takeaways: [
      "Registra lo que entra, lo que sale y las deudas que más pesan en tu presupuesto.",
      "Establece una rutina de revisión y una primera meta de ahorro.",
      "Compara dos tipos de inversión por su función, liquidez y riesgo.",
      "Explica qué podría salir mal antes de exponer tu capital.",
      "Usa una lista de criterios para revisar una decisión y saber si conviene avanzar.",
    ],
    practice: {
      eyebrow: "Ejercicio Hormiga 1",
      title: "¿Cuánto te queda a fin de mes?",
      intro: "Imagina que este mes tus ingresos netos fueron de 3.000 y tus gastos sumaron 2.700, en la misma moneda.",
      totals: ["Ingresos netos", "Gastos del mes", "Saldo del mes"],
      reflection: "El saldo es de 300. Esa cifra no te dice cuánto puedes mantener invertido sin tener que retirarlo.",
      next: "Prueba con tus números: separa los gastos fijos, los variables y las cuotas. Anota los pagos que vencen en los próximos 30 días y observa qué cambia.",
      note: "Cifras ficticias, solo para el ejercicio.",
    },
    close: {
      title: "Empieza por el Canal Hormiga",
      text: "Sigue contenidos breves de educación financiera en WhatsApp. Elige un tema y pon una idea en práctica antes de pasar al siguiente.",
      cta: "Únete gratis en WhatsApp",
    },
  },
};
