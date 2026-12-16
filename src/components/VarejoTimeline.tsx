import Image from "next/image";
import { INSTITUTIONAL_CHARACTER_ART } from "../data/institutionalCharacterArt";
import { isRtlLocale, localeToHtmlLang, type Locale, type SupportedLocale } from "../i18n/locales";

const timelineCopy = {
  "pt": [
    "Nossa trajetória",
    "Fundação em agosto: os seis meses de sinais gratuitos compartilhados com amigos deram origem ao Elite.",
    "Mudança para São Paulo e início de uma fase de atuação com escritórios e fundos de investimento.",
    "Experiência com uma estrutura ligada a um fundo europeu, ampliando a leitura de mercados internacionais.",
    "Período de estudos e operação independente que ajudou a amadurecer o método de formação.",
    "Parcerias com escritórios e profissionais do mercado financeiro ampliaram a rede do projeto.",
    "Participação na estruturação de uma mesa proprietária, com foco em avaliação de traders e gestão de risco.",
    "Atuação no setor bancário e como Country Manager de uma corretora, com foco em expansão na América Latina.",
    "O perfil do Varejo Investidor chegou a 580 mil seguidores no Instagram, e Vinicius palestrou no palco oficial da Binance.",
    "Nasceu a Formação Varejo Investidor. A presença internacional cresceu e o site passou a oferecer conteúdo em 22 idiomas."
  ],
  "en": [
    "Our timeline",
    "Founded in August. Six months of free signals shared with friends led to the Elite Channel.",
    "The move to São Paulo opened a period of work with investment firms and funds.",
    "Experience with an organization connected to a European fund broadened the international market perspective.",
    "Independent trading and study helped shape the educational approach.",
    "Partnerships with investment offices and financial professionals expanded the network.",
    "Work on a proprietary trading desk introduced practical trader assessment and risk processes.",
    "Banking experience and work as a brokerage Country Manager focused on Latin American expansion.",
    "Varejo Investidor reached 580,000 Instagram followers, and Vinicius spoke on the official Binance stage.",
    "The Varejo Investidor training program launched. The international website expanded to 22 languages."
  ],
  "es": [
    "Nuestra trayectoria",
    "Fundación en agosto. Seis meses de señales gratuitas compartidas con amigos dieron origen al Canal Elite.",
    "El traslado a São Paulo abrió una etapa de trabajo con firmas y fondos de inversión.",
    "La experiencia con una estructura vinculada a un fondo europeo amplió la visión internacional.",
    "El estudio y la operativa independiente ayudaron a desarrollar el método de formación.",
    "Las alianzas con firmas y profesionales financieros ampliaron la red del proyecto.",
    "Participación en la estructura de una mesa de negociación por cuenta propia, con evaluación y gestión del riesgo.",
    "Trabajo bancario y como Country Manager de una corredora, con foco en la expansión en América Latina.",
    "Varejo Investidor alcanzó 580.000 seguidores en Instagram y Vinicius habló en el escenario oficial de Binance.",
    "Nació la Formación Varejo Investidor. El sitio amplió su oferta internacional a 22 idiomas."
  ],
  "fr": [
    "Notre parcours",
    "Fondation en août. Six mois de signaux gratuits partagés avec des amis ont mené à la création de la chaîne Elite.",
    "Le déménagement à São Paulo ouvre une période de collaboration avec des sociétés et fonds d’investissement.",
    "Une expérience auprès d’une structure liée à un fonds européen élargit la lecture des marchés internationaux.",
    "L’étude et le trading indépendant contribuent à la méthode de formation.",
    "Les partenariats avec des cabinets et des professionnels de la finance élargissent le réseau.",
    "Participation à la structuration d’une salle de trading pour compte propre, axée sur l’évaluation et le risque.",
    "Expérience bancaire et poste de Country Manager chez un courtier, axé sur l’expansion en Amérique latine.",
    "Varejo Investidor a atteint 580 000 abonnés sur Instagram et Vinicius est intervenu sur la scène officielle de Binance.",
    "Lancement de la formation Varejo Investidor et extension du site international à 22 langues."
  ],
  "de": [
    "Unsere Geschichte",
    "Gründung im August: Aus sechs Monaten kostenloser Signale für Freunde entstand der Elite-Kanal.",
    "Umzug nach São Paulo und Beginn der Zusammenarbeit mit Investmentfirmen und Fonds.",
    "Erfahrung mit einer Struktur im Umfeld eines europäischen Fonds.",
    "Eigenständiger Handel und Studium prägten die Ausbildungsmethode.",
    "Neue Partnerschaften mit Finanzfachleuten und Investmentbüros.",
    "Mitwirkung beim Aufbau eines Eigenhandels-Desks und seiner Risikoprozesse.",
    "Bankmanagement und Tätigkeit als Country Manager eines Brokers mit Schwerpunkt Lateinamerika.",
    "Varejo Investidor erreichte 580.000 Instagram-Follower; Vinicius sprach auf der offiziellen Binance-Bühne.",
    "Start des Bildungsprogramms Varejo Investidor und Ausbau der internationalen Website auf 22 Sprachen."
  ],
  "it": [
    "Il nostro percorso",
    "Fondazione ad agosto: sei mesi di segnali gratuiti condivisi con amici diedero origine al Canale Elite.",
    "Trasferimento a San Paolo e avvio delle collaborazioni con società e fondi d’investimento.",
    "Esperienza in una struttura legata a un fondo europeo.",
    "Studio e attività di trading indipendente contribuirono al metodo formativo.",
    "Nuove collaborazioni con società e professionisti della finanza.",
    "Partecipazione alla strutturazione di una società di trading proprietario e dei processi di rischio.",
    "Gestione bancaria e ruolo di Country Manager presso un broker, con focus sull’espansione in America Latina.",
    "Varejo Investidor ha raggiunto 580.000 follower su Instagram e Vinicius ha parlato sul palco ufficiale di Binance.",
    "Avvio della formazione Varejo Investidor ed estensione del sito internazionale a 22 lingue."
  ],
  "ar": [
    "مسيرتنا",
    "تأسس المشروع في أغسطس؛ ومن ستة أشهر من مشاركة الإشارات المجانية مع الأصدقاء نشأت قناة Elite.",
    "الانتقال إلى ساو باولو وبدء العمل مع شركات وصناديق الاستثمار.",
    "تجربة في مؤسسة مرتبطة بصندوق أوروبي.",
    "ساهمت الدراسة والتداول المستقل في تطوير منهج التدريب.",
    "توسعت شبكة المشروع عبر الشراكات مع مؤسسات ومتخصصين ماليين.",
    "المشاركة في تأسيس مكتب تداول لحساب المؤسسة وتطوير إجراءات المخاطر.",
    "العمل في الإدارة المصرفية وتولي منصب مدير قطري لدى وسيط للتركيز على التوسع في أمريكا اللاتينية.",
    "بلغ حساب Varejo Investidor على إنستغرام 580 ألف متابع، وتحدث فينيسيوس على منصة Binance الرسمية.",
    "إطلاق برنامج Varejo Investidor التدريبي وتوسيع الموقع الدولي إلى 22 لغة."
  ],
  "fa": [
    "مسیر ما",
    "تأسیس در اوت؛ شش ماه اشتراک رایگان سیگنال با دوستان به شکل‌گیری کانال Elite انجامید.",
    "نقل مکان به سائو پائولو و آغاز همکاری با شرکت‌ها و صندوق‌های سرمایه‌گذاری.",
    "کسب تجربه در ساختاری مرتبط با یک صندوق اروپایی.",
    "مطالعه و معامله‌گری مستقل به شکل‌دهی روش آموزشی کمک کرد.",
    "همکاری با دفترها و متخصصان مالی شبکه پروژه را گسترش داد.",
    "مشارکت در راه‌اندازی میز معاملات با سرمایه شرکت و فرایندهای ریسک آن.",
    "فعالیت در مدیریت بانکی و در مقام مدیر کشوری یک کارگزاری با تمرکز بر توسعه در آمریکای لاتین.",
    "حساب Varejo Investidor در اینستاگرام به ۵۸۰ هزار دنبال‌کننده رسید و وینیسیوس روی صحنه رسمی Binance سخنرانی کرد.",
    "راه‌اندازی برنامه آموزشی Varejo Investidor و گسترش وب‌سایت بین‌المللی به ۲۲ زبان."
  ],
  "hi": [
    "हमारी यात्रा",
    "अगस्त में स्थापना हुई। दोस्तों के साथ छह महीने मुफ़्त संकेत साझा करने से Elite चैनल शुरू हुआ।",
    "साओ पाउलो जाने के बाद निवेश फर्मों और फंडों के साथ काम शुरू हुआ।",
    "एक यूरोपीय फंड से जुड़ी संस्था के साथ अनुभव मिला।",
    "अध्ययन और स्वतंत्र ट्रेडिंग ने प्रशिक्षण पद्धति को आकार दिया।",
    "वित्तीय पेशेवरों और निवेश कार्यालयों के साथ साझेदारियाँ बढ़ीं।",
    "अपने पूँजी से ट्रेडिंग करने वाली डेस्क और उसकी जोखिम प्रक्रियाओं की संरचना में भागीदारी।",
    "बैंक प्रबंधन और एक ब्रोकर के Country Manager के रूप में लैटिन अमेरिका में विस्तार पर काम।",
    "Varejo Investidor के Instagram पर 5.8 लाख फ़ॉलोअर हुए और विनीसियस ने Binance के आधिकारिक मंच पर प्रस्तुति दी।",
    "Varejo Investidor का प्रशिक्षण कार्यक्रम शुरू हुआ और अंतरराष्ट्रीय वेबसाइट 22 भाषाओं में उपलब्ध हुई।"
  ],
  "ur": [
    "ہمارا سفر",
    "اگست میں بنیاد رکھی گئی۔ دوستوں کو چھ ماہ مفت سگنلز دینے سے Elite چینل وجود میں آیا۔",
    "ساؤ پاؤلو منتقل ہونے کے بعد سرمایہ کاری فرموں اور فنڈز کے ساتھ کام شروع ہوا۔",
    "ایک یورپی فنڈ سے وابستہ ادارے میں تجربہ حاصل ہوا۔",
    "مطالعے اور آزادانہ ٹریڈنگ نے تربیتی طریقے کو شکل دی۔",
    "مالی اداروں اور پیشہ ور افراد سے شراکتیں بڑھیں۔",
    "اپنے سرمائے سے ٹریڈنگ کرنے والی ڈیسک اور اس کے رسک طریقوں کی تشکیل میں حصہ لیا۔",
    "بینکاری انتظام اور ایک بروکر کے کنٹری منیجر کے طور پر لاطینی امریکا میں توسیع پر کام۔",
    "Varejo Investidor کے انسٹاگرام پر 5 لاکھ 80 ہزار فالوورز ہوئے اور وینیسیوس نے Binance کے سرکاری اسٹیج پر خطاب کیا۔",
    "Varejo Investidor کا تربیتی پروگرام شروع ہوا اور بین الاقوامی ویب سائٹ 22 زبانوں تک پھیل گئی۔"
  ],
  "bn": [
    "আমাদের যাত্রা",
    "আগস্টে প্রতিষ্ঠা। বন্ধুদের সঙ্গে ছয় মাস বিনা মূল্যে সংকেত ভাগ করে নেওয়া থেকেই Elite চ্যানেলের জন্ম।",
    "সাও পাওলোতে যাওয়ার পর বিনিয়োগ প্রতিষ্ঠান ও তহবিলের সঙ্গে কাজ শুরু হয়।",
    "ইউরোপীয় একটি তহবিলের সঙ্গে যুক্ত প্রতিষ্ঠানে অভিজ্ঞতা।",
    "পড়াশোনা ও স্বাধীন ট্রেডিং শিক্ষাপদ্ধতি গঠনে সহায়তা করে।",
    "বিনিয়োগ প্রতিষ্ঠান ও আর্থিক পেশাজীবীদের সঙ্গে অংশীদারত্ব বাড়ে।",
    "নিজস্ব মূলধনে লেনদেনের ডেস্ক ও ঝুঁকি ব্যবস্থাপনা গঠনে অংশগ্রহণ।",
    "ব্যাংক ব্যবস্থাপনা এবং একটি ব্রোকারের কান্ট্রি ম্যানেজার হিসেবে লাতিন আমেরিকায় সম্প্রসারণে কাজ।",
    "ইনস্টাগ্রামে Varejo Investidor-এর অনুসারী ৫ লাখ ৮০ হাজারে পৌঁছায় এবং ভিনিসিয়ুস Binance-এর অফিসিয়াল মঞ্চে বক্তব্য দেন।",
    "Varejo Investidor প্রশিক্ষণ চালু হয় এবং আন্তর্জাতিক ওয়েবসাইট ২২টি ভাষায় সম্প্রসারিত হয়।"
  ],
  "tr": [
    "Yolculuğumuz",
    "Ağustosta kuruldu. Arkadaşlarla altı ay ücretsiz paylaşılan sinyaller Elite Kanalı’na dönüştü.",
    "São Paulo’ya taşınma ve yatırım şirketleriyle fonlarla çalışmanın başlaması.",
    "Avrupa’daki bir fonla bağlantılı bir yapıda deneyim.",
    "Araştırma ve bağımsız işlemler eğitim yöntemini şekillendirdi.",
    "Finans kuruluşları ve uzmanlarla ortaklıklar ağı genişletti.",
    "Kendi sermayesiyle işlem yapan bir masanın ve risk süreçlerinin kurulmasına katılım.",
    "Banka yönetimi ve bir aracı kurumun ülke müdürü olarak Latin Amerika’da büyümeye odaklanma.",
    "Varejo Investidor Instagram’da 580 bin takipçiye ulaştı; Vinicius Binance’in resmî sahnesinde konuştu.",
    "Varejo Investidor eğitim programı başladı ve uluslararası site 22 dile genişledi."
  ],
  "ru": [
    "Наш путь",
    "Основание в августе. Из шести месяцев бесплатных сигналов для друзей вырос канал Elite.",
    "Переезд в Сан-Паулу и начало работы с инвестиционными компаниями и фондами.",
    "Опыт в структуре, связанной с европейским фондом.",
    "Учёба и самостоятельная торговля помогли сформировать методику обучения.",
    "Партнёрства с финансовыми компаниями и специалистами расширили сеть.",
    "Участие в организации торговой команды, работающей на собственный капитал, и её риск-процессов.",
    "Банковское управление и работа региональным руководителем брокера с фокусом на развитие в Латинской Америке.",
    "В Instagram Varejo Investidor достигла 580 тысяч подписчиков; Винисиус выступил на официальной сцене Binance.",
    "Запуск образовательной программы Varejo Investidor и расширение международного сайта до 22 языков."
  ],
  "id": [
    "Perjalanan kami",
    "Didirikan pada Agustus. Enam bulan berbagi sinyal gratis dengan teman melahirkan Kanal Elite.",
    "Pindah ke São Paulo dan mulai bekerja dengan perusahaan serta dana investasi.",
    "Pengalaman dalam struktur terkait dana Eropa.",
    "Belajar dan berdagang secara mandiri membantu membentuk metode pendidikan.",
    "Kemitraan dengan kantor investasi dan profesional keuangan memperluas jaringan.",
    "Ikut membangun meja perdagangan modal sendiri serta proses risikonya.",
    "Manajemen bank dan peran Country Manager di perusahaan pialang dengan fokus ekspansi di Amerika Latin.",
    "Varejo Investidor mencapai 580.000 pengikut di Instagram dan Vinicius berbicara di panggung resmi Binance.",
    "Program pelatihan Varejo Investidor diluncurkan dan situs internasional diperluas ke 22 bahasa."
  ],
  "vi": [
    "Hành trình của chúng tôi",
    "Thành lập vào tháng 8. Sáu tháng chia sẻ tín hiệu miễn phí với bạn bè dẫn đến sự ra đời của kênh Elite.",
    "Chuyển đến São Paulo và bắt đầu làm việc với các công ty và quỹ đầu tư.",
    "Tích lũy kinh nghiệm trong một tổ chức liên quan đến quỹ châu Âu.",
    "Nghiên cứu và giao dịch độc lập góp phần định hình phương pháp đào tạo.",
    "Hợp tác với các công ty đầu tư và chuyên gia tài chính giúp mở rộng mạng lưới.",
    "Tham gia xây dựng bàn giao dịch tự doanh và quy trình quản trị rủi ro.",
    "Quản lý ngân hàng và giữ vai trò Country Manager tại một công ty môi giới, tập trung vào mở rộng tại Mỹ Latinh.",
    "Varejo Investidor đạt 580.000 người theo dõi trên Instagram và Vinicius phát biểu trên sân khấu chính thức của Binance.",
    "Ra mắt chương trình đào tạo Varejo Investidor và mở rộng trang web quốc tế lên 22 ngôn ngữ."
  ],
  "th": [
    "เส้นทางของเรา",
    "ก่อตั้งในเดือนสิงหาคม หลังจากแชร์สัญญาณฟรีกับกลุ่มเพื่อนเป็นเวลาหกเดือน จึงเกิดช่อง Elite",
    "ย้ายไปเซาเปาลูและเริ่มทำงานกับบริษัทและกองทุนลงทุน",
    "เก็บเกี่ยวประสบการณ์จากองค์กรที่เชื่อมโยงกับกองทุนยุโรป",
    "การศึกษาและซื้อขายอิสระช่วยพัฒนาวิธีการสอน",
    "ความร่วมมือกับบริษัทลงทุนและผู้เชี่ยวชาญการเงินขยายเครือข่าย",
    "ร่วมวางโครงสร้างโต๊ะซื้อขายด้วยทุนของบริษัทและกระบวนการด้านความเสี่ยง",
    "ทำงานด้านบริหารธนาคารและเป็นผู้จัดการประจำประเทศของโบรกเกอร์ โดยมุ่งขยายกิจการในลาตินอเมริกา",
    "Varejo Investidor มีผู้ติดตามบน Instagram ถึง 580,000 คน และวินิซิอุสขึ้นพูดบนเวทีทางการของ Binance",
    "เปิดตัวหลักสูตร Varejo Investidor และขยายเว็บไซต์สากลเป็น 22 ภาษา"
  ],
  "tl": [
    "Ang aming paglalakbay",
    "Itinatag noong Agosto. Ang anim na buwang libreng pagbabahagi ng signal sa mga kaibigan ang pinagmulan ng Elite Channel.",
    "Lumipat sa São Paulo at nagsimulang makipagtulungan sa mga kompanya at pondo ng pamumuhunan.",
    "Karanasan sa isang organisasyong may kaugnayan sa pondong Europeo.",
    "Nakatulong ang pag-aaral at malayang pagte-trade sa pagbuo ng paraan ng pagtuturo.",
    "Lumawak ang network sa pakikipagtulungan sa mga opisina ng pamumuhunan at propesyonal sa pananalapi.",
    "Tumulong bumuo ng desk na nangangalakal gamit ang sariling kapital at mga proseso sa panganib.",
    "Pamamahala sa bangko at trabaho bilang Country Manager ng isang broker, na nakatuon sa pagpapalawak sa Latin America.",
    "Umabot sa 580,000 ang Instagram followers ng Varejo Investidor at nagsalita si Vinicius sa opisyal na entablado ng Binance.",
    "Inilunsad ang pagsasanay ng Varejo Investidor at pinalawak ang internasyonal na website sa 22 wika."
  ],
  "zh": [
    "发展历程",
    "8月创立。向朋友免费分享信号达六个月的经历促成了 Elite 频道的诞生。",
    "迁居圣保罗，开始与投资机构及基金合作。",
    "在与欧洲基金有关的机构中积累经验。",
    "独立交易与研究帮助形成了教育方法。",
    "与投资机构和金融专业人士的合作扩大了网络。",
    "参与搭建自营交易团队及其风险管理流程。",
    "从事银行管理，并担任一家经纪商的国家经理，专注于拉丁美洲市场的拓展。",
    "Varejo Investidor 的 Instagram 账号关注者达到58万，维尼修斯登上 Binance 官方舞台发表演讲。",
    "Varejo Investidor 培训项目正式推出，国际网站扩展至22种语言。"
  ],
  "ja": [
    "これまでの歩み",
    "8月に創設。友人に6か月間無料で相場シグナルを共有した経験から、Eliteチャンネルが誕生しました。",
    "サンパウロへ移り、投資会社やファンドとの仕事を開始。",
    "欧州のファンドに関連する組織で経験を積みました。",
    "研究と独立した取引が教育手法の基礎となりました。",
    "投資会社や金融の専門家との提携でネットワークが拡大。",
    "自己資金で取引するデスクとリスク管理手順の立ち上げに参加。",
    "銀行管理業務と、証券仲介会社でのカントリーマネージャー職を通じて、中南米展開に取り組みました。",
    "Varejo InvestidorのInstagramでフォロワー58万人に達し、ヴィニシウスはBinanceの公式ステージに登壇しました。",
    "Varejo Investidorの教育プログラムが始まり、国際サイトを22言語に拡大しました。"
  ],
  "ko": [
    "걸어온 길",
    "8월에 설립했습니다. 친구들과 6개월간 무료로 시그널을 공유한 경험에서 Elite 채널이 시작됐습니다.",
    "상파울루로 옮겨 투자회사와 펀드 관련 업무를 시작했습니다.",
    "유럽 펀드와 관련된 조직에서 경험을 쌓았습니다.",
    "연구와 독립적인 거래 경험이 교육 방법을 만드는 데 도움이 됐습니다.",
    "투자 사무소와 금융 전문가들과의 협력으로 네트워크가 넓어졌습니다.",
    "자기자본 거래 데스크와 위험 관리 절차를 만드는 데 참여했습니다.",
    "은행 관리 업무와 중개회사의 국가 매니저 역할을 맡아 중남미 확장에 힘썼습니다.",
    "Varejo Investidor 인스타그램 팔로워가 58만 명에 달했고, 비니시우스는 Binance 공식 무대에서 발표했습니다.",
    "Varejo Investidor 교육 프로그램을 시작하고 국제 웹사이트를 22개 언어로 확대했습니다."
  ],
  "pl": [
    "Nasza historia",
    "Założenie w sierpniu. Z sześciu miesięcy bezpłatnych sygnałów dla znajomych narodził się kanał Elite.",
    "Przeprowadzka do São Paulo i rozpoczęcie współpracy z firmami i funduszami inwestycyjnymi.",
    "Doświadczenie w strukturze powiązanej z europejskim funduszem.",
    "Nauka i samodzielny handel pomogły rozwinąć metodę szkolenia.",
    "Partnerstwa z firmami inwestycyjnymi i specjalistami finansowymi poszerzyły sieć.",
    "Udział w tworzeniu zespołu handlującego na własny rachunek i jego procesów ryzyka.",
    "Zarządzanie w banku i praca jako Country Manager brokera, z naciskiem na ekspansję w Ameryce Łacińskiej.",
    "Varejo Investidor osiągnął 580 tys. obserwujących na Instagramie, a Vinicius wystąpił na oficjalnej scenie Binance.",
    "Uruchomiono program szkoleniowy Varejo Investidor, a międzynarodowy serwis rozszerzono do 22 języków."
  ],
  "he": [
    "הדרך שלנו",
    "הקמה באוגוסט. משישה חודשים של שיתוף אותות בחינם עם חברים נולד ערוץ Elite.",
    "המעבר לסאו פאולו פתח תקופה של עבודה עם חברות וקרנות השקעה.",
    "צבירת ניסיון בארגון הקשור לקרן אירופית.",
    "לימוד ומסחר עצמאי סייעו לגבש את שיטת ההכשרה.",
    "שותפויות עם חברות השקעה ואנשי מקצוע פיננסיים הרחיבו את הרשת.",
    "השתתפות בהקמת דסק מסחר בהון עצמי ותהליכי ניהול הסיכון שלו.",
    "ניהול בבנק ועבודה כמנהל מדינה בחברת ברוקראז׳, עם דגש על התרחבות באמריקה הלטינית.",
    "Varejo Investidor הגיע ל־580 אלף עוקבים באינסטגרם, וויניסיוס דיבר על הבמה הרשמית של Binance.",
    "תוכנית הלימוד Varejo Investidor הושקה והאתר הבינלאומי הורחב ל־22 שפות."
  ]
} satisfies Record<SupportedLocale, readonly string[]>;

