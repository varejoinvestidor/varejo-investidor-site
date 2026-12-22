import { withEstablishedLocaleCopy, type EstablishedLocale } from "../../i18n/locales";
import type { SupportedLocale } from "../../i18n/locales";
import type { SelectFaqCategoryId } from "./catalog";

export type SelectFaqChrome = {
  kicker: string;
  title: string;
  subtitle: string;
  description: string;
  indicators: [string, string, string, string];
  search: string;
  all: string;
  empty: string;
  count: string;
  priority: string;
  categories: Record<SelectFaqCategoryId, string>;
  disclaimer: string;
  ctaTitle: string;
  ctaText: string;
  ctaLine: string;
  ctaPrimary: string;
  ctaSecondary: string;
  share: string;
};

const categories = (
  about: string, custody: string, operations: string, fees: string, markets: string, risk: string, liquidity: string, integration: string,
): Record<SelectFaqCategoryId, string> => ({
  "select-about": about,
  "select-custody": custody,
  "select-operations": operations,
  "select-fees": fees,
  "select-markets": markets,
  "select-risk": risk,
  "select-liquidity": liquidity,
  "select-integration": integration,
});

const pt: SelectFaqChrome = {
  kicker: "Varejo Investidor Select",
  title: "Perguntas frequentes",
  subtitle: "Compreenda a estrutura antes de alocar seu patrimônio.",
  description: "Decisões patrimoniais exigem conhecimento, transparência e compreensão dos riscos. Conheça os fundamentos da estrutura Select, seu funcionamento operacional, suas condições comerciais e sua abordagem aos mercados financeiros globais.",
  indicators: ["{n} perguntas respondidas.", "{c} categorias de conhecimento.", "Transparência operacional.", "Perspectiva internacional."],
  search: "Pesquisar perguntas",
  all: "Todas as perguntas",
  empty: "Nenhuma pergunta corresponde a esta pesquisa. Tente outro termo ou outra categoria.",
  count: "{n} perguntas",
  priority: "Perguntas prioritárias",
  categories: categories("Sobre o Select", "Patrimônio, custódia e segurança", "Funcionamento operacional", "Remuneração, taxas e custos", "Estratégia patrimonial e mercados globais", "Gestão de risco e desempenho", "Liquidez, depósitos e acompanhamento", "Integração, regulamentação e relacionamento"),
  disclaimer: "As informações apresentadas possuem caráter institucional e informativo. A participação na estrutura Select depende de avaliação individual, elegibilidade, formalização contratual e disponibilidade regulatória e operacional. Investimentos envolvem riscos, incluindo a possibilidade de perdas significativas ou totais. Resultados anteriores não garantem resultados futuros. Nenhuma informação apresentada constitui promessa de rentabilidade ou garantia de preservação patrimonial.",
  ctaTitle: "Seu patrimônio exige uma estrutura compatível com seus objetivos.",
  ctaText: "Cada investidor possui uma realidade patrimonial, um horizonte de investimento e uma relação diferente com o risco. Converse com nossa equipe para compreender as possibilidades, as condições operacionais e a compatibilidade da estrutura Select com seus objetivos.",
  ctaLine: "Conhecimento antes da decisão. Estratégia antes da exposição. Transparência em cada etapa.",
  ctaPrimary: "Agendar uma conversa institucional",
  ctaSecondary: "Conhecer a estrutura Select",
  share: "Copiar link desta pergunta",
};

