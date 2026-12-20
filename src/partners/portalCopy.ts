import type { SupportedLocale } from "../i18n/locales";

export type PortalCopy = {
  kicker: string;
  heroTitle: string;
  heroSub: string;
  heroBody: string;
  ctaEco: string;
  ctaJoin: string;
  since: string;
  langs: string;
  markets: string;
  ambitionTitle: string;
  ambitionText: string;
  pathsTitle: string;
  pathsSub: string;
  levelsNote: string;
  affiliateTitle: string;
  affiliateText: string;
  affiliateAction: string;
  affiliateRoles: { title: string; text: string }[];
  affiliateExample: { title: string; text: string };
  leaderTitle: string;
  leaderText: string;
  leaderNote: string;
  splitTitle: string;
  splitSub: string;
  houseRole: string;
  simTitle: string;
  simDisclaimer: string;
  equityTitle: string;
  equityText: string;
  equityNo: string;
  compareLine: string;
  rewardsTitle: string;
  rewardsText: string;
  rewardsNote: string;
  officesTitle: string;
  officesText: string;
  officesNote: string;
  globalTitle: string;
  globalText: string;
  noPresence: string;
  stepsTitle: string;
  steps: { title: string; text: string }[];
  finalTitle: string;
  finalText: string;
  finalLine: string;
  careers: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
};

