import { SUPPORTED_LOCALES, type SupportedLocale } from "../../i18n/locales";

export type PortalCopy = {
  subtitle: string;
  videosTitle: string;
  videosText: string;
  play: string;
  watchOriginal: string;
  duration: string;
  published: string;
  platform: string;
  bannerEyebrow: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerCta: string;
  bannerExtra: string;
};

const pt: PortalCopy = {
  subtitle:
    "Inteligência financeira para compreender um mundo em transformação. Explore análises, artigos, vídeos e conteúdos especializados sobre economia global, geopolítica, investimentos e mercados financeiros.",
  videosTitle: "Conteúdos em destaque",
  videosText: "Conhecimento, inteligência de mercado e diferentes perspectivas sobre a economia global.",
  play: "Reproduzir",
  watchOriginal: "Assistir no original",
  duration: "Duração",
  published: "Publicação",
  platform: "Origem",
  bannerEyebrow: "Varejo Investidor | Nível Lobo",
  bannerTitle: "O próximo nível é estratégico.",
  bannerSubtitle: "Compreender o mercado é diferente de apenas acompanhar o preço. Acesse conteúdos especializados, inteligência financeira, análises e perspectivas sobre os mercados globais.",
  bannerCta: "Entrar no canal Nível Lobo",
  bannerExtra: "Desenvolva sua leitura de mercado. Amplie sua visão estratégica.",
};

const en: PortalCopy = {
  ...pt,
  subtitle:
    "Financial intelligence for understanding a world in transformation. Explore analysis, articles, videos, and specialist coverage of the global economy, geopolitics, investing, and financial markets.",
  videosTitle: "Featured content",
  videosText: "Knowledge, market intelligence, and different perspectives on the global economy.",
  play: "Play",
  watchOriginal: "Watch on the original platform",
  duration: "Duration",
  published: "Published",
  platform: "Source",
  bannerEyebrow: "Varejo Investidor | Wolf Level",
  bannerTitle: "The next level is strategic.",
  bannerSubtitle: "Understanding the market is different from only following the price. Access specialist content, financial intelligence, analysis, and perspectives on global markets.",
  bannerCta: "Join the Wolf Level channel",
  bannerExtra: "Develop your market reading. Widen your strategic view.",
};

function fill(patch: Partial<PortalCopy>): PortalCopy {
  return { ...en, ...patch };
}