const en: SelectFaqChrome = {
  ...pt,
  title: "Frequently asked questions",
  subtitle: "Understand the structure before allocating your wealth.",
  description: "Wealth decisions require knowledge, transparency and an understanding of risk. Learn the foundations of Select, how it operates, its commercial conditions and its approach to global financial markets.",
  indicators: ["{n} questions answered.", "{c} knowledge categories.", "Operational transparency.", "International perspective."],
  search: "Search questions",
  all: "All questions",
  empty: "No question matches this search. Try another term or another category.",
  count: "{n} questions",
  priority: "Priority questions",
  categories: categories("About Select", "Wealth, custody and security", "How it operates", "Compensation, fees and costs", "Strategy and global markets", "Risk and performance", "Liquidity, deposits and follow-up", "Onboarding, regulation and relationship"),
  disclaimer: "The information presented is institutional and informative. Participation in Select depends on an individual assessment, eligibility, a contract and regulatory and operational availability. Investments involve risks, including significant or total losses. Past results do not guarantee future results. Nothing presented is a promise of return or a guarantee that wealth will be preserved.",
  ctaTitle: "Your wealth needs a structure compatible with your objectives.",
  ctaText: "Each investor has a different wealth situation, time horizon and relationship with risk. Talk with our team to understand the possibilities, the operational conditions and whether Select fits your objectives.",
  ctaLine: "Knowledge before the decision. Strategy before exposure. Transparency at every step.",
  ctaPrimary: "Schedule an institutional conversation",
  ctaSecondary: "See the Select structure",
  share: "Copy the link to this question",
};

function head(partial: Partial<SelectFaqChrome> & Pick<SelectFaqChrome, "title" | "categories" | "ctaPrimary" | "ctaSecondary">): SelectFaqChrome {
  return { ...en, ...partial };
}