const pt: PortalCopy = {
  kicker: "Varejo Investidor Partners",
  heroTitle: "Uma marca global. Uma rede de pessoas. Uma estrutura de crescimento compartilhado.",
  heroSub: "Estamos construindo um ecossistema internacional que conecta educação financeira, inteligência de mercado, tecnologia, distribuição comercial e desenvolvimento de negócios.",
  heroBody: "Acreditamos que grandes organizações são construídas por pessoas capazes de desenvolver mercados, liderar equipes e transformar conhecimento em oportunidades. Independentemente do seu país ou idioma, existe a possibilidade de participar dessa construção.",
  ctaEco: "Conheça o ecossistema",
  ctaJoin: "Torne-se um parceiro",
  since: "Desde 2018",
  langs: "21 idiomas",
  markets: "Mercados globais",
  ambitionTitle: "Não estamos construindo apenas uma audiência. Estamos construindo uma organização global.",
  ambitionText: "Nossa ambição para 2040 é contribuir para que US$ 1 trilhão em patrimônio de clientes esteja conectado ao ecossistema Varejo Investidor, por meio de atividades de acompanhamento, orientação ou gestão devidamente autorizadas. Esta é uma ambição institucional de longo prazo. Não é patrimônio atualmente administrado e não é garantia de resultados.",
  pathsTitle: "Diferentes responsabilidades. Uma visão compartilhada.",
  pathsSub: "Escolha como deseja participar da construção do Varejo Investidor. Desenvolva sua operação comercial, lidere mercados ou contribua para a construção patrimonial da organização.",
  levelsNote: "Os personagens representam modalidades do Partners. Eles não alteram os níveis da formação educacional.",
  affiliateTitle: "Transforme sua capacidade de comunicação em uma operação comercial.",
  affiliateText: "O afiliado conduz o próprio marketing, constrói sua audiência, conquista novos clientes e faz a abordagem comercial. O Varejo Investidor fornece a estrutura para que essa operação funcione, sem exigir que o afiliado desenvolva produtos ou tecnologia do zero.",
  affiliateAction: "Quero iniciar minha operação",
  affiliateRoles: [
    { title: "Você desenvolve o público", text: "Escolhe como atrair e engajar sua audiência, produz conteúdo e conversa com quem demonstra interesse nas ofertas aprovadas." },
    { title: "O Varejo Investidor dá suporte à operação", text: "Fornece os produtos elegíveis, a infraestrutura comercial e formas aprovadas de rastrear vendas, além de materiais e orientação conforme disponibilidade." },
    { title: "Vocês definem como expandir", text: "Conforme o acordo e as regras da marca, você pode adaptar o modelo dos canais gratuitos ao seu público e contribuir para a expansão em idiomas ou mercados aprovados." },
  ],
  affiliateExample: { title: "Exemplo: do conteúdo à venda", text: "Você pode publicar conteúdo sobre finanças, convidar sua audiência para um canal gratuito e, quando fizer sentido, apresentar uma oferta aprovada usando seu link. Criar o canal ou atrair inscritos não gera comissão por si só: só contam as vendas elegíveis atribuídas à sua operação, conforme o contrato." },
  leaderTitle: "Não desenvolva apenas uma audiência. Desenvolva um mercado.",
  leaderText: "O líder coordena equipes e uma operação comercial em um país, idioma, região ou mercado aprovado. A participação é de 20% sobre as vendas elegíveis da operação liderada.",
  leaderNote: "A liderança não é participação societária. A remuneração depende da atividade comercial efetiva, não do simples recrutamento.",
  splitTitle: "Crescimento compartilhado. Responsabilidades definidas.",
  splitSub: "A estrutura comercial alinha quem conquista clientes, quem desenvolve operações e quem constrói a infraestrutura.",
  houseRole: "Produtos, tecnologia, infraestrutura, inteligência de mercado, educação, suporte e crescimento institucional.",
  simTitle: "Visualize o potencial da sua operação comercial.",
  simDisclaimer: "As simulações são exclusivamente ilustrativas e não representam promessa, previsão ou garantia de ganhos. Os resultados dependem da atividade comercial, das condições contratuais e da receita efetivamente elegível.",
  equityTitle: "Não apenas participe do crescimento. Participe da construção do patrimônio empresarial.",
  equityText: "O Varejo Investidor está estruturando uma sociedade independente, por outro CNPJ, que deterá 20% do capital societário. Os participantes selecionados ingressam nessa sociedade, com participações formalizadas por instrumentos próprios. A entrada depende de aprovação, elegibilidade e formalização jurídica. O contato é uma manifestação de interesse, não uma aquisição nem uma oferta pública.",
  equityNo: "Não. Os 20% são a participação societária prevista para a sociedade independente no capital do Varejo Investidor. Não são comissão comercial nem distribuição automática de faturamento. Não há garantia de dividendos, valorização ou liquidez.",
  compareLine: "Três formas de contribuir. Diferentes responsabilidades. Uma visão de longo prazo.",
  rewardsTitle: "Reconhecemos quem constrói conosco.",
  rewardsText: "O Varejo Partners Rewards é uma estrutura de reconhecimento associada a desempenho, consistência e contribuição. As categorias previstas incluem tecnologia, inteligência artificial, produção de conteúdo e reconhecimento institucional.",
  rewardsNote: "Nenhum benefício é garantido antes de meta, disponibilidade, elegibilidade e regulamento vigente.",
  officesTitle: "O próximo escritório do Varejo Investidor poderá nascer da sua operação.",
  officesText: "Líderes com capacidade de gestão e desenvolvimento comercial podem apresentar projetos de operação física. Escritórios planejados não são unidades existentes.",
  officesNote: "A abertura depende de aprovação institucional, viabilidade econômica e regularidade jurídica e regulatória.",
  globalTitle: "Nossa tecnologia é global. Nossa distribuição é regional. Nossa ambição é compartilhada.",
  globalText: "Os idiomas abaixo são os idiomas do site. Um idioma disponível não significa operação comercial ativa naquele país.",
  noPresence: "Nenhum país está marcado como operação comercial ativa até o administrador habilitar o mercado.",
  stepsTitle: "Como começar no Partners",
  steps: [
    { title: "Escolha sua modalidade", text: "Comece como afiliado se o seu foco é construir audiência e adquirir clientes." },
    { title: "Apresente seu perfil", text: "Para afiliar-se ao Elite Brasil, use o convite da Lastlink na seção Afiliado. Para outras modalidades, leve sua experiência, seus canais, seu público e sua proposta ao WhatsApp oficial na seção correspondente." },
    { title: "Avaliação das demais modalidades", text: "Fora da afiliação direta ao Elite Brasil, a equipe avalia seu perfil, o mercado e a proposta de parceria." },
    { title: "Formalize o acordo", text: "Se aprovado, alinhe os produtos, as regras de marca, a atribuição e as condições comerciais." },
    { title: "Comece a operar", text: "Organize seu calendário, ative seus canais e acompanhe as vendas atribuídas pelo meio combinado." },
  ],
  finalTitle: "O futuro não será construído por uma única pessoa.",
  finalText: "Será construído por pessoas capazes de conectar conhecimento, tecnologia, mercados e oportunidades. Você não precisa construir tudo sozinho.",
  finalLine: "Construa conosco.",
  careers: "Oportunidades profissionais e contratação ficam em Trabalhe Conosco. Partners é desenvolvimento comercial e empresarial.",
  faqTitle: "Perguntas frequentes",
  faq: [
    { q: "O que é o Varejo Investidor Partners?", a: "Uma infraestrutura de desenvolvimento comercial, liderança, expansão e, em trilha separada, participação societária." },
    { q: "Como funciona a comissão do afiliado?", a: "40% sobre vendas elegíveis atribuídas à operação do afiliado, conforme contrato e regras vigentes." },
    { q: "Como funciona a participação comercial do líder?", a: "20% sobre as vendas elegíveis da operação liderada. Não é participação societária." },
    { q: "Qual é a diferença entre afiliado e líder?", a: "O afiliado faz o marketing e a aquisição de clientes; o líder coordena equipes e desenvolve a operação comercial em um mercado aprovado." },
    { q: "Posso atuar em diferentes países?", a: "Somente nos mercados e condições aprovados." },
    { q: "Preciso possuir experiência no mercado financeiro?", a: "Não é um requisito universal. A avaliação considera a modalidade escolhida." },
    { q: "Como são atribuídas as vendas?", a: "Pela identificação comercial aprovada, como o link individual. Entrar em um canal não atribui uma venda." },
    { q: "Como funcionam as renovações?", a: "Seguem o contrato e a regra comercial vigente. Esta página não publica uma regra ainda não aprovada." },
    { q: "Como são realizados os pagamentos?", a: "Conforme o contrato e a plataforma de pagamento aplicável. Não há repasse automático nesta página." },
    { q: "Posso ser afiliado e líder simultaneamente?", a: "Somente se a instituição aprovar as duas funções. Elas não se confundem." },
    { q: "Como posso me tornar líder?", a: "Por manifestação de interesse, avaliação e aprovação. A liderança não é automática." },
    { q: "Como funciona a estrutura societária?", a: "Uma sociedade independente, por outro CNPJ, está prevista para deter 20% do Varejo Investidor. Os sócios entram nessa sociedade, não na distribuição comercial." },
    { q: "Os sócios recebem 20% do faturamento?", a: "Não. Os 20% representam a participação societária prevista da sociedade independente no capital do Varejo Investidor. Não representam comissão nem distribuição automática de faturamento." },
    { q: "Qual é a diferença entre comissão e participação societária?", a: "A comissão remunera venda elegível. A participação societária é uma relação de propriedade indireta, sujeita a instrumento jurídico." },
    { q: "Como posso apresentar um projeto de escritório?", a: "Use o botão de WhatsApp oficial na seção de expansão e apresente seu projeto. A aprovação não cria um escritório existente." },
    { q: "Como funciona o programa de recompensas?", a: "Reconhecimento condicionado a metas, disponibilidade, elegibilidade e regulamento. Não é benefício garantido." },
    { q: "O Partners fornece listas de contatos ou clientes prontos?", a: "Não. O afiliado constrói a própria audiência e é responsável por atrair e abordar seus potenciais clientes. A parceria oferece a estrutura para divulgar ofertas autorizadas e atribuir vendas elegíveis." },
    { q: "Posso adaptar o modelo dos canais gratuitos?", a: "Sim, quando previsto no acordo. A adaptação ao público, idioma ou mercado deve respeitar as condições comerciais e as diretrizes de uso da marca." },
  ],
};