const futureCopy = {
  "pt": [
    "Metas futuras",
    "Escritórios físicos em países estratégicos",
    "Meta: US$ 1 trilhão",
    "Indicador em definição: patrimônio sob gestão ou volume negociado."
  ],
  "en": [
    "Future goals",
    "Physical offices in strategic countries",
    "Goal: US$1 trillion",
    "Metric to be defined: assets under management or trading volume."
  ],
  "es": [
    "Metas futuras",
    "Oficinas físicas en países estratégicos",
    "Meta: 1 billón de USD",
    "Indicador por definir: patrimonio bajo gestión o volumen negociado."
  ],
  "fr": [
    "Objectifs futurs",
    "Bureaux physiques dans des pays stratégiques",
    "Objectif : 1 000 milliards de dollars US",
    "Indicateur à définir : actifs sous gestion ou volume négocié."
  ],
  "de": [
    "Künftige Ziele",
    "Physische Büros in strategisch wichtigen Ländern",
    "Ziel: 1 Billion US-Dollar",
    "Kennzahl noch offen: verwaltetes Vermögen oder Handelsvolumen."
  ],
  "it": [
    "Obiettivi futuri",
    "Uffici fisici in paesi strategici",
    "Obiettivo: 1.000 miliardi di dollari USA",
    "Indicatore da definire: patrimonio gestito o volume negoziato."
  ],
  "ar": [
    "الأهداف المستقبلية",
    "مكاتب فعلية في دول ذات أهمية استراتيجية",
    "الهدف: تريليون دولار أمريكي",
    "المؤشر قيد التحديد: الأصول المُدارة أو حجم التداول."
  ],
  "fa": [
    "اهداف آینده",
    "دفاتر حضوری در کشورهای راهبردی",
    "هدف: ۱ تریلیون دلار آمریکا",
    "شاخص هنوز تعیین نشده است: دارایی تحت مدیریت یا حجم معاملات."
  ],
  "hi": [
    "भविष्य के लक्ष्य",
    "रणनीतिक देशों में भौतिक कार्यालय",
    "लक्ष्य: 1 ट्रिलियन अमेरिकी डॉलर",
    "मापदंड तय होना बाकी है: प्रबंधनाधीन संपत्ति या कारोबार की मात्रा।"
  ],
  "ur": [
    "مستقبل کے اہداف",
    "تزویراتی اہمیت کے حامل ممالک میں دفاتر",
    "ہدف: 1 ٹریلین امریکی ڈالر",
    "پیمانہ طے ہونا باقی ہے: زیرِ انتظام اثاثے یا تجارتی حجم۔"
  ],
  "bn": [
    "ভবিষ্যতের লক্ষ্য",
    "কৌশলগত দেশগুলোতে সরাসরি অফিস",
    "লক্ষ্য: ১ ট্রিলিয়ন মার্কিন ডলার",
    "সূচক এখনো নির্ধারিত নয়: ব্যবস্থাপনাধীন সম্পদ বা লেনদেনের পরিমাণ।"
  ],
  "tr": [
    "Gelecek hedefleri",
    "Stratejik ülkelerde fiziksel ofisler",
    "Hedef: 1 trilyon ABD doları",
    "Ölçüt henüz belirlenmedi: yönetilen varlıklar veya işlem hacmi."
  ],
  "ru": [
    "Будущие цели",
    "Физические офисы в стратегически важных странах",
    "Цель: 1 триллион долларов США",
    "Показатель уточняется: активы под управлением или объём торгов."
  ],
  "id": [
    "Sasaran ke depan",
    "Kantor fisik di negara-negara strategis",
    "Sasaran: 1 triliun dolar AS",
    "Indikator belum ditetapkan: aset kelolaan atau volume perdagangan."
  ],
  "vi": [
    "Mục tiêu trong tương lai",
    "Văn phòng thực tế tại các quốc gia chiến lược",
    "Mục tiêu: 1 nghìn tỷ USD",
    "Chỉ số chưa được xác định: tài sản được quản lý hoặc khối lượng giao dịch."
  ],
  "th": [
    "เป้าหมายในอนาคต",
    "สำนักงานจริงในประเทศที่มีความสำคัญเชิงกลยุทธ์",
    "เป้าหมาย: 1 ล้านล้านดอลลาร์สหรัฐ",
    "อยู่ระหว่างกำหนดตัวชี้วัด: สินทรัพย์ภายใต้การบริหารหรือปริมาณการซื้อขาย"
  ],
  "tl": [
    "Mga layunin sa hinaharap",
    "Mga pisikal na opisina sa mga estratehikong bansa",
    "Layunin: 1 trilyong dolyar ng US",
    "Tutukuyin pa ang sukatan: mga asset na pinamamahalaan o dami ng kalakalan."
  ],
  "zh": [
    "未来目标",
    "在战略性国家设立实体办公室",
    "目标：1万亿美元",
    "指标待定：管理资产规模或交易量。"
  ],
  "ja": [
    "今後の目標",
    "戦略上重要な国に実拠点となるオフィスを設置",
    "目標：1兆米ドル",
    "指標は未定：運用資産残高または取引高。"
  ],
  "ko": [
    "향후 목표",
    "전략적 국가에 오프라인 사무소 설립",
    "목표: 1조 미국 달러",
    "지표는 미정: 운용자산 규모 또는 거래량."
  ],
  "pl": [
    "Przyszłe cele",
    "Biura stacjonarne w strategicznych krajach",
    "Cel: 1 bilion dolarów amerykańskich",
    "Wskaźnik do ustalenia: aktywa pod zarządzaniem lub wartość obrotu."
  ],
  "he": [
    "יעדים לעתיד",
    "משרדים פיזיים במדינות אסטרטגיות",
    "יעד: טריליון דולר אמריקאי",
    "המדד טרם נקבע: נכסים בניהול או נפח מסחר."
  ]
} satisfies Record<SupportedLocale, readonly [string, string, string, string]>;