export const SELECT_FAQ_CHROME: Record<SupportedLocale, SelectFaqChrome> = withEstablishedLocaleCopy({
  pt,
  en,
  es: head({
    title: "Preguntas frecuentes",
    subtitle: "Comprenda la estructura antes de asignar su patrimonio.",
    description: "Las decisiones patrimoniales exigen conocimiento, transparencia y comprensión de los riesgos. Conozca los fundamentos de Select, su funcionamiento operativo, sus condiciones comerciales y su enfoque de los mercados financieros globales.",
    indicators: ["{n} preguntas respondidas.", "{c} categorías de conocimiento.", "Transparencia operativa.", "Perspectiva internacional."],
    search: "Buscar preguntas",
    all: "Todas las preguntas",
    empty: "Ninguna pregunta corresponde a esta búsqueda. Pruebe otro término u otra categoría.",
    count: "{n} preguntas",
    priority: "Preguntas prioritarias",
    categories: categories("Sobre Select", "Patrimonio, custodia y seguridad", "Funcionamiento operativo", "Remuneración, tasas y costos", "Estrategia y mercados globales", "Gestión de riesgo y desempeño", "Liquidez, depósitos y seguimiento", "Integración, regulación y relación"),
    disclaimer: "La información presentada tiene carácter institucional e informativo. La participación en Select depende de una evaluación individual, de la elegibilidad, de la formalización contractual y de la disponibilidad regulatoria y operativa. Las inversiones implican riesgos, incluidas pérdidas significativas o totales. Los resultados anteriores no garantizan resultados futuros. Ninguna información constituye promesa de rentabilidad ni garantía de preservación patrimonial.",
    ctaTitle: "Su patrimonio exige una estructura compatible con sus objetivos.",
    ctaText: "Cada inversor tiene una realidad patrimonial, un horizonte y una relación distinta con el riesgo. Converse con nuestro equipo para comprender las posibilidades, las condiciones operativas y la compatibilidad de Select con sus objetivos.",
    ctaLine: "Conocimiento antes de la decisión. Estrategia antes de la exposición. Transparencia en cada etapa.",
    ctaPrimary: "Agendar una conversación institucional",
    ctaSecondary: "Conocer la estructura Select",
    share: "Copiar el enlace de esta pregunta",
  }),
  fr: head({ title: "Questions fréquentes", categories: categories("À propos de Select", "Patrimoine, conservation et sécurité", "Fonctionnement opérationnel", "Rémunération, frais et coûts", "Stratégie et marchés mondiaux", "Risque et performance", "Liquidité, dépôts et suivi", "Intégration, régulation et relation"), ctaPrimary: "Planifier une conversation institutionnelle", ctaSecondary: "Connaître la structure Select", search: "Rechercher une question", all: "Toutes les questions", empty: "Aucune question ne correspond à cette recherche.", count: "{n} questions", priority: "Questions prioritaires", share: "Copier le lien" }),
  de: head({ title: "Häufige Fragen", categories: categories("Über Select", "Vermögen, Verwahrung und Sicherheit", "Operative Funktionsweise", "Vergütung, Gebühren und Kosten", "Strategie und globale Märkte", "Risiko und Ergebnis", "Liquidität, Einzahlungen und Begleitung", "Aufnahme, Regulierung und Beziehung"), ctaPrimary: "Ein institutionelles Gespräch planen", ctaSecondary: "Die Select-Struktur kennen", search: "Fragen suchen", all: "Alle Fragen", empty: "Keine Frage entspricht dieser Suche.", count: "{n} Fragen", priority: "Prioritäre Fragen", share: "Link kopieren" }),
  it: head({ title: "Domande frequenti", categories: categories("Sul Select", "Patrimonio, custodia e sicurezza", "Funzionamento operativo", "Remunerazione, commissioni e costi", "Strategia e mercati globali", "Rischio e rendimento", "Liquidità, versamenti e accompagnamento", "Integrazione, regole e relazione"), ctaPrimary: "Fissare un colloquio istituzionale", ctaSecondary: "Conoscere la struttura Select", search: "Cerca domande", all: "Tutte le domande", empty: "Nessuna domanda corrisponde a questa ricerca.", count: "{n} domande", priority: "Domande prioritarie", share: "Copia il link" }),
  ar: head({ subtitle: "تعرّف إلى الهيكل قبل تخصيص أموالك.", description: "تتطلب قرارات الثروة معرفة وشفافية وفهماً للمخاطر. هنا تجد آلية Select وشروطه التجارية وطريقة تعامله مع الأسواق المالية العالمية.", indicators: ["إجابات عن {n} سؤالاً.","{c} فئات للأسئلة.","شفافية التشغيل.","منظور دولي."], disclaimer: "المعلومات المعروضة مؤسسية ولغرض الاطلاع. المشاركة في Select مشروطة بالتقييم الفردي والأهلية وإبرام العقد والتوافر التنظيمي والتشغيلي. تنطوي الاستثمارات على مخاطر، بما فيها خسائر كبيرة أو كاملة. النتائج السابقة لا تضمن النتائج المستقبلية. ليست المعلومات وعداً بعائد ولا ضماناً للحفاظ على الثروة.", ctaTitle: "ثروتك تحتاج إلى هيكل يلائم أهدافك.", ctaText: "تختلف ظروف المستثمرين وآفاقهم الزمنية ومدى تحمّلهم للمخاطر. تحدث مع فريقنا لفهم الخيارات والشروط التشغيلية ومدى ملاءمة Select لأهدافك.", ctaLine: "افهم قبل أن تقرر، وحدد الاستراتيجية قبل أن تتحمل المخاطر. الشفافية في كل مرحلة.", title: "الأسئلة الشائعة", categories: categories("عن Select", "الثروة والحفظ والأمان", "آلية العمل", "المقابل والرسوم والتكاليف", "الاستراتيجية والأسواق العالمية", "المخاطر والأداء", "السيولة والإيداع والمتابعة", "الانضمام والتنظيم والعلاقة"), ctaPrimary: "حجز محادثة مؤسسية", ctaSecondary: "معرفة هيكل Select", search: "ابحث في الأسئلة", all: "كل الأسئلة", empty: "لا يوجد سؤال يطابق هذا البحث.", count: "{n} أسئلة", priority: "أسئلة ذات أولوية", share: "نسخ الرابط" }),
  fa: head({ title: "پرسش‌های متداول", categories: categories("درباره Select", "ثروت، نگهداری و امنیت", "نحوه کار", "پاداش، کارمزد و هزینه", "راهبرد و بازارهای جهانی", "ریسک و عملکرد", "نقدشوندگی، واریز و پیگیری", "پیوستن، مقررات و رابطه"), ctaPrimary: "هماهنگی گفتگوی نهادی", ctaSecondary: "آشنایی با ساختار Select", search: "جستجوی پرسش‌ها", all: "همه پرسش‌ها", empty: "پرسشی با این جستجو مطابق نیست.", count: "{n} پرسش", priority: "پرسش‌های اولویت‌دار", share: "کپی پیوند" }),
  he: head({ subtitle: "הכירו את המבנה לפני הקצאת ההון.", description: "החלטות הנוגעות להון מחייבות ידע, שקיפות והבנה של הסיכונים. כאן אפשר להכיר את המבנה של Select, את אופן פעולתו, את התנאים המסחריים ואת הגישה שלו לשווקים הפיננסיים בעולם.", indicators: ["מענה על {n} שאלות.","{c} קטגוריות של שאלות.","שקיפות תפעולית.","נקודת מבט בינלאומית."], disclaimer: "המידע מוצג למטרות מוסדיות ומידע בלבד. ההשתתפות ב־Select כפופה להערכה אישית, לזכאות, לעריכת חוזה ולזמינות מבחינה רגולטורית ותפעולית. השקעות כרוכות בסיכון, לרבות הפסד משמעותי או מלא. תוצאות עבר אינן מבטיחות תוצאות עתידיות. אין במידע הבטחה לתשואה או ערובה לשימור ההון.", ctaTitle: "ההון שלכם דורש מבנה שמתאים ליעדים שלכם.", ctaText: "לכל משקיע מצב הון, אופק השקעה ויחס לסיכון משלו. שוחחו עם הצוות שלנו כדי להבין את האפשרויות, את התנאים התפעוליים ואת מידת ההתאמה של Select ליעדים שלכם.", ctaLine: "מבינים לפני שמחליטים, מתכננים לפני שנחשפים לסיכון, ושומרים על שקיפות בכל שלב.", title: "שאלות נפוצות", categories: categories("על Select", "הון, משמורת וביטחון", "אופן הפעולה", "תמורה, עמלות ועלויות", "אסטרטגיה ושווקים גלובליים", "סיכון וביצועים", "נזילות, הפקדות ומעקב", "הצטרפות, רגולציה וקשר"), ctaPrimary: "קביעת שיחה מוסדית", ctaSecondary: "הכרת מבנה Select", search: "חיפוש שאלות", all: "כל השאלות", empty: "אין שאלה שמתאימה לחיפוש.", count: "{n} שאלות", priority: "שאלות בעדיפות", share: "העתקת הקישור" }),
  hi: head({ title: "अक्सर पूछे जाने वाले प्रश्न", categories: categories("Select के बारे में", "संपत्ति, अभिरक्षा और सुरक्षा", "संचालन", "पारिश्रमिक, शुल्क और लागत", "रणनीति और वैश्विक बाजार", "जोखिम और प्रदर्शन", "तरलता, जमा और निगरानी", "जुड़ाव, नियम और संबंध"), ctaPrimary: "संस्थागत बातचीत तय करें", ctaSecondary: "Select की संरचना देखें", search: "प्रश्न खोजें", all: "सभी प्रश्न", empty: "इस खोज से कोई प्रश्न नहीं मिला.", count: "{n} प्रश्न", priority: "प्राथमिक प्रश्न", share: "लिंक कॉपी करें" }),
  ur: head({ title: "اکثر پوچھے گئے سوالات", categories: categories("Select کے بارے میں", "اثاثہ، تحویل اور تحفظ", "آپریشن", "معاوضہ، فیس اور لاگت", "حکمت عملی اور عالمی منڈیاں", "خطرہ اور کارکردگی", "لکویڈیٹی، جمع اور نگرانی", "شمولیت، ضابطہ اور تعلق"), ctaPrimary: "ادارہ جاتی گفتگو طے کریں", ctaSecondary: "Select کا ڈھانچہ دیکھیں", search: "سوال تلاش کریں", all: "تمام سوالات", empty: "اس تلاش سے کوئی سوال نہیں ملا.", count: "{n} سوالات", priority: "اہم سوالات", share: "لنک کاپی کریں" }),
  bn: head({ title: "সচরাচর প্রশ্ন", categories: categories("Select সম্পর্কে", "সম্পদ, হেফাজত ও নিরাপত্তা", "কার্যপ্রণালি", "পারিশ্রমিক, ফি ও খরচ", "কৌশল ও বৈশ্বিক বাজার", "ঝুঁকি ও ফলাফল", "তারল্য, জমা ও নজরদারি", "যোগদান, নিয়ম ও সম্পর্ক"), ctaPrimary: "প্রাতিষ্ঠানিক আলোচনা ঠিক করুন", ctaSecondary: "Select কাঠামো দেখুন", search: "প্রশ্ন খুঁজুন", all: "সব প্রশ্ন", empty: "এই খোঁজে কোনো প্রশ্ন মেলেনি.", count: "{n}টি প্রশ্ন", priority: "অগ্রাধিকার প্রশ্ন", share: "লিঙ্ক কপি করুন" }),
  tr: head({ title: "Sık sorulan sorular", categories: categories("Select hakkında", "Servet, saklama ve güvenlik", "İşleyiş", "Ücret, komisyon ve maliyet", "Strateji ve küresel piyasalar", "Risk ve performans", "Likidite, yatırma ve izleme", "Katılım, düzenleme ve ilişki"), ctaPrimary: "Kurumsal bir görüşme planlayın", ctaSecondary: "Select yapısını görün", search: "Soru ara", all: "Tüm sorular", empty: "Bu aramaya uyan soru yok.", count: "{n} soru", priority: "Öncelikli sorular", share: "Bağlantıyı kopyala" }),
  ru: head({ title: "Частые вопросы", categories: categories("О Select", "Капитал, хранение и безопасность", "Как это работает", "Вознаграждение, комиссии и издержки", "Стратегия и глобальные рынки", "Риск и результат", "Ликвидность, пополнения и сопровождение", "Подключение, регулирование и отношения"), ctaPrimary: "Назначить институциональный разговор", ctaSecondary: "Узнать структуру Select", search: "Искать вопросы", all: "Все вопросы", empty: "Ни один вопрос не соответствует поиску.", count: "{n} вопросов", priority: "Приоритетные вопросы", share: "Скопировать ссылку" }),
  pl: head({ title: "Częste pytania", categories: categories("O Select", "Majątek, powiernictwo i bezpieczeństwo", "Działanie operacyjne", "Wynagrodzenie, opłaty i koszty", "Strategia i rynki globalne", "Ryzyko i wyniki", "Płynność, wpłaty i opieka", "Dołączenie, regulacje i relacja"), ctaPrimary: "Umów rozmowę instytucjonalną", ctaSecondary: "Poznaj strukturę Select", search: "Szukaj pytań", all: "Wszystkie pytania", empty: "Żadne pytanie nie pasuje do wyszukiwania.", count: "{n} pytań", priority: "Pytania priorytetowe", share: "Kopiuj link" }),
  id: head({ title: "Pertanyaan yang sering diajukan", categories: categories("Tentang Select", "Kekayaan, kustodi, dan keamanan", "Cara kerja", "Imbalan, biaya, dan ongkos", "Strategi dan pasar global", "Risiko dan kinerja", "Likuiditas, setoran, dan pendampingan", "Integrasi, regulasi, dan hubungan"), ctaPrimary: "Jadwalkan percakapan institusional", ctaSecondary: "Kenali struktur Select", search: "Cari pertanyaan", all: "Semua pertanyaan", empty: "Tidak ada pertanyaan yang cocok.", count: "{n} pertanyaan", priority: "Pertanyaan prioritas", share: "Salin tautan" }),
  vi: head({ title: "Câu hỏi thường gặp", categories: categories("Về Select", "Tài sản, lưu ký và an toàn", "Cách vận hành", "Thù lao, phí và chi phí", "Chiến lược và thị trường toàn cầu", "Rủi ro và kết quả", "Thanh khoản, nộp tiền và theo dõi", "Gia nhập, quy định và quan hệ"), ctaPrimary: "Đặt một cuộc trao đổi thể chế", ctaSecondary: "Tìm hiểu cấu trúc Select", search: "Tìm câu hỏi", all: "Tất cả câu hỏi", empty: "Không có câu hỏi phù hợp.", count: "{n} câu hỏi", priority: "Câu hỏi ưu tiên", share: "Sao chép liên kết" }),
  th: head({ title: "คำถามที่พบบ่อย", categories: categories("เกี่ยวกับ Select", "ความมั่งคั่ง การดูแล และความปลอดภัย", "การทำงาน", "ค่าตอบแทน ค่าธรรมเนียม และต้นทุน", "กลยุทธ์และตลาดโลก", "ความเสี่ยงและผลลัพธ์", "สภาพคล่อง เงินฝาก และการติดตาม", "การเข้าร่วม กฎเกณฑ์ และความสัมพันธ์"), ctaPrimary: "นัดการสนทนาเชิงสถาบัน", ctaSecondary: "ดูโครงสร้าง Select", search: "ค้นหาคำถาม", all: "ทุกคำถาม", empty: "ไม่มีคำถามที่ตรงกับการค้นหา", count: "{n} คำถาม", priority: "คำถามสำคัญ", share: "คัดลอกลิงก์" }),
  tl: head({ title: "Mga madalas na tanong", categories: categories("Tungkol sa Select", "Yaman, kustodiya, at seguridad", "Paraan ng pagpapatakbo", "Bayad, singil, at gastos", "Estratehiya at pandaigdigang merkado", "Panganib at resulta", "Likido, deposito, at pagsubaybay", "Pagsali, regulasyon, at relasyon"), ctaPrimary: "Mag-iskedyul ng institusyonal na usapan", ctaSecondary: "Kilalanin ang istruktura ng Select", search: "Maghanap ng tanong", all: "Lahat ng tanong", empty: "Walang tanong na tumugma.", count: "{n} tanong", priority: "Mga priyoridad na tanong", share: "Kopyahin ang link" }),
  zh: head({ title: "常见问题", categories: categories("关于 Select", "财富、托管与安全", "运作方式", "报酬、费用与成本", "策略与全球市场", "风险与表现", "流动性、入金与跟踪", "加入、监管与关系"), ctaPrimary: "预约机构沟通", ctaSecondary: "了解 Select 结构", search: "搜索问题", all: "全部问题", empty: "没有与此搜索匹配的问题。", count: "{n} 个问题", priority: "优先问题", share: "复制链接" }),
  ja: head({ title: "よくある質問", categories: categories("Select について", "資産、保管、安全", "運用の仕組み", "報酬、手数料、費用", "戦略とグローバル市場", "リスクと成果", "流動性、入金、フォロー", "参加、規制、関係"), ctaPrimary: "機関としての対話を予約", ctaSecondary: "Select の構造を見る", search: "質問を検索", all: "すべての質問", empty: "この検索に一致する質問はありません。", count: "{n} 件", priority: "優先する質問", share: "リンクをコピー" }),
  ko: head({ title: "자주 묻는 질문", categories: categories("Select 소개", "자산, 보관, 안전", "운영 방식", "보수, 수수료, 비용", "전략과 글로벌 시장", "위험과 성과", "유동성, 입금, 추적", "가입, 규제, 관계"), ctaPrimary: "기관 상담 예약", ctaSecondary: "Select 구조 보기", search: "질문 검색", all: "모든 질문", empty: "이 검색과 맞는 질문이 없습니다.", count: "{n}개 질문", priority: "우선 질문", share: "링크 복사" }),
} satisfies Record<EstablishedLocale, SelectFaqChrome>);

export function selectFaqChrome(locale: string): SelectFaqChrome {
  if (locale in SELECT_FAQ_CHROME) return SELECT_FAQ_CHROME[locale as SupportedLocale];
  return en;
}