const enFaq = [
  { q: "What is Varejo Investidor Partners?", a: "An infrastructure for commercial development, leadership, expansion, and, on a separate path, equity participation." },
  { q: "How does the affiliate commission work?", a: "40% of eligible sales attributed to the affiliate operation, under the contract and the current rules." },
  { q: "How does the leader’s commercial share work?", a: "20% of eligible sales from the operation led. It is not equity." },
  { q: "What is the difference between affiliate and leader?", a: "The affiliate owns marketing and customer acquisition; the leader coordinates teams and develops the commercial operation in an approved market." },
  { q: "Can I work in different countries?", a: "Only in markets and conditions that are approved." },
  { q: "Do I need financial-market experience?", a: "It is not a universal requirement. Review depends on the path you choose." },
  { q: "How are sales attributed?", a: "By the approved commercial identification, such as an individual link. Joining a channel does not attribute a sale." },
  { q: "How do renewals work?", a: "They follow the contract and the current commercial rule. This page does not publish a rule that is not approved." },
  { q: "How are payments made?", a: "Under the contract and the applicable payment platform. This page does not move money." },
  { q: "Can I be an affiliate and a leader at the same time?", a: "Only if the institution approves both roles. They are not the same role." },
  { q: "How can I become a leader?", a: "By expressing interest, review, and approval. Leadership is not automatic." },
  { q: "How does the equity structure work?", a: "An independent company, with its own registration, is planned to hold 20% of Varejo Investidor. Members enter that company, not the commercial split." },
  { q: "Do members receive 20% of revenue?", a: "No. The 20% is the planned equity stake of the independent company in Varejo Investidor. It is not a commission and it is not an automatic share of revenue." },
  { q: "What is the difference between commission and equity?", a: "Commission pays eligible sales. Equity is an indirect ownership relation, subject to a legal instrument." },
  { q: "How can I propose an office?", a: "Use the official WhatsApp button in the expansion section to present your proposal. Approval does not create an existing office." },
  { q: "How does the rewards program work?", a: "Recognition depends on targets, availability, eligibility, and regulation. It is not a guaranteed benefit." },
  { q: "Does Partners provide contact lists or ready-to-buy customers?", a: "No. Affiliates build their own audience and are responsible for attracting and contacting prospects. The partnership provides the infrastructure to promote approved offers and attribute eligible sales." },
  { q: "Can I adapt the free-channel model?", a: "Yes, when allowed under the agreement. Any adaptation for a particular audience, language, or market must follow the commercial terms and brand guidelines." },
];

