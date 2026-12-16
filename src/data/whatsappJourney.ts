import type { WhatsAppLandingLocale } from "./whatsappChannels";

export const ELITE_LASTLINK_URL = "https://lastlink.com/p/CE761BB8E/checkout-payment/";
export const ELITE_LASTLINK_EN_URL = "https://lastlink.com/p/CAA0B28A8/checkout-payment";

type JourneyCopy = {
  back: string;
  journey: string;
  receives: string;
  free: string;
  paid: string;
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
  lobo: ["Market briefs explaining what moved prices and what to watch.", "Coverage of currencies, gold, oil, indices and crypto with a focus on risk.", "Applied exercises and selected signals to get to know the method."],
  eliteHeadline: "Get 100% of the Harpy level’s signals and analysis",
  eliteDescription: "Elite subscribers receive every signal and analysis published for them in the channel, with context to understand the setup and its risks.",
  eliteBenefits: ["Signals with asset, direction, entry, target and stop.", "Analysis of the markets covered and context for execution.", "The full Harpy-level Research feed on WhatsApp."],
  risk: "100% refers to published Elite content, not the hit rate. Trading involves the risk of loss.",
  checkoutTitle: "Elite subscription via Lastlink",
  checkoutDescription: "Open the English-language Harpia Elite checkout. Review the price, billing period and terms before paying.",
  checkoutButton: "Open the Lastlink checkout",
  plans: "Explore Elite",
};
const es: JourneyCopy = {
  back: "Volver a Varejo Investidor",
  journey: "Tu evolución en WhatsApp",
  receives: "Qué recibes",
  free: "Canal gratuito",
  paid: "Canal de suscripción",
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

type FormigaBenefits = [heading: string, daily: string, levels: string, practice: string];

const formigaBenefits = {
  pt: [
    "O que você recebe",
    "Bom Dia com dicas de desenvolvimento pessoal, profissional e econômico: hábitos, carreira e decisões com dinheiro.",
    "Dicas inspiradas nos 15 níveis da Formação Varejo Investidor: 5 de Formiga, 5 de Lobo e 5 de Harpia.",
    "Testes às segundas, quartas e sextas, às 21h, com explicação à meia-noite (horário de Brasília).",
  ],
  "pt-pt": [
    "O que recebe",
    "Bom Dia com sugestões de desenvolvimento pessoal, profissional e económico: hábitos, carreira e decisões financeiras.",
    "Sugestões inspiradas nos 15 níveis da formação Varejo Investidor: 5 de Formiga, 5 de Lobo e 5 de Harpia.",
    "Testes curtos com explicações para pôr em prática o que aprendeu.",
  ],
  en: [
    "What you receive",
    "Good Morning tips for personal, professional and financial growth: habits, career and money decisions.",
    "Tips inspired by all 15 levels of the Varejo Investidor program: five each in Formiga, Lobo and Harpia.",
    "Short quizzes with explanations to put what you learn into practice.",
  ],
  es: [
    "Qué recibes",
    "Buenos días con consejos para tu desarrollo personal, profesional y económico: hábitos, carrera y decisiones sobre el dinero.",
    "Consejos inspirados en los 15 niveles de la formación Varejo Investidor: cinco de Formiga, cinco de Lobo y cinco de Harpia.",
    "Pruebas breves con explicaciones para poner en práctica lo aprendido.",
  ],
  fr: [
    "Ce que vous recevez",
    "Des conseils du matin pour avancer sur les plans personnel, professionnel et financier : habitudes, carrière et décisions d’argent.",
    "Des conseils inspirés des 15 niveaux de la formation Varejo Investidor : cinq pour Formiga, cinq pour Lobo et cinq pour Harpia.",
    "De courts quiz commentés pour mettre en pratique ce que vous apprenez.",
  ],
  de: [
    "Das erhalten Sie",
    "Guten-Morgen-Tipps für die persönliche, berufliche und finanzielle Entwicklung: Gewohnheiten, Karriere und Geldentscheidungen.",
    "Tipps aus den Themen aller 15 Stufen des Varejo-Investidor-Programms: je fünf für Formiga, Lobo und Harpia.",
    "Kurze Quizfragen mit Erklärungen, um das Gelernte anzuwenden.",
  ],
  it: [
    "Cosa ricevi",
    "Consigli del buongiorno per crescere sul piano personale, professionale ed economico: abitudini, carriera e scelte sul denaro.",
    "Consigli ispirati ai 15 livelli della formazione Varejo Investidor: cinque per Formiga, cinque per Lobo e cinque per Harpia.",
    "Brevi quiz con spiegazioni per mettere in pratica ciò che impari.",
  ],
  ar: [
    "ماذا يصلك؟",
    "نصائح صباحية للنمو الشخصي والمهني والمالي: العادات والمسار المهني والقرارات المتعلقة بالمال.",
    "نصائح مستوحاة من 15 مستوى في برنامج Varejo Investidor: خمسة لكل من Formiga وLobo وHarpia.",
    "اختبارات قصيرة مع شروح لتطبيق ما تتعلمه.",
  ],
  fa: [
    "چه چیزهایی دریافت می‌کنید؟",
    "نکته‌های صبحگاهی برای رشد فردی، شغلی و مالی: عادت‌ها، مسیر حرفه‌ای و تصمیم‌های مالی.",
    "نکته‌هایی برگرفته از ۱۵ سطح دوره Varejo Investidor: پنج سطح در هر یک از Formiga، Lobo و Harpia.",
    "آزمون‌های کوتاه همراه با توضیح برای تمرین آموخته‌ها.",
  ],
  hi: [
    "आपको क्या मिलेगा",
    "सुबह के सुझाव: आदतों, करियर और पैसे से जुड़े फ़ैसलों के ज़रिए व्यक्तिगत, पेशेवर और आर्थिक विकास करें।",
    "Varejo Investidor के 15 स्तरों से प्रेरित सुझाव: Formiga, Lobo और Harpia में पाँच-पाँच स्तर।",
    "सीखी हुई बातों को आज़माने के लिए छोटी प्रश्नोत्तरी, जवाबों की व्याख्या के साथ।",
  ],
  ur: [
    "آپ کو کیا ملے گا؟",
    "ذاتی، پیشہ ورانہ اور مالی ترقی کے لیے صبح کی تجاویز: عادتیں، پیشہ ورانہ سفر اور پیسوں سے متعلق فیصلے۔",
    "Varejo Investidor کے 15 درجوں سے اخذ کردہ تجاویز: Formiga، Lobo اور Harpia کے پانچ پانچ درجے۔",
    "سیکھی ہوئی باتوں کو عملی شکل دینے کے لیے مختصر سوالات اور ان کی وضاحت۔",
  ],
  bn: [
    "যা পাবেন",
    "ব্যক্তিগত, পেশাগত ও আর্থিক উন্নতির জন্য সকালের পরামর্শ: অভ্যাস, কর্মজীবন ও অর্থসংক্রান্ত সিদ্ধান্ত।",
    "Varejo Investidor-এর ১৫টি স্তর থেকে নেওয়া পরামর্শ: Formiga, Lobo ও Harpia-তে পাঁচটি করে স্তর।",
    "যা শিখছেন তা কাজে লাগাতে ব্যাখ্যাসহ ছোট কুইজ।",
  ],
  tr: [
    "Seni neler bekliyor?",
    "Kişisel, mesleki ve finansal gelişim için sabah önerileri: alışkanlıklar, kariyer ve para kararları.",
    "Varejo Investidor programının 15 seviyesinden öneriler: Formiga, Lobo ve Harpia için beşer seviye.",
    "Öğrendiklerini uygulamak için açıklamalı kısa testler.",
  ],
  ru: [
    "Что вы получаете",
    "Утренние советы для личного, профессионального и финансового развития: привычки, карьера и решения о деньгах.",
    "Советы по темам всех 15 уровней программы Varejo Investidor: по пять в Formiga, Lobo и Harpia.",
    "Короткие тесты с объяснениями, чтобы применять знания на практике.",
  ],
  id: [
    "Yang Anda dapatkan",
    "Kiat pagi untuk pengembangan diri, karier, dan keuangan: kebiasaan, pekerjaan, dan keputusan tentang uang.",
    "Kiat dari 15 jenjang program Varejo Investidor: masing-masing lima di Formiga, Lobo, dan Harpia.",
    "Kuis singkat dengan penjelasan untuk menerapkan hal yang dipelajari.",
  ],
  vi: [
    "Bạn nhận được gì?",
    "Gợi ý mỗi sáng để phát triển bản thân, sự nghiệp và tài chính: thói quen, công việc và quyết định về tiền bạc.",
    "Gợi ý từ 15 cấp độ của chương trình Varejo Investidor: mỗi nhóm Formiga, Lobo và Harpia có 5 cấp độ.",
    "Bài kiểm tra ngắn kèm giải thích để vận dụng kiến thức.",
  ],
  th: [
    "สิ่งที่คุณจะได้รับ",
    "เคล็ดลับยามเช้าเพื่อพัฒนาตนเอง การงาน และการเงิน ผ่านเรื่องนิสัย อาชีพ และการตัดสินใจเรื่องเงิน",
    "เคล็ดลับจากหลักสูตร Varejo Investidor ทั้ง 15 ระดับ โดย Formiga, Lobo และ Harpia มีอย่างละ 5 ระดับ",
    "แบบทดสอบสั้นพร้อมคำอธิบายเพื่อนำสิ่งที่เรียนไปใช้จริง",
  ],
  tl: [
    "Ang matatanggap mo",
    "Mga tip tuwing umaga para sa pag-unlad ng sarili, trabaho, at pananalapi: mga gawi, karera, at pasya tungkol sa pera.",
    "Mga tip mula sa 15 antas ng programa ng Varejo Investidor: tiglima sa Formiga, Lobo, at Harpia.",
    "Maiikling pagsusulit na may paliwanag para magamit ang mga natutuhan.",
  ],
  zh: [
    "你会收到什么",
    "晨间实用建议，助你实现个人、职业与财务成长：培养习惯、规划职业、做好金钱决策。",
    "内容取材于 Varejo Investidor 的 15 个学习级别：Formiga、Lobo 和 Harpia 各有 5 级。",
    "附带讲解的小测验，帮助你把所学用到实际生活中。",
  ],
  ja: [
    "受け取れる内容",
    "朝のヒントで、習慣づくり、キャリア、お金の判断を学び、自己・仕事・家計の成長につなげます。",
    "Varejo Investidorの全15レベルをもとにしたヒント。Formiga、Lobo、Harpiaに各5レベルあります。",
    "解説付きのミニテストで、学んだことを実践できます。",
  ],
  ko: [
    "받을 수 있는 내용",
    "개인·직업·재무 성장을 돕는 아침 팁: 습관, 경력, 돈에 관한 의사 결정.",
    "Varejo Investidor 과정의 15개 레벨에서 얻은 팁: Formiga, Lobo, Harpia에 각각 5개씩 있습니다.",
    "학습 내용을 적용해 보는 짧은 퀴즈와 해설.",
  ],
  pl: [
    "Co otrzymujesz",
    "Poranne wskazówki wspierające rozwój osobisty, zawodowy i finansowy: nawyki, kariera i decyzje dotyczące pieniędzy.",
    "Wskazówki oparte na 15 poziomach programu Varejo Investidor: po pięć w Formiga, Lobo i Harpia.",
    "Krótkie testy z wyjaśnieniami, by wykorzystać wiedzę w praktyce.",
  ],
  he: [
    "מה מקבלים?",
    "טיפים של בוקר לצמיחה אישית, מקצועית וכלכלית: הרגלים, קריירה והחלטות על כסף.",
    "טיפים בהשראת 15 הרמות של תוכנית Varejo Investidor: חמש בכל אחד מהשלבים Formiga, Lobo ו־Harpia.",
    "שאלונים קצרים עם הסברים שיעזרו ליישם את מה שלומדים.",
  ],
} satisfies Record<WhatsAppLandingLocale, FormigaBenefits>;

export function whatsappFormigaBenefits(locale: WhatsAppLandingLocale) {
  const [heading, ...items] = formigaBenefits[locale];
  const lang = locale === "pt" ? "pt-BR" : locale === "pt-pt" ? "pt-PT" : locale === "tl" ? "fil" : locale === "zh" ? "zh-CN" : locale;
  return { heading, items, lang };
}
