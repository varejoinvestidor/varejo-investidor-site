import type { WhatsAppLandingLocale } from "./whatsappChannels";

export const ELITE_LASTLINK_URL = "https://lastlink.com/p/CE761BB8E/checkout-payment/";

type JourneyCopy = {
  back: string;
  journey: string;
  receives: string;
  free: string;
  paid: string;
  formiga: [string, string, string];
  lobo: [string, string, string];
  eliteHeadline: string;
  eliteDescription: string;
  eliteBenefits: [string, string, string];
  risk: string;
  checkoutTitle: string;
  checkoutDescription: string;
  checkoutButton: string;
  plans: string;
};

const pt: JourneyCopy = {
  back: "Voltar ao site Varejo Investidor",
  journey: "Sua evolução no WhatsApp",
  receives: "O que você recebe",
  free: "Canal gratuito",
  paid: "Canal por assinatura",
  formiga: [
    "Bom Dia com uma ideia para aplicar à sua vida financeira.",
    "Explicações de finanças pessoais, economia e investimentos desde a base.",
    "Testes às segundas, quartas e sextas às 21h, com explicação à meia-noite (Brasília).",
  ],
  lobo: [
    "Relatório de mercado às 17h de Brasília, com fatos do dia e o que acompanhar.",
    "Análises de moedas, ouro, petróleo, índices e cripto, com contexto e gestão de risco.",
    "Testes de leitura e execução e uma seleção de sinais para conhecer o método.",
  ],
  eliteHeadline: "Receba 100% dos sinais e análises do Nível Harpia",
  eliteDescription: "No Elite, você recebe tudo o que é publicado para assinantes no canal: sinais operacionais e análises que ajudam a entender o cenário e o risco de cada operação.",
  eliteBenefits: [
    "Sinais com ativo, direção, entrada, objetivo e stop.",
    "Análises dos mercados acompanhados e contexto para a execução.",
    "Acesso pelo WhatsApp à rotina completa de Research do Nível Harpia.",
  ],
  risk: "100% se refere ao conteúdo publicado no Elite, não à taxa de acerto. Operações envolvem risco de perda.",
  checkoutTitle: "Assine o Elite pela Lastlink",
  checkoutDescription: "Acesse o checkout brasileiro para conferir o valor, o período da assinatura e as condições antes de pagar.",
  checkoutButton: "Ir para o checkout Lastlink",
  plans: "Conhecer o Elite",
};
const en: JourneyCopy = {
  back: "Back to Varejo Investidor",
  journey: "Your progression on WhatsApp",
  receives: "What you receive",
  free: "Free channel",
  paid: "Subscription channel",
  formiga: ["Practical ideas for everyday money decisions.", "The foundations of personal finance, economics and investing.", "Exercises and short knowledge checks to put the basics into practice."],
  lobo: ["Market briefs explaining what moved prices and what to watch.", "Coverage of currencies, gold, oil, indices and crypto with a focus on risk.", "Applied exercises and selected signals to get to know the method."],
  eliteHeadline: "Get 100% of the Harpy level’s signals and analysis",
  eliteDescription: "Elite subscribers receive every signal and analysis published for them in the channel, with context to understand the setup and its risks.",
  eliteBenefits: ["Signals with asset, direction, entry, target and stop.", "Analysis of the markets covered and context for execution.", "The full Harpy-level Research feed on WhatsApp."],
  risk: "100% refers to published Elite content, not the hit rate. Trading involves the risk of loss.",
  checkoutTitle: "Elite subscription via Lastlink",
  checkoutDescription: "Lastlink is the Brazilian checkout. Check the price, subscription period and terms before paying.",
  checkoutButton: "Open the Lastlink checkout",
  plans: "Explore Elite",
};
const es: JourneyCopy = {
  back: "Volver a Varejo Investidor",
  journey: "Tu evolución en WhatsApp",
  receives: "Qué recibes",
  free: "Canal gratuito",
  paid: "Canal de suscripción",
  formiga: ["Ideas prácticas para gestionar tu dinero.", "Fundamentos de finanzas personales, economía e inversión.", "Ejercicios y tests breves para poner en práctica lo aprendido."],
  lobo: ["Informes de mercado: qué movió los precios y qué seguir.", "Análisis de divisas, oro, petróleo, índices y cripto, con foco en el riesgo.", "Ejercicios aplicados y señales seleccionadas para conocer el método."],
  eliteHeadline: "Recibe el 100% de las señales y análisis del nivel Harpía",
  eliteDescription: "En Elite recibes todas las señales y análisis publicados para suscriptores, con contexto para entender cada escenario y sus riesgos.",
  eliteBenefits: ["Señales con activo, dirección, entrada, objetivo y stop.", "Análisis de mercado y contexto de ejecución.", "Todo el contenido de Research del nivel Harpía en WhatsApp."],
  risk: "El 100% se refiere al contenido de Elite, no a la tasa de acierto. Operar implica riesgo de pérdidas.",
  checkoutTitle: "Suscripción a Elite mediante Lastlink",
  checkoutDescription: "Lastlink es el checkout brasileño. Revisa el precio, la duración y las condiciones antes de pagar.",
  checkoutButton: "Abrir el checkout de Lastlink",
  plans: "Conocer Elite",
};
const fr: JourneyCopy = {
  back: "Retour au site Varejo Investidor",
  journey: "Votre progression sur WhatsApp",
  receives: "Ce que vous recevez",
  free: "Canal gratuit",
  paid: "Canal sur abonnement",
  formiga: ["Des idées simples pour gérer votre argent au quotidien.", "Les bases des finances personnelles, de l’économie et de l’investissement.", "Des exercices et de courts tests pour mettre les bases en pratique."],
  lobo: ["Des bilans pour comprendre les mouvements du marché et les points à suivre.", "Des analyses sur les devises, l’or, le pétrole, les indices et les cryptos, avec le risque en perspective.", "Des cas pratiques et une sélection de signaux pour découvrir la méthode."],
  eliteHeadline: "Recevez 100 % des signaux et analyses du niveau Harpie",
  eliteDescription: "Elite donne accès à tous les signaux et analyses publiés pour les abonnés, avec le contexte nécessaire pour comprendre chaque scénario et ses risques.",
  eliteBenefits: ["Signaux avec actif, sens de l’opération, entrée, objectif et stop.", "Analyses de marché et contexte d’exécution.", "L’ensemble du contenu Research du niveau Harpie sur WhatsApp."],
  risk: "100 % désigne le contenu publié dans Elite, pas un taux de réussite. Les opérations comportent un risque de perte.",
  checkoutTitle: "Abonnement Elite via Lastlink",
  checkoutDescription: "Lastlink est le service de paiement brésilien. Vérifiez le prix, la durée et les conditions avant de payer.",
  checkoutButton: "Ouvrir le paiement Lastlink",
  plans: "Découvrir Elite",
};

export function whatsappJourneyCopy(locale: WhatsAppLandingLocale | null) {
  if (!locale || locale === "pt" || locale === "pt-pt") return { copy: pt, lang: "pt-BR" };
  if (locale === "es") return { copy: es, lang: "es" };
  if (locale === "fr") return { copy: fr, lang: "fr" };
  return { copy: en, lang: "en" };
}