const en: PortalCopy = {
  ...pt,
  kicker: "Varejo Investidor Partners",
  heroTitle: "A global brand. A network of people. A structure of shared growth.",
  heroSub: "We are building an international ecosystem that connects financial education, market intelligence, technology, commercial distribution, and business development.",
  heroBody: "Large organizations are built by people who can develop markets, lead teams, and turn knowledge into opportunity. Whatever your country or language, there is a way to take part.",
  ctaEco: "Explore the ecosystem",
  ctaJoin: "Become a partner",
  since: "Since 2018",
  langs: "21 languages",
  markets: "Global markets",
  ambitionTitle: "We are not building only an audience. We are building a global organization.",
  ambitionText: "Our ambition for 2040 is to help connect US$ 1 trillion of client wealth to the Varejo Investidor ecosystem through duly authorized monitoring, guidance, or management. This is a long-term institutional ambition. It is not assets under management today and it is not a guarantee of results.",
  pathsTitle: "Different responsibilities. One shared vision.",
  pathsSub: "Choose how you want to take part. Build a commercial operation, lead markets, or contribute to the organization’s equity construction.",
  levelsNote: "The characters represent Partners paths. They do not change the levels of the education program.",
  affiliateTitle: "Turn your ability to communicate into a commercial operation.",
  affiliateText: "Affiliates run their own marketing, build their audience, acquire customers, and handle sales outreach. Varejo Investidor provides the infrastructure, so affiliates do not have to build products and technology from scratch.",
  affiliateAction: "Start my affiliate application",
  affiliateRoles: [
    { title: "You build the audience", text: "Decide how to attract and engage your audience, create content, and follow up with people who show interest in approved offers." },
    { title: "Varejo Investidor supports the operation", text: "Access eligible products, commercial infrastructure, and approved sales tracking, with materials and guidance when available." },
    { title: "Agree on how to expand", text: "Subject to your agreement and brand rules, you may adapt the free-channel model for your audience and help expand the brand in approved languages or markets." },
  ],
  affiliateExample: { title: "Example: from content to sales", text: "Publish financial content, invite your audience to a free channel, and share an approved offer through your link when relevant. Starting a channel or attracting subscribers does not generate commission by itself; only eligible sales attributed to your operation count under your agreement." },
  leaderTitle: "Do not develop only an audience. Develop a market.",
  leaderText: "A leader coordinates teams and a commercial operation in an approved country, language, region, or market. The share is 20% of eligible sales from the operation led.",
  leaderNote: "Leadership is not equity. Compensation depends on real commercial activity, not on merely recruiting people.",
  splitTitle: "Shared growth. Defined responsibilities.",
  splitSub: "The commercial structure aligns the person who wins clients, the person who develops operations, and the organization that builds the infrastructure.",
  houseRole: "Products, technology, infrastructure, market intelligence, education, support, and institutional growth.",
  simTitle: "See the potential of your commercial operation.",
  simDisclaimer: "Simulations are illustrative only. They are not a promise, forecast, or guarantee of earnings. Results depend on commercial activity, contract terms, and revenue that is actually eligible.",
  equityTitle: "Do not only take part in growth. Take part in building the enterprise.",
  equityText: "Varejo Investidor is structuring an independent company, through another corporate registration, that is intended to hold 20% of the equity. Selected participants would enter that company under their own legal instruments. Entry depends on approval, eligibility, and legal formalization. Contacting us is an expression of interest, not a purchase and not a public offering.",
  equityNo: "No. The 20% is the equity stake planned for the independent company in Varejo Investidor. It is not a commercial commission and it is not an automatic share of revenue. There is no guarantee of dividends, appreciation, or liquidity.",
  compareLine: "Three ways to contribute. Different responsibilities. One long-term vision.",
  rewardsTitle: "We recognize the people who build with us.",
  rewardsText: "Varejo Partners Rewards is a recognition structure tied to performance, consistency, and contribution. Planned categories include technology, artificial intelligence, content production, and institutional recognition.",
  rewardsNote: "No benefit is guaranteed before a target, availability, eligibility, and the current regulation.",
  officesTitle: "The next Varejo Investidor office can start from your operation.",
  officesText: "Leaders who can manage and develop commercial activity may propose a physical operation. A planned office is not an existing unit.",
  officesNote: "Opening depends on institutional approval, economic viability, and legal and regulatory standing.",
  globalTitle: "Our technology is global. Our distribution is regional. Our ambition is shared.",
  globalText: "The languages below are the site languages. A language on the site does not mean an active commercial operation in that country.",
  noPresence: "No country is marked as an active commercial operation until an administrator enables that market.",
  stepsTitle: "How to get started with Partners",
  steps: [
    { title: "Choose your path", text: "Start as an affiliate if you want to build an audience and acquire customers." },
    { title: "Introduce yourself", text: "Use the official WhatsApp button for your chosen role to share your experience, channels, audience, and proposal." },
    { title: "Go through review", text: "Varejo Investidor reviews your profile, market, and proposed partnership." },
    { title: "Formalize the agreement", text: "If approved, agree on products, brand rules, attribution, and commercial terms." },
    { title: "Launch your operation", text: "Plan your content, activate your channels, and track sales attributed through the agreed method." },
  ],
  finalTitle: "The future will not be built by one person.",
  finalText: "It will be built by people who can connect knowledge, technology, markets, and opportunity. You do not have to build everything alone.",
  finalLine: "Build with us.",
  careers: "Professional roles and hiring live on Careers. Partners is commercial and enterprise development.",
  faqTitle: "Questions",
  faq: pt.faq.map((item, index) => ({ q: enFaq[index]?.q ?? item.q, a: enFaq[index]?.a ?? item.a })),
};