const copy: Record<SupportedLocale, PortalCopy> = {
  pt,
  en,
  uk: {
    subtitle: "Фінансова освіта, аналітика й матеріали про світові ринки.",
    videosTitle: "Вибрані матеріали", videosText: "Аналітика ринків і світової економіки.",
    play: "Відтворити", watchOriginal: "Переглянути на платформі", duration: "Тривалість",
    published: "Опубліковано", platform: "Джерело",
    bannerEyebrow: "Varejo Investidor | Рівень Lobo", bannerTitle: "Наступний рівень: стратегія",
    bannerSubtitle: "Навчіться глибше розуміти світові ринки.",
    bannerCta: "Переглянути доступні канали", bannerExtra: "Розвивайте навички аналізу ринку.",
  },
  ms: {
    subtitle: "Pendidikan kewangan, analisis dan bahan tentang pasaran global.",
    videosTitle: "Kandungan pilihan", videosText: "Analisis pasaran dan ekonomi global.",
    play: "Mainkan", watchOriginal: "Tonton di platform asal", duration: "Tempoh",
    published: "Diterbitkan", platform: "Sumber",
    bannerEyebrow: "Varejo Investidor | Tahap Lobo", bannerTitle: "Tahap seterusnya: strategi",
    bannerSubtitle: "Fahami pasaran global dengan lebih mendalam.",
    bannerCta: "Lihat saluran yang tersedia", bannerExtra: "Bina kemahiran menganalisis pasaran.",
  },
  es: fill({
    subtitle: "Inteligencia financiera para comprender un mundo en transformación. Explora análisis, artículos, videos y contenidos especializados sobre economía global, geopolítica, inversiones y mercados financieros.",
    videosTitle: "Contenidos destacados",
    videosText: "Conocimiento, inteligencia de mercado y distintas perspectivas sobre la economía global.",
    play: "Reproducir",
    watchOriginal: "Ver en la plataforma original",
    bannerEyebrow: "Varejo Investidor | Nivel Lobo",
    bannerTitle: "El siguiente nivel es estratégico.",
    bannerSubtitle: "Comprender el mercado es distinto de solo seguir el precio. Accede a contenidos especializados, inteligencia financiera, análisis y perspectivas sobre los mercados globales.",
    bannerCta: "Entrar al canal Nivel Lobo",
    bannerExtra: "Desarrolla tu lectura de mercado. Amplía tu visión estratégica.",
  }),
  fr: fill({
    subtitle: "Intelligence financière pour comprendre un monde en transformation. Explorez analyses, articles, vidéos et contenus spécialisés sur l'économie mondiale, la géopolitique, l'investissement et les marchés.",
    videosTitle: "Contenus à la une",
    videosText: "Connaissance, intelligence de marché et regards différents sur l'économie mondiale.",
    play: "Lire",
    watchOriginal: "Voir sur la plateforme d'origine",
    bannerEyebrow: "Varejo Investidor | Niveau Loup",
    bannerTitle: "Le niveau suivant est stratégique.",
    bannerSubtitle: "Comprendre le marché est différent de simplement suivre le prix. Accédez à des contenus spécialisés, à l'intelligence financière et aux perspectives des marchés mondiaux.",
    bannerCta: "Rejoindre le canal Niveau Loup",
    bannerExtra: "Développez votre lecture du marché. Élargissez votre vision stratégique.",
  }),
  de: fill({
    subtitle: "Finanzintelligenz, um eine Welt im Wandel zu verstehen. Entdecken Sie Analysen, Artikel, Videos und Fachinhalte zu Weltwirtschaft, Geopolitik, Investments und Finanzmärkten.",
    videosTitle: "Hervorgehobene Inhalte",
    videosText: "Wissen, Marktintelligenz und unterschiedliche Perspektiven auf die Weltwirtschaft.",
    play: "Abspielen",
    watchOriginal: "Auf der Originalplattform ansehen",
    bannerEyebrow: "Varejo Investidor | Wolf-Stufe",
    bannerTitle: "Die nächste Stufe ist strategisch.",
    bannerSubtitle: "Den Markt zu verstehen ist etwas anderes, als nur den Preis zu verfolgen. Zugang zu Fachinhalten, Finanzintelligenz, Analysen und Perspektiven zu den globalen Märkten.",
    bannerCta: "Wolf-Kanal betreten",
    bannerExtra: "Entwickeln Sie Ihre Marktlesart. Erweitern Sie Ihre strategische Sicht.",
  }),
  it: fill({
    subtitle: "Intelligenza finanziaria per comprendere un mondo in trasformazione. Esplora analisi, articoli, video e contenuti specialistici su economia globale, geopolitica, investimenti e mercati.",
    videosTitle: "Contenuti in evidenza",
    videosText: "Conoscenza, intelligence di mercato e prospettive diverse sull'economia globale.",
    play: "Riproduci",
    watchOriginal: "Guarda sulla piattaforma originale",
    bannerEyebrow: "Varejo Investidor | Livello Lupo",
    bannerTitle: "Il livello successivo è strategico.",
    bannerSubtitle: "Capire il mercato è diverso dal seguire solo il prezzo. Accedi a contenuti specialistici, intelligenza finanziaria, analisi e prospettive sui mercati globali.",
    bannerCta: "Entra nel canale Livello Lupo",
    bannerExtra: "Sviluppa la tua lettura di mercato. Amplia la visione strategica.",
  }),
  hi: fill({
    subtitle: "बदलती दुनिया को समझने के लिए वित्तीय बुद्धि। वैश्विक अर्थव्यवस्था, भूराजनीति, निवेश और वित्तीय बाज़ारों पर विश्लेषण, लेख और वीडियो देखें।",
    videosTitle: "चयनित सामग्री",
    videosText: "ज्ञान, बाज़ार बुद्धि और वैश्विक अर्थव्यवस्था पर अलग दृष्टिकोण।",
    play: "चलाएँ",
    watchOriginal: "मूल मंच पर देखें",
    bannerEyebrow: "Varejo Investidor | वुल्फ स्तर",
    bannerTitle: "अगला स्तर रणनीतिक है।",
    bannerSubtitle: "बाज़ार को समझना केवल कीमत देखने से अलग है। विशेषज्ञ सामग्री, वित्तीय बुद्धि और वैश्विक बाज़ारों के विश्लेषण तक पहुँचें।",
    bannerCta: "वुल्फ स्तर चैनल में प्रवेश करें",
    bannerExtra: "अपनी बाज़ार पढ़ने की क्षमता विकसित करें। रणनीतिक दृष्टि बढ़ाएँ।",
  }),
  ar: fill({
    subtitle: "ذكاء مالي لفهم عالم يتحول. استكشف التحليلات والمقالات والفيديوهات والمحتوى المتخصص حول الاقتصاد العالمي والجغرافيا السياسية والاستثمار والأسواق.",
    videosTitle: "محتوى مختار",
    videosText: "معرفة وذكاء سوقي ووجهات نظر مختلفة حول الاقتصاد العالمي.",
    play: "تشغيل",
    watchOriginal: "المشاهدة على المنصة الأصلية",
    bannerEyebrow: "فاريجو إنفستيدور | مستوى الذئب",
    bannerTitle: "المستوى التالي استراتيجي.",
    bannerSubtitle: "فهم السوق يختلف عن متابعة السعر فقط. ادخل إلى محتوى متخصص وذكاء مالي وتحليلات حول الأسواق العالمية.",
    bannerCta: "الدخول إلى قناة مستوى الذئب",
    bannerExtra: "طوّر قراءتك للسوق. وسّع رؤيتك الاستراتيجية.",
  }),
  fa: fill({
    subtitle: "هوش مالی برای فهم جهانی در تحول. تحلیل‌ها، مقاله‌ها، ویدیوها و محتوای تخصصی اقتصاد جهانی، ژئوپلیتیک، سرمایه‌گذاری و بازارها را ببینید.",
    videosTitle: "محتوای برگزیده",
    videosText: "دانش، هوش بازار و نگاه‌های متفاوت به اقتصاد جهانی.",
    play: "پخش",
    watchOriginal: "تماشا در پلتفرم اصلی",
    bannerEyebrow: "واریژو اینوستیدور | سطح گرگ",
    bannerTitle: "سطح بعدی راهبردی است.",
    bannerSubtitle: "فهم بازار با دنبال کردن قیمت فرق دارد. به محتوای تخصصی، هوش مالی و تحلیل بازارهای جهانی دسترسی پیدا کنید.",
    bannerCta: "ورود به کانال سطح گرگ",
    bannerExtra: "خوانش بازار خود را پرورش دهید. نگاه راهبردی را گسترش دهید.",
  }),
  he: fill({
    subtitle: "אינטליגנציה פיננסית להבנת עולם בשינוי. ניתוחים, מאמרים, סרטונים ותוכן מקצועי על כלכלה עולמית, גיאופוליטיקה, השקעות ושווקים.",
    videosTitle: "תוכן נבחר",
    videosText: "ידע, אינטליגנציית שוק ומבטים שונים על הכלכלה העולמית.",
    play: "נגן",
    watchOriginal: "צפייה בפלטפורמה המקורית",
    bannerEyebrow: "Varejo Investidor | רמת הזאב",
    bannerTitle: "הרמה הבאה היא אסטרטגית.",
    bannerSubtitle: "להבין את השוק שונה מלעקוב רק אחרי המחיר. גישה לתוכן מקצועי, אינטליגנציה פיננסית וניתוח שווקים גלובליים.",
    bannerCta: "כניסה לערוץ רמת הזאב",
    bannerExtra: "פתחו את קריאת השוק. הרחיבו את הראייה האסטרטגית.",
  }),
  tr: fill({
    subtitle: "Dönüşen bir dünyayı anlamak için finansal zeka. Küresel ekonomi, jeopolitika, yatırım ve piyasalar üzerine analiz, yazı ve videolar.",
    videosTitle: "Öne çıkan içerikler",
    videosText: "Bilgi, piyasa zekası ve küresel ekonomiye farklı bakışlar.",
    play: "Oynat",
    watchOriginal: "Özgün platformda izle",
    bannerTitle: "Sonraki seviye stratejiktir.",
    bannerCta: "Kurt seviyesi kanalına gir",
    bannerExtra: "Piyasa okumanızı geliştirin. Stratejik görüşünüzü genişletin.",
    bannerEyebrow: "Varejo Investidor | Kurt Seviyesi",
    bannerSubtitle: "Piyasayı anlamak, yalnızca fiyatı izlemekten farklıdır. Uzman içeriklere, finansal zekâya, analizlere ve küresel piyasa bakışlarına erişin.",
  }),
  ru: fill({
    subtitle: "Финансовый интеллект, чтобы понимать меняющийся мир. Анализ, статьи и видео о мировой экономике, геополитике, инвестициях и рынках.",
    videosTitle: "Избранные материалы",
    videosText: "Знание, рыночная аналитика и разные взгляды на мировую экономику.",
    play: "Смотреть",
    watchOriginal: "Смотреть на исходной платформе",
    bannerTitle: "Следующий уровень стратегический.",
    bannerCta: "Войти в канал уровня Волка",
    bannerExtra: "Развивайте чтение рынка. Расширяйте стратегический взгляд.",
    bannerEyebrow: "Varejo Investidor | Уровень Волка",
    bannerSubtitle: "Понимать рынок — не то же самое, что только следить за ценой. Получите доступ к специальным материалам, финансовой аналитике и взглядам на глобальные рынки.",
  }),
  id: fill({
    subtitle: "Kecerdasan finansial untuk memahami dunia yang berubah. Jelajahi analisis, artikel, video, dan konten khusus tentang ekonomi global, geopolitik, investasi, dan pasar.",
    videosTitle: "Konten unggulan",
    videosText: "Pengetahuan, intelijen pasar, dan sudut pandang berbeda tentang ekonomi global.",
    play: "Putar",
    watchOriginal: "Tonton di platform asli",
    bannerTitle: "Level berikutnya bersifat strategis.",
    bannerCta: "Masuk kanal Level Serigala",
    bannerExtra: "Kembangkan pembacaan pasar. Perluas visi strategis.",
    bannerEyebrow: "Varejo Investidor | Level Serigala",
    bannerSubtitle: "Memahami pasar berbeda dari hanya mengikuti harga. Akses konten khusus, intelijen keuangan, analisis, dan perspektif pasar global.",
  }),
  vi: fill({
    subtitle: "Trí tuệ tài chính để hiểu một thế giới đang chuyển đổi. Khám phá phân tích, bài viết, video và nội dung chuyên sâu về kinh tế toàn cầu, địa chính trị, đầu tư và thị trường.",
    videosTitle: "Nội dung nổi bật",
    videosText: "Kiến thức, thông tin thị trường và những góc nhìn khác nhau về kinh tế toàn cầu.",
    play: "Phát",
    watchOriginal: "Xem trên nền tảng gốc",
    bannerTitle: "Cấp tiếp theo mang tính chiến lược.",
    bannerCta: "Vào kênh Cấp Sói",
    bannerExtra: "Phát triển cách đọc thị trường. Mở rộng tầm nhìn chiến lược.",
    bannerEyebrow: "Varejo Investidor | Cấp Sói",
    bannerSubtitle: "Hiểu thị trường khác với chỉ theo dõi giá. Tiếp cận nội dung chuyên sâu, trí tuệ tài chính, phân tích và góc nhìn về thị trường toàn cầu.",
  }),
  th: fill({
    subtitle: "ปัญญาทางการเงินเพื่อเข้าใจโลกที่กำลังเปลี่ยน สำรวจบทวิเคราะห์ บทความ วิดีโอ และเนื้อหาเฉพาะด้านเศรษฐกิจโลก ภูมิรัฐศาสตร์ การลงทุน และตลาด",
    videosTitle: "เนื้อหาเด่น",
    videosText: "ความรู้ ข่าวกรองตลาด และมุมมองที่ต่างกันต่อเศรษฐกิจโลก",
    play: "เล่น",
    watchOriginal: "ดูบนแพลตฟอร์มต้นทาง",
    bannerTitle: "ระดับถัดไปคือกลยุทธ์",
    bannerCta: "เข้าช่องระดับหมาป่า",
    bannerExtra: "พัฒนาการอ่านตลาด ขยายวิสัยทัศน์เชิงกลยุทธ์",
    bannerEyebrow: "Varejo Investidor | ระดับหมาป่า",
    bannerSubtitle: "การเข้าใจตลาดต่างจากการติดตามราคาเพียงอย่างเดียว เข้าถึงเนื้อหาเฉพาะทาง ความรู้ทางการเงิน บทวิเคราะห์ และมุมมองต่อตลาดโลก",
  }),
  tl: fill({
    subtitle: "Katalinuhang pinansyal para maunawaan ang mundong nagbabago. Tuklasin ang pagsusuri, artikulo, video, at espesyal na nilalaman tungkol sa pandaigdigang ekonomiya, geopolitika, pamumuhunan, at merkado.",
    videosTitle: "Tampok na nilalaman",
    videosText: "Kaalaman, market intelligence, at iba't ibang pananaw sa pandaigdigang ekonomiya.",
    play: "I-play",
    watchOriginal: "Panoorin sa orihinal na platform",
    bannerTitle: "Ang susunod na antas ay estratehiko.",
    bannerCta: "Pumasok sa kanal ng Antas Lobo",
    bannerExtra: "Paunlarin ang pagbasa mo sa merkado. Palawakin ang estratehikong pananaw.",
    bannerEyebrow: "Varejo Investidor | Antas Lobo",
    bannerSubtitle: "Ang pag-unawa sa merkado ay iba sa pagsunod lamang sa presyo. Abutin ang espesyal na nilalaman, katalinuhang pinansyal, pagsusuri, at pananaw sa pandaigdigang merkado.",
  }),
  zh: fill({
    subtitle: "理解变化中的世界所需的金融智慧。探索关于全球经济、地缘政治、投资与金融市场的分析、文章和视频。",
    videosTitle: "精选内容",
    videosText: "知识、市场情报，以及对全球经济的不同视角。",
    play: "播放",
    watchOriginal: "在原平台观看",
    bannerTitle: "下一层级是战略。",
    bannerCta: "进入狼级频道",
    bannerExtra: "发展你的市场阅读。扩展战略视野。",
    bannerEyebrow: "Varejo Investidor | 狼级",
    bannerSubtitle: "理解市场不同于只跟随价格。获取专业内容、金融智慧、分析以及对全球市场的视角。",
  }),
  ja: fill({
    subtitle: "変化する世界を理解するための金融インテリジェンス。世界経済、地政学、投資、金融市場に関する分析、記事、動画を探る。",
    videosTitle: "注目コンテンツ",
    videosText: "知識、市場インテリジェンス、世界経済への異なる視点。",
    play: "再生",
    watchOriginal: "元のプラットフォームで見る",
    bannerTitle: "次の段階は戦略的です。",
    bannerCta: "ウルフレベルのチャンネルへ",
    bannerExtra: "市場の読みを育てる。戦略的な視野を広げる。",
    bannerEyebrow: "Varejo Investidor | ウルフレベル",
    bannerSubtitle: "市場を理解することは、価格だけを追うこととは異なります。専門コンテンツ、金融インテリジェンス、分析、世界市場への視点にアクセスできます。",
  }),
  ko: fill({
    subtitle: "변화하는 세계를 이해하기 위한 금융 인텔리전스. 글로벌 경제, 지정학, 투자, 금융시장에 대한 분석, 글, 영상을 살펴보세요.",
    videosTitle: "주요 콘텐츠",
    videosText: "지식, 시장 인텔리전스, 그리고 세계 경제에 대한 다른 시각.",
    play: "재생",
    watchOriginal: "원본 플랫폼에서 보기",
    bannerTitle: "다음 단계는 전략입니다.",
    bannerCta: "울프 레벨 채널 입장",
    bannerExtra: "시장 읽기를 키우세요. 전략적 시야를 넓히세요.",
    bannerEyebrow: "Varejo Investidor | 울프 레벨",
    bannerSubtitle: "시장을 이해하는 일은 가격만 따라가는 일과 다릅니다. 전문 콘텐츠, 금융 인텔리전스, 분석, 글로벌 시장에 대한 시각에 접근하세요.",
  }),
  pl: fill({
    subtitle: "Inteligencja finansowa, by rozumieć zmieniający się świat. Analizy, artykuły i wideo o gospodarce globalnej, geopolityce, inwestycjach i rynkach.",
    videosTitle: "Wyróżnione treści",
    videosText: "Wiedza, inteligencja rynkowa i różne spojrzenia na gospodarkę światową.",
    play: "Odtwórz",
    watchOriginal: "Obejrzyj na platformie źródłowej",
    bannerTitle: "Następny poziom jest strategiczny.",
    bannerCta: "Wejdź do kanału poziomu Wilka",
    bannerExtra: "Rozwijaj czytanie rynku. Poszerz wizję strategiczną.",
    bannerEyebrow: "Varejo Investidor | Poziom Wilka",
    bannerSubtitle: "Rozumienie rynku to coś innego niż samo śledzenie ceny. Uzyskaj dostęp do treści specjalistycznych, inteligencji finansowej, analiz i perspektyw rynków globalnych.",
  }),
  ur: fill({
    subtitle: "بدلتی دنیا کو سمجھنے کے لیے مالی ذہانت۔ عالمی معیشت، جغرافیہ سیاست، سرمایہ کاری اور منڈیوں پر تجزیے، مضامین اور ویڈیوز دیکھیں۔",
    videosTitle: "نمایاں مواد",
    videosText: "علم، مارکیٹ انٹیلیجنس اور عالمی معیشت پر مختلف نقطہ نظر۔",
    play: "چلائیں",
    watchOriginal: "اصل پلیٹ فارم پر دیکھیں",
    bannerTitle: "اگلا درجہ حکمت عملی کا ہے۔",
    bannerCta: "ولف سطح کے چینل میں داخل ہوں",
    bannerExtra: "بازار پڑھنے کی صلاحیت بڑھائیں۔ حکمت عملی کا زاویہ وسیع کریں۔",
    bannerEyebrow: "Varejo Investidor | ولف سطح",
    bannerSubtitle: "بازار کو سمجھنا صرف قیمت دیکھنے سے مختلف ہے۔ خصوصی مواد، مالی ذہانت، تجزیے اور عالمی منڈیوں کے نقطہ نظر تک رسائی حاصل کریں۔",
  }),
  bn: fill({
    subtitle: "বদলে যাওয়া পৃথিবী বুঝতে আর্থিক বুদ্ধিমত্তা। বৈশ্বিক অর্থনীতি, ভূরাজনীতি, বিনিয়োগ ও বাজার নিয়ে বিশ্লেষণ, নিবন্ধ ও ভিডিও দেখুন।",
    videosTitle: "নির্বাচিত বিষয়",
    videosText: "জ্ঞান, বাজার বুদ্ধিমত্তা এবং বৈশ্বিক অর্থনীতির ভিন্ন দৃষ্টি।",
    play: "চালান",
    watchOriginal: "মূল প্ল্যাটফর্মে দেখুন",
    bannerTitle: "পরের স্তর কৌশলগত।",
    bannerCta: "উলফ স্তরের চ্যানেলে ঢুকুন",
    bannerExtra: "বাজার পড়ার ক্ষমতা গড়ুন। কৌশলগত দৃষ্টি বাড়ান।",
    bannerEyebrow: "Varejo Investidor | উলফ স্তর",
    bannerSubtitle: "বাজার বোঝা শুধু দাম অনুসরণ করা থেকে আলাদা। বিশেষায়িত বিষয়, আর্থিক বুদ্ধিমত্তা, বিশ্লেষণ ও বৈশ্বিক বাজারের দৃষ্টিভঙ্গিতে প্রবেশ করুন।",
  }),
};

export function portalCopy(locale: string): PortalCopy {
  if (locale in copy) return copy[locale as SupportedLocale];
  return en;
}

export function assertPortalLocales() {
  for (const locale of SUPPORTED_LOCALES) {
    if (!copy[locale]?.subtitle || !copy[locale]?.bannerCta) throw new Error(locale);
  }
}

export const DEFAULT_PORTAL_BLOCKS = [
  "header",
  "videos",
  "banner",
  "categories",
  "search",
  "list",
] as const;

export type PortalBlock = (typeof DEFAULT_PORTAL_BLOCKS)[number];