// Additional history restored from the earlier Elite timeline; no unpublished figures.
const detailYears = [2018, 2019, 2021, 2023] as const;
const timelineDetails = {
  "pt": [
    "O que começou como uma troca entre amigos virou acompanhamento pago: a proposta era conversar sobre as operações do dia e enviar os sinais ao vivo pelo WhatsApp, em vez de deixar o aprendizado só na teoria.",
    "A mudança para São Paulo aproximou Vinicius da rotina de acompanhar carteiras. Além de buscar oportunidades, passou a olhar para o risco de cada posição e para o que precisava ser preservado.",
    "Foi uma fase sabática: Vinicius estudava os mercados e operava por conta própria. O que aprendia na prática ajudou a organizar a metodologia que mais tarde ganharia os níveis Formiga, Lobo e Harpia.",
    "Na mesa, não bastava olhar o saldo. O trabalho incluía definir limites de risco e criar critérios para acompanhar o desempenho dos traders."
  ],
  "en": [
    "What began among friends became a paid service: the idea was to discuss real trades and share live signals on WhatsApp, not leave learning in the abstract.",
    "Moving to São Paulo brought Vinicius closer to the daily work of monitoring portfolios, assessing position risk and protecting capital.",
    "During a sabbatical, Vinicius studied markets and traded independently. Practical lessons helped shape the method that later became the Formiga, Lobo and Harpia levels.",
    "The trading desk needed more than a look at profit and loss: the work included risk limits and criteria for evaluating traders’ performance."
  ],
  "es": [
    "Lo que empezó entre amigos se convirtió en un servicio de pago: se comentaban operaciones reales y se enviaban señales en directo por WhatsApp, sin quedarse solo en la teoría.",
    "Mudarse a São Paulo acercó a Vinicius al seguimiento diario de carteras, la evaluación del riesgo de cada posición y la preservación del capital.",
    "Durante un período sabático estudió los mercados y operó por su cuenta. La experiencia ayudó a dar forma a los niveles Formiga, Lobo y Harpia.",
    "En la mesa no bastaba con mirar el saldo: el trabajo incluía definir límites de riesgo y criterios para evaluar a los operadores."
  ],
  "fr": [
    "Ce qui a commencé entre amis est devenu un service payant de suivi des opérations et de signaux en direct sur WhatsApp.",
    "À São Paulo, Vinicius s’est familiarisé avec le suivi des portefeuilles, le risque des positions et la préservation du capital.",
    "Cette période sabbatique consacrée à l’étude et au trading indépendant a nourri les futurs niveaux Formiga, Lobo et Harpia.",
    "Le travail en salle de marché comprenait la définition des limites de risque et des critères de suivi des opérateurs."
  ],
  "de": [
    "Aus dem Austausch unter Freunden wurde eine bezahlte Begleitung mit Live-Signalen über WhatsApp.",
    "In São Paulo lernte Vinicius die laufende Portfoliobeobachtung, Positionsrisiken und den Kapitalerhalt aus der Nähe kennen.",
    "Ein Sabbatjahr mit Marktstudium und eigenständigem Handel prägte die späteren Stufen Formiga, Lobo und Harpia.",
    "Am Handelstisch ging es auch um Risikolimits und Kriterien zur Beurteilung der Händler."
  ],
  "it": [
    "Lo scambio tra amici divenne un servizio a pagamento di monitoraggio e segnali in diretta su WhatsApp.",
    "A San Paolo Vinicius conobbe da vicino il monitoraggio dei portafogli, il rischio delle posizioni e la tutela del capitale.",
    "Un periodo sabbatico di studio e trading indipendente contribuì alla nascita dei livelli Formiga, Lobo e Harpia.",
    "Al desk il lavoro comprendeva limiti di rischio e criteri per valutare le prestazioni dei trader."
  ],
  "ar": [
    "تحوّل ما بدأ بين الأصدقاء إلى خدمة مدفوعة لمتابعة الصفقات وإرسال الإشارات مباشرة عبر واتساب.",
    "في ساو باولو تعرّف فينيسيوس إلى متابعة المحافظ وتقييم مخاطر المراكز والحفاظ على رأس المال.",
    "ساعدته فترة التفرغ لدراسة الأسواق والتداول المستقل على تطوير مستويات Formiga وLobo وHarpia لاحقًا.",
    "شمل العمل في مكتب التداول تحديد حدود المخاطر ومعايير تقييم أداء المتداولين."
  ],
  "fa": [
    "گفت‌وگوهای دوستانه به خدمتی پولی برای پیگیری معاملات و ارسال زنده سیگنال‌ها در واتس‌اپ تبدیل شد.",
    "در سائوپائولو، وینیسیوس از نزدیک با پایش سبدها، ریسک موقعیت‌ها و حفظ سرمایه آشنا شد.",
    "دوره‌ای از مطالعه بازار و معامله‌گری مستقل به شکل‌گیری سطوح Formiga، Lobo و Harpia کمک کرد.",
    "کار در میز معاملات شامل تعیین حدود ریسک و معیارهای ارزیابی عملکرد معامله‌گران بود."
  ],
  "hi": [
    "दोस्तों के बीच शुरू हुआ यह काम आगे चलकर शुल्क-आधारित सेवा बना, जिसमें व्हाट्सऐप पर लाइव सिग्नल और सौदों की जानकारी साझा की जाती थी।",
    "साओ पाउलो में विनीसियस ने पोर्टफोलियो की निगरानी, पोज़िशन का जोखिम और पूंजी की सुरक्षा को करीब से समझा।",
    "बाज़ार का अध्ययन और स्वतंत्र ट्रेडिंग करने के लिए लिया गया अवकाश आगे चलकर Formiga, Lobo और Harpia स्तरों का आधार बना।",
    "ट्रेडिंग डेस्क पर जोखिम की सीमाएँ और ट्रेडरों का प्रदर्शन मापने के मानदंड तय किए जाते थे।"
  ],
  "ur": [
    "دوستوں کے درمیان شروع ہونے والا سلسلہ بعد میں واٹس ایپ پر لائیو سگنلز اور ٹریڈز کی نگرانی کی بامعاوضہ سروس بن گیا۔",
    "ساؤ پاؤلو میں وینیسیئس کو پورٹ فولیو کی نگرانی، پوزیشن کے خطرے اور سرمائے کے تحفظ کو قریب سے سمجھنے کا موقع ملا۔",
    "بازاروں کے مطالعے اور آزاد ٹریڈنگ کے لیے وقفے نے بعد کے Formiga، Lobo اور Harpia درجات کی تشکیل میں مدد دی۔",
    "ٹریڈنگ ڈیسک کے کام میں خطرے کی حدیں اور ٹریڈروں کی کارکردگی جانچنے کے معیار طے کرنا شامل تھا۔"
  ],
  "bn": [
    "বন্ধুদের মধ্যে শুরু হওয়া উদ্যোগটি পরে হোয়াটসঅ্যাপে লাইভ সিগন্যাল ও লেনদেন পর্যবেক্ষণের সশুল্ক সেবায় পরিণত হয়।",
    "সাও পাওলোতে ভিনিসিয়ুস পোর্টফোলিও পর্যবেক্ষণ, পজিশনের ঝুঁকি এবং মূলধন সুরক্ষা কাছ থেকে শেখেন।",
    "বাজার নিয়ে পড়াশোনা ও স্বাধীন ট্রেডিংয়ের বিরতি পরবর্তী Formiga, Lobo ও Harpia স্তর গড়তে সাহায্য করে।",
    "ট্রেডিং ডেস্কে ঝুঁকির সীমা এবং ট্রেডারদের কর্মদক্ষতা মূল্যায়নের মানদণ্ড নির্ধারণ করা হতো।"
  ],
  "tr": [
    "Arkadaşlar arasında başlayan çalışma, WhatsApp üzerinden canlı sinyal ve işlem takibi sunan ücretli bir hizmete dönüştü.",
    "Vinicius, São Paulo’da portföy takibi, pozisyon riski ve sermayenin korunmasını yakından tanıdı.",
    "Piyasaları incelemeye ve bağımsız işlemlere ayırdığı ara dönem, sonraki Formiga, Lobo ve Harpia seviyelerini şekillendirdi.",
    "İşlem masasında risk sınırları ve yatırımcı performansının değerlendirilmesine yönelik ölçütler de belirleniyordu."
  ],
  "ru": [
    "Обмен между друзьями превратился в платное сопровождение сделок и отправку сигналов в реальном времени через WhatsApp.",
    "В Сан-Паулу Винисиус ближе познакомился с мониторингом портфелей, рисками позиций и сохранением капитала.",
    "Период изучения рынков и самостоятельной торговли помог сформировать будущие уровни Formiga, Lobo и Harpia.",
    "Работа торгового подразделения включала установление лимитов риска и критериев оценки результатов трейдеров."
  ],
  "id": [
    "Berawal dari teman-teman, layanan ini menjadi pendampingan berbayar serta pengiriman sinyal langsung lewat WhatsApp.",
    "Di São Paulo, Vinicius mengenal lebih dekat pemantauan portofolio, risiko posisi, dan perlindungan modal.",
    "Masa jeda untuk mempelajari pasar dan bertransaksi mandiri membantu membentuk jenjang Formiga, Lobo, dan Harpia.",
    "Pekerjaan di meja perdagangan meliputi penetapan batas risiko dan kriteria untuk menilai kinerja trader."
  ],
  "vi": [
    "Việc chia sẻ giữa bạn bè phát triển thành dịch vụ trả phí theo dõi giao dịch và gửi tín hiệu trực tiếp qua WhatsApp.",
    "Tại São Paulo, Vinicius tìm hiểu sâu hơn về theo dõi danh mục, rủi ro vị thế và bảo toàn vốn.",
    "Thời gian tạm nghỉ để nghiên cứu thị trường và giao dịch độc lập góp phần hình thành các cấp Formiga, Lobo và Harpia.",
    "Công việc tại bàn giao dịch bao gồm đặt giới hạn rủi ro và xây dựng tiêu chí đánh giá nhà giao dịch."
  ],
  "th": [
    "สิ่งที่เริ่มจากการแบ่งปันกับเพื่อนกลายเป็นบริการติดตามการซื้อขายและส่งสัญญาณสดทาง WhatsApp แบบมีค่าใช้จ่าย",
    "ในเซาเปาลู วินิซิอุสได้เรียนรู้การติดตามพอร์ต ความเสี่ยงของสถานะ และการรักษาเงินทุนอย่างใกล้ชิด",
    "ช่วงพักงานเพื่อศึกษาตลาดและซื้อขายด้วยตนเองช่วยวางรากฐานให้กับระดับ Formiga, Lobo และ Harpia",
    "งานในทีมซื้อขายรวมถึงการกำหนดขีดจำกัดความเสี่ยงและเกณฑ์ประเมินผลงานของเทรดเดอร์"
  ],
  "tl": [
    "Ang pagbabahagi sa mga kaibigan ay naging bayad na serbisyo sa pagsubaybay ng mga trade at live na signal sa WhatsApp.",
    "Sa São Paulo, nakilala ni Vinicius nang mas malapitan ang pagsubaybay ng portfolio, panganib ng posisyon, at pangangalaga ng puhunan.",
    "Ang panahong inilaan sa pag-aaral ng merkado at sariling pag-trade ay nakatulong sa pagbuo ng mga antas na Formiga, Lobo, at Harpia.",
    "Kasama sa trabaho ng trading desk ang pagtatakda ng mga limitasyon sa panganib at pamantayan sa pagsusuri ng performance ng mga trader."
  ],
  "zh": [
    "最初与朋友间的交流发展为付费服务，通过 WhatsApp 跟进交易并实时发送信号。",
    "在圣保罗，维尼修斯近距离了解了投资组合跟踪、持仓风险和资本保全。",
    "一段潜心研究市场与独立交易的休整期，帮助形成了后来的 Formiga、Lobo 和 Harpia 三个学习层级。",
    "交易团队的工作还包括设定风险限额和评估交易员表现的标准。"
  ],
  "ja": [
    "友人への共有から始まった活動は、WhatsAppで取引をフォローし、リアルタイムでシグナルを配信する有料サービスへと発展しました。",
    "サンパウロでは、ポートフォリオの監視、ポジションのリスク、資本の保全を間近で学びました。",
    "市場研究と独立した取引に集中した休業期間の経験が、後のFormiga、Lobo、Harpiaの各段階につながりました。",
    "トレーディングデスクの業務には、リスク限度とトレーダーの成績評価基準の設定も含まれていました。"
  ],
  "ko": [
    "친구들에게 공유하던 활동은 WhatsApp에서 거래를 추적하고 실시간 시그널을 전하는 유료 서비스로 발전했습니다.",
    "상파울루에서 비니시우스는 포트폴리오 모니터링, 포지션 위험, 자본 보전을 현장에서 배웠습니다.",
    "시장 연구와 독립 거래에 집중했던 휴식기는 훗날 Formiga, Lobo, Harpia 단계의 밑바탕이 됐습니다.",
    "트레이딩 데스크 업무에는 위험 한도와 트레이더 성과 평가 기준을 정하는 일도 포함됐습니다."
  ],
  "pl": [
    "Wymiana informacji w gronie przyjaciół stała się płatną usługą śledzenia transakcji i wysyłania sygnałów na żywo przez WhatsApp.",
    "W São Paulo Vinicius poznał od strony praktycznej monitorowanie portfeli, ryzyko pozycji i ochronę kapitału.",
    "Przerwa poświęcona analizie rynków i samodzielnemu handlowi pomogła ukształtować późniejsze poziomy Formiga, Lobo i Harpia.",
    "Praca zespołu handlowego obejmowała ustalanie limitów ryzyka i kryteriów oceny wyników traderów."
  ],
  "he": [
    "מה שהחל כשיתוף בין חברים הפך לשירות בתשלום למעקב אחר עסקאות ולשליחת אותות בזמן אמת בוואטסאפ.",
    "בסאו פאולו ויניסיוס הכיר מקרוב את המעקב אחר תיקים, את הסיכון בפוזיציות ואת שמירת ההון.",
    "הפסקה שהוקדשה ללימוד השווקים ולמסחר עצמאי תרמה לגיבוש הרמות Formiga, Lobo ו־Harpia.",
    "העבודה בדסק המסחר כללה קביעת מגבלות סיכון ואמות מידה להערכת ביצועי הסוחרים."
  ]
} satisfies Record<SupportedLocale, readonly [string, string, string, string]>;