const es: PortalCopy = {
  ...en,
  heroTitle: "Una marca global. Una red de personas. Una estructura de crecimiento compartido.",
  heroSub: "Estamos construyendo un ecosistema internacional que conecta educación financiera, inteligencia de mercado, tecnología, distribución comercial y desarrollo de negocios.",
  heroBody: "Las grandes organizaciones las construyen personas capaces de desarrollar mercados, liderar equipos y convertir conocimiento en oportunidad.",
  ctaEco: "Conozca el ecosistema",
  ctaJoin: "Conviértase en socio comercial",
  since: "Desde 2018",
  langs: "21 idiomas",
  markets: "Mercados globales",
  ambitionTitle: "No estamos construyendo solo una audiencia. Estamos construyendo una organización global.",
  ambitionText: "Nuestra ambición para 2040 es contribuir a que US$ 1 billón de patrimonio de clientes esté conectado al ecosistema, mediante seguimiento, orientación o gestión debidamente autorizados. Es una ambición institucional de largo plazo. No es patrimonio administrado hoy ni una garantía de resultados.",
  pathsTitle: "Responsabilidades distintas. Una visión compartida.",
  affiliateTitle: "Convierta su capacidad de comunicación en una operación comercial.",
  affiliateText: "El afiliado gestiona su propio marketing, construye su audiencia y se encarga de captar y contactar a los clientes, mientras Varejo Investidor aporta la infraestructura.",
  leaderTitle: "No desarrolle solo una audiencia. Desarrolle un mercado.",
  leaderText: "El líder coordina equipos y una operación comercial aprobada. La participación es del 20% sobre las ventas elegibles de la operación liderada.",
  leaderNote: "El liderazgo no es participación societaria. La remuneración depende de la actividad comercial efectiva, no del simple reclutamiento.",
  equityNo: "No. El 20% es la participación societaria prevista para la sociedad independiente en el capital de Varejo Investidor. No es comisión ni reparto automático de facturación.",
  simDisclaimer: "Las simulaciones son solo ilustrativas. No son promesa, previsión ni garantía de ganancias.",
  stepsTitle: "Cómo empezar en Partners",
  steps: [
    { title: "Elija su modalidad", text: "Empiece como afiliado si quiere desarrollar una audiencia y captar clientes." },
    { title: "Presente su perfil", text: "Use el botón de WhatsApp oficial de la modalidad elegida para compartir su experiencia, sus canales, su público y su propuesta." },
    { title: "Pase por la evaluación", text: "Varejo Investidor evalúa su perfil, su mercado y su propuesta de colaboración." },
    { title: "Formalice el acuerdo", text: "Si se aprueba la propuesta, acuerde los productos, las normas de marca, la atribución y las condiciones comerciales." },
    { title: "Ponga en marcha su operación", text: "Organice su calendario, active sus canales y haga seguimiento de las ventas atribuidas por el medio acordado." },
  ],
  finalLine: "Construya con nosotros.",
  faqTitle: "Preguntas frecuentes",
};

