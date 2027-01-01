import type { SupportedLocale } from "./locales";

type HomeFounderCopy = readonly [
  title: string,
  biography: string,
  mission: string,
  biographyLink: string,
];

/** A short institutional introduction on the home page, rather than the trading-specific Research biography. */
export const homeFounderCopy = {
  pt: [
    "Quem está por trás do Varejo Investidor",
    "Vinicius Pereira fundou o Varejo Investidor em agosto de 2018, compartilhando sinais de mercado com amigos. Sua experiência na gestão de capital para escritórios de investimento e fundos europeus e brasileiros, em bancos, corretoras e mesas proprietárias, moldou sua forma de atuar: compreender o cenário, avaliar o risco e tomar decisões com responsabilidade.",
    "Hoje, o Varejo Investidor reúne educação financeira, formação, análises e sinais de mercado, ferramentas e soluções para organização patrimonial. A jornada Formiga, Lobo e Harpia acompanha o investidor em cada etapa, com o propósito de tornar os mercados globais mais compreensíveis.",
    "Conheça nossa trajetória",
  ],
  en: [
    "Who is behind Varejo Investidor",
    "Vinicius Pereira founded Varejo Investidor in August 2018, sharing market signals with friends. His experience managing capital for investment firms and European and Brazilian funds, and working in banking, brokerage and proprietary trading, shaped his approach: understand the context, assess risk and make responsible decisions.",
    "Today, Varejo Investidor brings together financial education, training, market analysis and signals, tools and wealth planning solutions. The Ant, Wolf and Harpy journey supports investors at each stage, making global markets easier to understand.",
    "Discover our journey",
  ],
  es: [
    "Quién está detrás de Varejo Investidor",
    "Vinicius Pereira fundó Varejo Investidor en agosto de 2018 compartiendo señales de mercado con amigos. Su experiencia gestionando capital para firmas de inversión y fondos europeos y brasileños, y trabajando en bancos, corredoras y empresas de negociación por cuenta propia, definió su enfoque: comprender el contexto, evaluar el riesgo y tomar decisiones responsables.",
    "Hoy, Varejo Investidor reúne educación financiera, formación, análisis y señales de mercado, herramientas y soluciones de planificación patrimonial. El recorrido Hormiga, Lobo y Harpía acompaña al inversor en cada etapa para facilitar la comprensión de los mercados globales.",
    "Conoce nuestra trayectoria",
  ],
  fr: [
    "Qui se trouve derrière Varejo Investidor",
    "Vinicius Pereira a fondé Varejo Investidor en août 2018 en partageant des signaux de marché avec des amis. Son expérience dans la gestion de capitaux pour des sociétés d’investissement et des fonds européens et brésiliens, ainsi que dans la banque, le courtage et le trading pour compte propre, a façonné son approche : comprendre le contexte, évaluer le risque et prendre des décisions responsables.",
    "Aujourd’hui, Varejo Investidor réunit éducation financière, formation, analyses et signaux de marché, outils et solutions de planification patrimoniale. Le parcours Fourmi, Loup et Harpie accompagne l’investisseur à chaque étape pour rendre les marchés mondiaux plus compréhensibles.",
    "Découvrez notre parcours",
  ],
  de: [
    "Wer hinter Varejo Investidor steht",
    "Vinicius Pereira gründete Varejo Investidor im August 2018 und teilte zunächst Marktsignale mit Freunden. Seine Erfahrung in der Kapitalverwaltung für Investmentgesellschaften sowie europäische und brasilianische Fonds und seine Tätigkeit im Bankwesen, bei Brokern und im Eigenhandel prägten seinen Ansatz: den Marktkontext verstehen, Risiken bewerten und verantwortungsvoll entscheiden.",
    "Heute vereint Varejo Investidor Finanzbildung, Weiterbildung, Marktanalysen und Signale, Werkzeuge und Lösungen zur Vermögensplanung. Der Weg Ameise, Wolf und Harpyie begleitet Anleger in jeder Phase und macht globale Märkte verständlicher.",
    "Unsere Geschichte kennenlernen",
  ],
  it: [
    "Chi c’è dietro Varejo Investidor",
    "Vinicius Pereira ha fondato Varejo Investidor nell’agosto 2018, condividendo segnali di mercato con gli amici. La sua esperienza nella gestione di capitali per società d’investimento e fondi europei e brasiliani, e nel settore bancario, dell’intermediazione e del trading per conto proprio, ha plasmato il suo approccio: comprendere il contesto, valutare il rischio e decidere con responsabilità.",
    "Oggi Varejo Investidor riunisce educazione finanziaria, formazione, analisi e segnali di mercato, strumenti e soluzioni per la pianificazione patrimoniale. Il percorso Formica, Lupo e Arpia accompagna gli investitori in ogni fase, rendendo i mercati globali più comprensibili.",
    "Scopri il nostro percorso",
  ],
  ar: [
    "من يقف وراء Varejo Investidor",
    "أسّس فينيسيوس بيريرا Varejo Investidor في أغسطس 2018، حين بدأ بمشاركة إشارات السوق مع أصدقائه. وقد شكّلت خبرته في إدارة رأس المال لشركات استثمار وصناديق أوروبية وبرازيلية، وعمله في البنوك والوساطة والتداول لحساب المؤسسات، نهجه القائم على فهم سياق السوق وتقييم المخاطر واتخاذ قرارات مسؤولة.",
    "تجمع Varejo Investidor اليوم بين التثقيف المالي والتدريب وتحليلات السوق وإشاراته والأدوات وحلول التخطيط المالي للثروة. ترافق مسارات النملة والذئب والعقاب الهاربي المستثمر في كل مرحلة بهدف تسهيل فهم الأسواق العالمية.",
    "تعرّف على مسيرتنا",
  ],
  fa: [
    "چه کسی پشت Varejo Investidor است؟",
    "وینیسیوس پریرا در اوت ۲۰۱۸ با به‌اشتراک‌گذاری سیگنال‌های بازار با دوستانش، Varejo Investidor را بنیان‌گذاری کرد. تجربه او در مدیریت سرمایه برای شرکت‌های سرمایه‌گذاری و صندوق‌های اروپایی و برزیلی، و فعالیت در بانک‌ها، کارگزاری‌ها و شرکت‌های معامله‌گری اختصاصی، رویکردش را شکل داد: درک شرایط بازار، ارزیابی ریسک و تصمیم‌گیری مسئولانه.",
    "امروز Varejo Investidor آموزش و مهارت‌های مالی، تحلیل و سیگنال‌های بازار، ابزارها و راهکارهای برنامه‌ریزی دارایی را کنار هم قرار می‌دهد. مسیر مورچه، گرگ و عقاب هارپی سرمایه‌گذار را در هر مرحله همراهی می‌کند تا درک بازارهای جهانی آسان‌تر شود.",
    "با مسیر ما آشنا شوید",
  ],
  hi: [
    "Varejo Investidor के पीछे कौन है",
    "विनीसियुस परेरा ने अगस्त 2018 में दोस्तों के साथ बाज़ार के संकेत साझा करते हुए Varejo Investidor की स्थापना की। निवेश संस्थाओं और यूरोपीय व ब्राज़ीली फंडों के लिए पूंजी प्रबंधन तथा बैंकिंग, ब्रोकरेज और प्रॉप्राइटरी ट्रेडिंग में काम करने के अनुभव ने उनके दृष्टिकोण को आकार दिया: बाज़ार का संदर्भ समझना, जोखिम का आकलन करना और जिम्मेदारी से निर्णय लेना।",
    "आज Varejo Investidor वित्तीय शिक्षा, प्रशिक्षण, बाज़ार विश्लेषण और संकेत, उपकरण और संपत्ति नियोजन के समाधान एक साथ लाता है। चींटी, भेड़िया और हार्पी की यात्रा हर चरण में निवेशक का साथ देती है ताकि वैश्विक बाज़ारों को समझना आसान हो।",
    "हमारी यात्रा जानें",
  ],
  ur: [
    "Varejo Investidor کے پیچھے کون ہے؟",
    "وینیسیوس پریرا نے اگست 2018 میں دوستوں کے ساتھ مارکیٹ کے سگنلز شیئر کرتے ہوئے Varejo Investidor کی بنیاد رکھی۔ سرمایہ کاری کے اداروں اور یورپی و برازیلی فنڈز کے لیے سرمایہ سنبھالنے، اور بینکنگ، بروکریج اور اداروں کے اپنے سرمائے سے تجارت کرنے کے تجربے نے ان کا طریقۂ کار تشکیل دیا: مارکیٹ کا پس منظر سمجھنا، خطرے کا جائزہ لینا اور ذمہ داری سے فیصلے کرنا۔",
    "آج Varejo Investidor مالی تعلیم، تربیت، مارکیٹ کے تجزیے اور سگنلز، مالیاتی اوزار اور اثاثوں کی منصوبہ بندی کے حل یکجا کرتا ہے۔ چیونٹی، بھیڑیا اور ہارپی عقاب کا سفر ہر مرحلے میں سرمایہ کار کے ساتھ چلتا ہے تاکہ عالمی مارکیٹس کو سمجھنا آسان ہو۔",
    "ہماری کہانی جانیں",
  ],
  bn: [
    "Varejo Investidor-এর পেছনে কে আছেন",
    "ভিনিসিয়ুস পেরেইরা আগস্ট ২০১৮-তে বন্ধুদের সঙ্গে বাজারের সংকেত ভাগ করে নেওয়ার মাধ্যমে Varejo Investidor প্রতিষ্ঠা করেন। বিনিয়োগ প্রতিষ্ঠান ও ইউরোপীয় এবং ব্রাজিলীয় তহবিলের মূলধন পরিচালনা, ব্যাংকিং, ব্রোকারেজ এবং নিজস্ব মূলধনে লেনদেনের অভিজ্ঞতা তাঁর দৃষ্টিভঙ্গি গড়ে তুলেছে: বাজারের পরিস্থিতি বোঝা, ঝুঁকি মূল্যায়ন এবং দায়িত্বশীল সিদ্ধান্ত নেওয়া।",
    "আজ Varejo Investidor আর্থিক শিক্ষা, প্রশিক্ষণ, বাজার বিশ্লেষণ ও সংকেত, সরঞ্জাম এবং সম্পদ পরিকল্পনার সমাধান একত্র করে। পিঁপড়া, নেকড়ে ও হার্পির যাত্রা বিনিয়োগকারীকে প্রতিটি পর্যায়ে সহায়তা করে যাতে বিশ্ববাজার বোঝা সহজ হয়।",
    "আমাদের যাত্রা সম্পর্কে জানুন",
  ],
  tr: [
    "Varejo Investidor'un arkasında kim var?",
    "Vinicius Pereira, Ağustos 2018'de arkadaşlarıyla piyasa sinyalleri paylaşarak Varejo Investidor'u kurdu. Yatırım şirketleri ve Avrupa ile Brezilya fonları için sermaye yönetimindeki deneyimi, bankacılık, aracılık ve şirket sermayesiyle işlem alanındaki çalışmaları yaklaşımını şekillendirdi: piyasa koşullarını anlamak, riski değerlendirmek ve sorumlu kararlar almak.",
    "Bugün Varejo Investidor finansal eğitim, gelişim programları, piyasa analizleri ve sinyalleri, araçlar ve varlık planlama çözümlerini bir araya getiriyor. Karınca, Kurt ve Harpi yolculuğu, küresel piyasaları daha anlaşılır kılmak için yatırımcılara her aşamada eşlik ediyor.",
    "Hikâyemizi keşfedin",
  ],
  ru: [
    "Кто стоит за Varejo Investidor",
    "Винисиус Перейра основал Varejo Investidor в августе 2018 года, делясь рыночными сигналами с друзьями. Опыт управления капиталом для инвестиционных компаний, европейских и бразильских фондов, а также работы в банках, брокерских и проприетарных торговых компаниях сформировал его подход: понимать рыночный контекст, оценивать риск и принимать ответственные решения.",
    "Сегодня Varejo Investidor объединяет финансовое образование, обучение, рыночную аналитику и сигналы, инструменты и решения для планирования капитала. Путь Муравья, Волка и Гарпии сопровождает инвестора на каждом этапе, делая мировые рынки понятнее.",
    "Узнайте нашу историю",
  ],
  id: [
    "Siapa di balik Varejo Investidor",
    "Vinicius Pereira mendirikan Varejo Investidor pada Agustus 2018 dengan berbagi sinyal pasar bersama teman-temannya. Pengalaman mengelola modal untuk perusahaan investasi serta dana Eropa dan Brasil, dan bekerja di bidang perbankan, broker serta perdagangan proprietary, membentuk pendekatannya: memahami konteks pasar, menilai risiko, dan mengambil keputusan secara bertanggung jawab.",
    "Kini Varejo Investidor menyatukan edukasi keuangan, pelatihan, analisis dan sinyal pasar, perangkat serta solusi perencanaan kekayaan. Perjalanan Semut, Serigala, dan Harpia mendampingi investor di setiap tahap agar pasar global lebih mudah dipahami.",
    "Kenali perjalanan kami",
  ],
  vi: [
    "Ai đứng sau Varejo Investidor",
    "Vinicius Pereira sáng lập Varejo Investidor vào tháng 8 năm 2018, bắt đầu bằng việc chia sẻ tín hiệu thị trường với bạn bè. Kinh nghiệm quản lý vốn cho các công ty đầu tư và quỹ châu Âu, Brazil, cũng như làm việc trong lĩnh vực ngân hàng, môi giới và giao dịch tự doanh, đã định hình phương pháp của ông: hiểu bối cảnh thị trường, đánh giá rủi ro và đưa ra quyết định có trách nhiệm.",
    "Ngày nay, Varejo Investidor kết hợp giáo dục tài chính, đào tạo, phân tích và tín hiệu thị trường, công cụ và giải pháp hoạch định tài sản. Hành trình Kiến, Sói và Đại bàng Harpy đồng hành với nhà đầu tư ở từng giai đoạn để thị trường toàn cầu dễ hiểu hơn.",
    "Khám phá hành trình của chúng tôi",
  ],
  th: [
    "ใครอยู่เบื้องหลัง Varejo Investidor",
    "วินิซิอุส เปเรรา ก่อตั้ง Varejo Investidor ในเดือนสิงหาคม 2018 โดยเริ่มจากการแบ่งปันสัญญาณตลาดกับเพื่อน ๆ ประสบการณ์ในการบริหารเงินทุนให้บริษัทลงทุนและกองทุนในยุโรปและบราซิล รวมถึงการทำงานในธนาคาร บริษัทนายหน้า และบริษัทซื้อขายด้วยเงินทุนของตนเอง หล่อหลอมแนวทางของเขา ได้แก่ เข้าใจบริบทตลาด ประเมินความเสี่ยง และตัดสินใจอย่างรับผิดชอบ",
    "ปัจจุบัน Varejo Investidor รวมความรู้ทางการเงิน การฝึกอบรม การวิเคราะห์และสัญญาณตลาด เครื่องมือ และแนวทางวางแผนความมั่งคั่งไว้ด้วยกัน เส้นทางมด หมาป่า และอินทรีฮาร์ปีเคียงข้างนักลงทุนในทุกขั้นตอนเพื่อให้เข้าใจตลาดโลกได้ง่ายขึ้น",
    "รู้จักเส้นทางของเรา",
  ],
  tl: [
    "Sino ang nasa likod ng Varejo Investidor",
    "Itinatag ni Vinicius Pereira ang Varejo Investidor noong Agosto 2018 sa pamamagitan ng pagbabahagi ng mga signal sa merkado sa kanyang mga kaibigan. Ang karanasan niya sa pamamahala ng kapital para sa mga investment firm at pondo sa Europa at Brazil, at sa pagbabangko, brokerage at proprietary trading, ang humubog sa kanyang diskarte: unawain ang konteksto ng merkado, suriin ang panganib at magpasya nang responsable.",
    "Ngayon, pinagsasama ng Varejo Investidor ang edukasyong pampinansyal, pagsasanay, pagsusuri at signal sa merkado, mga tool at solusyon sa pagpaplano ng yaman. Ang landas ng Langgam, Lobo at Harpy ay gumagabay sa mamumuhunan sa bawat yugto upang mas madaling maunawaan ang mga pandaigdigang merkado.",
    "Alamin ang aming paglalakbay",
  ],
  zh: [
    "Varejo Investidor 背后的创始人",
    "维尼修斯·佩雷拉于2018年8月创立 Varejo Investidor，最初与朋友们分享市场交易信号。他曾为投资机构及欧洲和巴西基金管理资本，也曾在银行、经纪公司和自营交易机构工作。这些经历塑造了他的投资理念：理解市场背景、评估风险，并负责任地作出决策。",
    "如今，Varejo Investidor 将金融教育、培训、市场分析与交易信号、工具及财富规划方案融为一体。蚂蚁、狼和角雕的成长路径陪伴投资者走过每一阶段，让全球市场更易理解。",
    "了解我们的历程",
  ],
  ja: [
    "Varejo Investidor を支える創設者",
    "ヴィニシウス・ペレイラは2018年8月、友人たちと市場の取引シグナルを共有することから Varejo Investidor を設立しました。投資会社や欧州・ブラジルのファンドの資金運用、銀行、証券会社、自己資金で取引する企業での経験が、相場の状況を理解し、リスクを評価し、責任ある判断を下すという彼の姿勢につながっています。",
    "現在の Varejo Investidor は、金融教育、研修、市場分析とシグナル、各種ツール、資産計画のためのソリューションを提供しています。アリ、オオカミ、オウギワシの各段階で投資家に寄り添い、世界の市場をより理解しやすくすることを目指します。",
    "私たちの歩みを知る",
  ],
  ko: [
    "Varejo Investidor를 이끄는 사람",
    "비니시우스 페레이라는 2018년 8월 친구들과 시장 신호를 공유하며 Varejo Investidor를 설립했습니다. 투자회사와 유럽 및 브라질 펀드의 자본 운용, 은행, 중개업체 및 자기자본 거래 회사에서의 경험은 시장 상황을 이해하고 위험을 평가하며 책임 있게 판단하는 그의 접근 방식을 만들었습니다.",
    "오늘날 Varejo Investidor는 금융 교육, 훈련, 시장 분석과 신호, 도구 및 자산 계획 솔루션을 제공합니다. 개미, 늑대, 하피독수리의 여정은 투자자의 각 단계와 함께하며 세계 시장을 더 쉽게 이해하도록 돕습니다.",
    "우리의 여정 알아보기",
  ],
  pl: [
    "Kto stoi za Varejo Investidor",
    "Vinicius Pereira założył Varejo Investidor w sierpniu 2018 roku, dzieląc się sygnałami rynkowymi ze znajomymi. Doświadczenie w zarządzaniu kapitałem dla firm inwestycyjnych oraz funduszy europejskich i brazylijskich, a także praca w bankach, firmach brokerskich i przedsiębiorstwach handlujących na własny rachunek, ukształtowały jego podejście: rozumieć kontekst rynku, oceniać ryzyko i podejmować odpowiedzialne decyzje.",
    "Dziś Varejo Investidor łączy edukację finansową, szkolenia, analizy i sygnały rynkowe, narzędzia i rozwiązania do planowania majątku. Ścieżka Mrówki, Wilka i Harpii towarzyszy inwestorowi na każdym etapie, ułatwiając zrozumienie globalnych rynków.",
    "Poznaj naszą historię",
  ],
  he: [
    "מי עומד מאחורי Varejo Investidor",
    "ויניסיוס פריירה ייסד את Varejo Investidor באוגוסט 2018 כשהחל לשתף אותות שוק עם חבריו. ניסיונו בניהול הון עבור חברות השקעה וקרנות אירופיות וברזילאיות ובעבודה בבנקים, בחברות ברוקראז׳ ובחברות סחר בהון עצמי עיצב את גישתו: להבין את הקשר השוק, להעריך את הסיכון ולקבל החלטות באחריות.",
    "כיום Varejo Investidor משלב חינוך פיננסי, הכשרה, ניתוחי שוק ואותות, כלים ופתרונות לתכנון הון. מסלול הנמלה, הזאב וההרפיה מלווה את המשקיע בכל שלב כדי להקל על הבנת השווקים העולמיים.",
    "הכירו את המסע שלנו",
  ],
  uk: [
    "Хто стоїть за Varejo Investidor",
    "Вінісіус Перейра заснував Varejo Investidor у серпні 2018 року, ділячись ринковими сигналами з друзями. Досвід управління капіталом для інвестиційних компаній, європейських і бразильських фондів, а також роботи в банках, брокерських і пропрієтарних торгових компаніях сформував його підхід: розуміти контекст ринку, оцінювати ризик і ухвалювати відповідальні рішення.",
    "Сьогодні Varejo Investidor об’єднує фінансову освіту, навчання, ринкову аналітику й сигнали, інструменти та рішення для планування статків. Шлях Мурахи, Вовка та Гарпії супроводжує інвестора на кожному етапі й допомагає краще розуміти глобальні ринки.",
    "Дізнайтеся нашу історію",
  ],
  ms: [
    "Siapa di sebalik Varejo Investidor",
    "Vinicius Pereira mengasaskan Varejo Investidor pada Ogos 2018 dengan berkongsi isyarat pasaran bersama rakan-rakannya. Pengalaman mengurus modal untuk firma pelaburan dan dana Eropah serta Brazil, serta bekerja dalam bidang perbankan, pembrokeran dan dagangan proprietari, membentuk pendekatannya: memahami konteks pasaran, menilai risiko dan membuat keputusan secara bertanggungjawab.",
    "Kini Varejo Investidor menghimpunkan pendidikan kewangan, latihan, analisis dan isyarat pasaran, alat serta penyelesaian perancangan kekayaan. Perjalanan Semut, Serigala dan Harpia menemani pelabur pada setiap peringkat supaya pasaran global lebih mudah difahami.",
    "Ketahui perjalanan kami",
  ],
} as const satisfies Record<SupportedLocale, HomeFounderCopy>;