const firstYear = 2018;

const historicalStages = [
  { name: "Formiga", year: 2018, art: { src: "/formacao/formiga.webp", width: 640, height: 640 } },
  { name: "Lobo", year: 2019, art: { src: "/characters/lobo-xilo-partner-wolf.webp", width: 904, height: 1000 } },
  { name: "Harpia", year: 2026, art: INSTITUTIONAL_CHARACTER_ART.harpia },
] as const;

export function VarejoTimeline({ locale }: { locale: Locale }) {
  const [title, ...events] = timelineCopy[locale as SupportedLocale] ?? timelineCopy.en;
  const details = timelineDetails[locale as SupportedLocale] ?? timelineDetails.en;
  const future = futureCopy[locale as SupportedLocale] ?? futureCopy.en;
  return (
    <section id="linha-do-tempo" aria-labelledby="timeline-heading" lang={localeToHtmlLang(locale)} dir={isRtlLocale(locale) ? "rtl" : "ltr"} className="border-y border-current/10 px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-5xl">
        <p dir="ltr" className="mb-3 text-start font-mono text-sm font-semibold tracking-wide">2018–2026</p>
        <h2 id="timeline-heading" className="font-serif text-3xl leading-tight md:text-5xl">{title}</h2>
        <ul className="mt-7 grid gap-3 md:grid-cols-3">
          {historicalStages.map(({ name, year, art }) => (
            <li key={name} className="min-w-0">
              <a href={`#timeline-${year}`} className="grid h-full grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-3 rounded-xl border border-current/20 bg-current/[0.04] p-3 hover:border-current/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 md:grid-cols-1 md:p-4">
                <Image {...art} alt="" sizes="(min-width: 768px) 176px, 72px" className="h-20 w-full rounded-md object-contain md:h-40" />
                <div>
                  <h3 className="font-serif text-xl font-semibold">{name} <time dateTime={String(year)} className="ms-1 whitespace-nowrap font-mono text-sm">{year}</time></h3>
                  <p className="mt-1 break-words text-sm leading-relaxed">{events[year - firstYear]}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
        <nav aria-labelledby="timeline-heading" className="mt-6 flex flex-wrap gap-2">
          {events.map((_, index) => {
            const year = firstYear + index;
            return (
              <a key={year} href={`#timeline-${year}`} className="inline-flex min-h-11 min-w-14 items-center justify-center rounded-md border border-current/30 px-3 py-2 font-mono text-sm font-semibold underline decoration-current/50 underline-offset-4 hover:border-current focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                {year}
              </a>
            );
          })}
        </nav>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((description, index) => {
            const year = firstYear + index;
            const detail = details[detailYears.findIndex((detailYear) => detailYear === year)];
            return (
              <li key={year} id={`timeline-${year}`} tabIndex={-1} className="min-w-0 scroll-mt-32 rounded-lg border border-current/20 p-5 focus:outline focus:outline-2 focus:outline-offset-2 target:border-current">
                <h3 className="font-mono text-xl font-bold"><time dateTime={String(year)}>{year}</time></h3>
                <p className="mt-3 break-words text-base leading-relaxed">{description}</p>
                {detail ? <p className="mt-2 break-words text-sm leading-relaxed opacity-90">{detail}</p> : null}
              </li>
            );
          })}
        </ol>

        <section aria-labelledby="timeline-future-heading" className="relative mt-12 overflow-hidden rounded-2xl border border-current/35 border-t-[3px] p-5 shadow-lg md:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-current/[0.07]" />
          <h3 id="timeline-future-heading" className="relative font-serif text-3xl leading-tight md:text-4xl">{future[0]}</h3>
          <div aria-hidden="true" dir="ltr" className="relative mt-5 isolate overflow-hidden rounded-xl border border-current/20 bg-current/[0.045] text-inherit">
            <svg viewBox="0 0 900 240" fill="none" className="block h-auto w-full" focusable="false">
              <g stroke="currentColor" strokeWidth="1" opacity="0.13">
                <path d="M0 52h900M0 92h900M0 132h900M0 172h900M0 212h900"/>
                <path d="M98 0v240m101-240v240m101-240v240m101-240v240m101-240v240m101-240v240m101-240v240m101-240v240"/>
              </g>
              <path d="M0 193c102-28 167-65 258-45 72 15 139 57 222 36 83-21 131-65 217-42 60 17 135 45 203 19v79H0Z" fill="currentColor" opacity="0.07"/>
              <path d="M58 184h784" stroke="currentColor" strokeWidth="2.5" strokeDasharray="4 8" opacity="0.48"/>
              <path d="m294 176 9 8-9 8m321-16 9 8-9 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.62"/>
              <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M150 137V66c-20-15-45-16-68-8v64c25-9 47-8 68 15Zm0 0V66c20-15 45-16 68-8v64c-25-9-47-8-68 15Zm-51-55c12-2 23 0 34 4m-34 11c12-2 23 0 34 4m34-15c11-4 22-6 34-4m-34 19c11-4 22-6 34-4M150 137v37" />
                <path transform="translate(-55 10)" opacity="0.52" d="M383 145h134m-124 0V90h34m0 55V48h47v97m0-64h31v64M445 145v-19h12v19M403 101h8m-8 12h8m-8 12h8m26-61h10m8 0h10m-28 14h10m8 0h10m-28 14h10m8 0h10m-28 14h10m8 0h10m20-12h10m-10 12h10m-10 12h10M450 145v29" />
                <g transform="translate(54 10)" opacity="0.52"><circle cx="750" cy="94" r="48"/><ellipse cx="750" cy="94" rx="23" ry="48"/><path d="M702 94h96m-87-24h78m-78 48h78m-39 24v32"/></g>
                <circle cx="150" cy="184" r="6"/><circle cx="450" cy="184" r="6"/><circle cx="750" cy="184" r="6"/>
              </g>
            </svg>
            <div className="pointer-events-none absolute inset-x-0 bottom-[24%] top-[7%] grid grid-cols-3 grid-rows-1 items-end">
              <Image src="/characters/lobo-xilo-partner-wolf.webp" width={904} height={1000} alt="" sizes="(min-width: 1024px) 176px, 18vw" className="col-start-2 h-full max-h-full w-[55%] min-h-0 min-w-0 justify-self-center object-contain object-bottom translate-x-[22%]" />
              <Image {...INSTITUTIONAL_CHARACTER_ART.harpia} alt="" sizes="(min-width: 1024px) 176px, 18vw" className="col-start-3 h-full max-h-full w-[55%] min-h-0 min-w-0 justify-self-center object-contain object-bottom -translate-x-[22%]" />
            </div>
          </div>
          <div className="relative mt-7 md:mt-9">
            <div aria-hidden="true" className="pointer-events-none absolute bottom-10 start-4 top-5 w-px border-s border-dashed border-current opacity-40 md:hidden" />
            <svg aria-hidden="true" viewBox="0 0 900 92" preserveAspectRatio="none" fill="none" className="pointer-events-none absolute inset-x-0 top-0 hidden h-24 w-full opacity-40 md:block rtl:scale-x-[-1]">
              <path d="M80 33H820" stroke="currentColor" strokeDasharray="4 7" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              <path d="m390 28 7 5-7 5m290-10 7 5-7 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <ol className="relative grid gap-6 md:grid-cols-3 md:gap-5">
              <li className="grid grid-cols-[2.125rem_1fr] items-start gap-3 md:grid-cols-1 md:content-start">
                <span aria-hidden="true" className="relative z-10 flex size-9 items-center justify-center rounded-full border border-current/40 bg-paper text-ink md:size-16">
                  <span className="size-2 rounded-full bg-current md:size-2.5" />
                </span>
                <a href="#timeline-2026" className="inline-flex min-h-11 w-fit min-w-12 items-center justify-center rounded-md border border-current/30 px-3 font-mono text-base font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"><time dateTime="2026">2026</time></a>
              </li>
              <li className="grid grid-cols-[2.125rem_1fr] items-start gap-3 md:grid-cols-1 md:content-start">
                <span aria-hidden="true" className="relative z-10 flex size-9 items-center justify-center rounded-full border border-current/40 bg-paper text-ink md:size-16"><svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 md:h-10 md:w-10"><><path d="M5 30V15h8V8h12v12h6v10M3 30h30M17 30v-6h4v6"/><path d="M8 19h2m-2 4h2m6-11h2m3 0h1m-6 4h2m3 0h1m-6 4h2m3 0h1m5 3h1m-1 3h1"/></></svg></span>
                <div className="h-full min-w-0 rounded-lg border border-current/25 p-4 md:p-5">
                  <p className="font-mono text-lg font-bold"><time dateTime="2030">2030</time></p>
                  <p className="mt-2 break-words font-semibold">{future[1]}</p>
                </div>
              </li>
              <li className="grid grid-cols-[2.125rem_1fr] items-start gap-3 md:grid-cols-1 md:content-start">
                <span aria-hidden="true" className="relative z-10 flex size-9 items-center justify-center rounded-full border border-current/40 bg-paper text-ink md:size-16"><svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 md:h-10 md:w-10"><><circle cx="18" cy="18" r="13"/><ellipse cx="18" cy="18" rx="6" ry="13"/><path d="M5 18h26M8 10h20M8 26h20"/></></svg></span>
                <div className="h-full min-w-0 rounded-lg border border-current/25 p-4 md:p-5">
                  <p className="font-mono text-lg font-bold"><time dateTime="2040">2040</time></p>
                  <p className="mt-2 break-words font-semibold">{future[2]}</p>
                  <p className="mt-2 break-words text-sm leading-relaxed">{future[3]}</p>
                </div>
              </li>
            </ol>
          </div>
        </section>
      </div>
    </section>
  );
}