const heads: Partial<Record<SupportedLocale, Partial<PortalCopy>>> = {
  fr: { heroTitle: "Une marque mondiale. Un réseau de personnes. Une structure de croissance partagée.", equityNo: "Non. Les 20 % sont la participation prévue de la société indépendante au capital. Ce n’est ni une commission ni un partage automatique du chiffre d’affaires.", finalLine: "Construisez avec nous." },
  de: { heroTitle: "Eine globale Marke. Ein Netz von Menschen. Eine Struktur gemeinsamen Wachstums.", equityNo: "Nein. Die 20 % sind die geplante gesellschaftsrechtliche Beteiligung der unabhängigen Gesellschaft. Sie sind keine Provision und keine automatische Umsatzbeteiligung.", finalLine: "Bauen Sie mit uns." },
  it: { heroTitle: "Un marchio globale. Una rete di persone. Una struttura di crescita condivisa.", equityNo: "No. Il 20% è la partecipazione societaria prevista della società indipendente. Non è una commissione né una ripartizione automatica del fatturato.", finalLine: "Costruisci con noi." },
  hi: { heroTitle: "एक वैश्विक ब्रांड. लोगों का नेटवर्क. साझा वृद्धि की संरचना.", equityNo: "नहीं. 20% स्वतंत्र कंपनी की नियोजित स्वामित्व भागीदारी है. यह कमीशन या राजस्व का स्वतः हिस्सा नहीं है.", finalLine: "हमारे साथ निर्माण करें." },
  ar: { heroTitle: "علامة عالمية. شبكة من الناس. بنية نمو مشترك.", equityNo: "لا. نسبة 20% هي الحصة المقررة للشركة المستقلة في رأس المال. ليست عمولة وليست توزيعاً تلقائياً للإيراد.", finalLine: "ابنِ معنا." },
  fa: { heroTitle: "یک برند جهانی. شبکه‌ای از افراد. ساختاری برای رشد مشترک.", equityNo: "خیر. ۲۰٪ سهم برنامه‌ریزی‌شده شرکت مستقل در سرمایه است. کمیسیون یا سهم خودکار از درآمد نیست.", finalLine: "با ما بسازید." },
  he: { heroTitle: "מותג גלובלי. רשת של אנשים. מבנה של צמיחה משותפת.", equityNo: "לא. 20% הם חלק ההון המתוכנן של החברה העצמאית. זו אינה עמלה ואינה חלוקה אוטומטית של הכנסות.", finalLine: "בנו איתנו." },
  tr: { heroTitle: "Küresel bir marka. Bir insan ağı. Paylaşılan büyüme yapısı.", equityNo: "Hayır. %20, bağımsız şirketin planlanan sermaye payıdır. Komisyon veya otomatik ciro payı değildir.", finalLine: "Bizimle inşa edin." },
  ru: { heroTitle: "Глобальный бренд. Сеть людей. Структура общего роста.", equityNo: "Нет. 20% — это планируемая доля независимой компании в капитале. Это не комиссия и не автоматическая доля выручки.", finalLine: "Стройте с нами." },
  id: { heroTitle: "Merek global. Jaringan orang. Struktur pertumbuhan bersama.", equityNo: "Tidak. 20% adalah bagian modal yang direncanakan bagi perusahaan independen. Bukan komisi dan bukan pembagian pendapatan otomatis.", finalLine: "Bangun bersama kami." },
  vi: { heroTitle: "Một thương hiệu toàn cầu. Một mạng lưới con người. Một cấu trúc tăng trưởng chung.", equityNo: "Không. 20% là phần vốn dự kiến của công ty độc lập. Không phải hoa hồng và không phải chia doanh thu tự động.", finalLine: "Xây dựng cùng chúng tôi." },
  th: { heroTitle: "แบรนด์ระดับโลก. เครือข่ายผู้คน. โครงสร้างการเติบโตร่วมกัน.", equityNo: "ไม่ใช่. 20% คือสัดส่วนทุนที่วางแผนไว้ของบริษัทอิสระ ไม่ใช่ค่าคอมมิชชันและไม่ใช่การแบ่งรายได้อัตโนมัติ.", finalLine: "สร้างไปกับเรา." },
  tl: { heroTitle: "Isang pandaigdigang tatak. Isang network ng tao. Isang istruktura ng magkasamang paglago.", equityNo: "Hindi. Ang 20% ay ang nakaplanong equity ng independiyenteng kumpanya. Hindi ito komisyon at hindi awtomatikong hati ng kita.", finalLine: "Makipagtayo sa amin." },
  zh: { heroTitle: "一个全球品牌. 一张人的网络. 一种共享增长的结构.", equityNo: "不是. 20% 是独立公司计划持有的股权. 不是佣金, 也不是收入的自动分配.", finalLine: "与我们一起建设." },
  ja: { heroTitle: "グローバルなブランド. 人のネットワーク. 成長を共有する構造.", equityNo: "いいえ. 20%は独立会社が保有する予定の持分です. 手数料でも、売上の自動配分でもありません.", finalLine: "ともに築く." },
  ko: { heroTitle: "글로벌 브랜드. 사람의 네트워크. 성장을 나누는 구조.", equityNo: "아닙니다. 20%는 독립 회사가 보유할 예정인 지분입니다. 수수료도 아니고 매출의 자동 배분도 아닙니다.", finalLine: "함께 만듭니다." },
  pl: { heroTitle: "Globalna marka. Sieć ludzi. Struktura wspólnego wzrostu.", equityNo: "Nie. 20% to planowany udział niezależnej spółki w kapitale. To nie jest prowizja ani automatyczny udział w przychodzie.", finalLine: "Buduj z nami." },
  ur: { heroTitle: "ایک عالمی برانڈ. لوگوں کا جال. مشترکہ ترقی کا ڈھانچہ.", equityNo: "نہیں. 20% آزاد کمپنی کا منصوبہ بند سرمایاتی حصہ ہے. یہ کمیشن یا آمدن کی خودکار تقسیم نہیں.", finalLine: "ہمارے ساتھ تعمیر کریں." },
  bn: { heroTitle: "একটি বৈশ্বিক ব্র্যান্ড. মানুষের নেটওয়ার্ক. ভাগ করা বৃদ্ধির কাঠামো.", equityNo: "না. ২০% স্বাধীন কোম্পানির পরিকল্পিত মালিকানা অংশ. এটি কমিশন বা আয়ের স্বয়ংক্রিয় ভাগ নয়.", finalLine: "আমাদের সঙ্গে গড়ুন." },
};

export function portalCopy(locale: string): PortalCopy {
  if (locale === "pt") return pt;
  if (locale === "es") return es;
  if (locale === "en") return en;
  return { ...en, ...heads[locale as SupportedLocale] };
}
