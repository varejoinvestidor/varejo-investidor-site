import type { SupportedLocale } from "./locales";

type Card = [label: string, description: string, action: string];
type Feature = [title: string, description: string];
type HomeLocaleCards = {
  journey: [eyebrow: string, title: string, description: string, formiga: Card, elite: Card, select: Card, privateTier: Card];
  authority: [eyebrow: string, title: string, description: string, signals: Feature, markets: Feature, structuredEducation: Feature, wealth: Feature];
  education: [eyebrow: string, title: string, description: string, action: string];
};

type ScreenshotLocale = Extract<SupportedLocale, "tr" | "ru" | "id" | "vi" | "th" | "tl" | "zh" | "ja" | "ko" | "pl" | "he">;

// Product names, thresholds and CTA targets are kept; only the surrounding copy changes.
const translations = {
  tr: {
    journey: ["Varlık yolculuğu", "Dört adımda finansal gelişim", "Finansal eğitimden uluslararası varlık yapılanmasına.",
      ["Başlangıç", "Finansal okuryazarlık, temel kavramlar ve bütçe düzeni.", "Ücretsiz başla"],
      ["Kendini geliştiren yatırımcılar", "İşlem sinyalleri ve analizler al, küresel piyasaları takip et.", "Elite’i keşfet"],
      ["50.000 USD+", "Piyasaları her gün takip etmeden varlık stratejisi oluştur ve küresel piyasalara yatırım yap.", "Select’i keşfet"],
      ["1.000.000 USD+", "Uluslararası varlık yapılanması, koruma ve devamlılık.", "Private’ı keşfet"]],
    authority: ["Deneyim", "2018’den beri büyüyen bir yapı", "Varejo Investidor, finansal yolculuğun farklı aşamaları için eğitimi, işlem sinyallerini, küresel piyasaları ve varlık çözümlerini bir araya getirir.",
      ["4.500’ü aşkın işlem sinyali paylaşıldı", "İşlemler 2018’den beri canlı olarak takip ediliyor."],
      ["Küresel piyasalar", "Döviz, hisse senetleri, borsa yatırım fonları, kripto varlıklar ve emtialar."],
      ["Aşamalı eğitim", "Formiga, Lobo ve Harpia yöntemine dayanan eğitim."],
      ["Varlık planlama desteği", "Uluslararası varlık planlaması ve stratejik rehberlik için Select ve Private."]],
    education: ["Eğitim temeli", "Yöntemimiz eğitimle başlar.", "Formiga, Lobo ve Harpia, Varejo Investidor’un eğitim aşamalarıdır. Yatırımcıların riski anlamasına, küresel piyasaları yorumlamasına ve uzun vadeli varlık planı oluşturmasına yardımcı olur.", "Eğitim programını incele"],
  },
  ru: {
    journey: ["Путь к капиталу", "Четыре этапа финансового развития", "От финансовой грамотности до международной структуры капитала.",
      ["Начало пути", "Финансовая грамотность, базовые знания и организация личных финансов.", "Начать бесплатно"],
      ["Для растущих инвесторов", "Торговые сигналы, аналитика и обзоры мировых рынков.", "Узнать об Elite"],
      ["От 50 000 долл. США", "Стратегия управления капиталом и доступ к мировым рынкам без ежедневного мониторинга.", "Узнать о Select"],
      ["От 1 000 000 долл. США", "Международная структура капитала, защита активов и преемственность.", "Узнать о Private"]],
    authority: ["Опыт", "Развиваемся с 2018 года", "Varejo Investidor объединяет обучение, торговые сигналы, мировые рынки и решения для капитала на разных этапах финансового развития.",
      ["Отправлено более 4 500 сигналов", "Результаты торговых идей отслеживаются в реальном времени с 2018 года."],
      ["Мировые рынки", "Валюты, акции, биржевые фонды, криптоактивы и сырьевые товары."],
      ["Поэтапное обучение", "Образовательная программа по методике Formiga, Lobo и Harpia."],
      ["Поддержка в управлении капиталом", "Select и Private для международного капитала и стратегического планирования."]],
    education: ["Основа обучения", "Наша методика начинается с обучения.", "Formiga, Lobo и Harpia — уровни обучения Varejo Investidor. Они помогают понять риски, анализировать мировые рынки и планировать капитал на долгий срок.", "Посмотреть программу обучения"],
  },
  id: {
    journey: ["Perjalanan membangun aset", "Empat tahap perkembangan finansial", "Dari pendidikan keuangan hingga penataan aset lintas negara.",
      ["Tahap awal", "Literasi keuangan, konsep dasar, dan pengelolaan keuangan pribadi.", "Mulai gratis"],
      ["Bagi investor yang ingin berkembang", "Dapatkan sinyal perdagangan, analisis, dan pantauan pasar global.", "Kenali Elite"],
      ["Mulai dari 50.000 dolar AS", "Susun strategi aset dan dapatkan eksposur global tanpa memantau pasar setiap hari.", "Kenali Select"],
      ["Mulai dari 1.000.000 dolar AS", "Penataan aset lintas negara, perlindungan, dan kesinambungan.", "Kenali Private"]],
    authority: ["Rekam jejak", "Dibangun sejak 2018", "Varejo Investidor memadukan pendidikan, sinyal perdagangan, pasar global, dan solusi pengelolaan aset untuk berbagai tahap perjalanan finansial.",
      ["Lebih dari 4.500 sinyal dikirim", "Riwayat transaksi dipantau secara langsung sejak 2018."],
      ["Pasar global", "Valuta asing, saham, ETF, aset kripto, dan komoditas."],
      ["Pembelajaran terstruktur", "Dasar pendidikan dengan metode Formiga, Lobo, dan Harpia."],
      ["Dukungan perencanaan aset", "Select dan Private untuk penataan aset internasional dan panduan strategis."]],
    education: ["Dasar pendidikan", "Metode kami dimulai dari pendidikan.", "Formiga, Lobo, dan Harpia adalah jenjang pembelajaran Varejo Investidor untuk membantu investor memahami risiko, membaca pasar global, dan merencanakan aset jangka panjang.", "Lihat program pembelajaran"],
  },
  vi: {
    journey: ["Hành trình xây dựng tài sản", "Bốn bước phát triển tài chính", "Từ kiến thức tài chính nền tảng đến cơ cấu tài sản quốc tế.",
      ["Bước khởi đầu", "Kiến thức tài chính, các khái niệm cơ bản và cách tổ chức tài chính cá nhân.", "Bắt đầu miễn phí"],
      ["Dành cho nhà đầu tư muốn tiến xa hơn", "Nhận tín hiệu giao dịch, phân tích và cập nhật thị trường toàn cầu.", "Khám phá Elite"],
      ["Từ 50.000 USD", "Xây dựng chiến lược tài sản và tiếp cận thị trường toàn cầu mà không cần theo dõi mỗi ngày.", "Khám phá Select"],
      ["Từ 1.000.000 USD", "Cơ cấu tài sản quốc tế, bảo vệ tài sản và duy trì qua các thế hệ.", "Khám phá Private"]],
    authority: ["Kinh nghiệm", "Được xây dựng từ năm 2018", "Varejo Investidor kết nối giáo dục, tín hiệu giao dịch, thị trường toàn cầu và các giải pháp tài sản cho từng giai đoạn tài chính.",
      ["Đã gửi hơn 4.500 tín hiệu", "Theo dõi các giao dịch trực tiếp từ năm 2018."],
      ["Thị trường toàn cầu", "Ngoại hối, cổ phiếu, quỹ ETF, tài sản mã hóa và hàng hóa."],
      ["Lộ trình học có hệ thống", "Nền tảng giáo dục theo phương pháp Formiga, Lobo và Harpia."],
      ["Hỗ trợ hoạch định tài sản", "Select và Private hỗ trợ hoạch định tài sản quốc tế và định hướng chiến lược."]],
    education: ["Nền tảng giáo dục", "Phương pháp của chúng tôi bắt đầu từ giáo dục.", "Formiga, Lobo và Harpia là các cấp học của Varejo Investidor, giúp nhà đầu tư hiểu rủi ro, phân tích thị trường toàn cầu và lập kế hoạch tài sản dài hạn.", "Xem chương trình đào tạo"],
  },
  th: {
    journey: ["เส้นทางสร้างความมั่งคั่ง", "พัฒนาการเงินใน 4 ขั้น", "จากพื้นฐานการเงินสู่การจัดโครงสร้างสินทรัพย์ระหว่างประเทศ",
      ["จุดเริ่มต้น", "ความรู้ทางการเงิน แนวคิดพื้นฐาน และการจัดการการเงินส่วนบุคคล", "เริ่มฟรี"],
      ["สำหรับนักลงทุนที่ต้องการพัฒนา", "รับสัญญาณซื้อขาย บทวิเคราะห์ และข้อมูลติดตามตลาดโลก", "รู้จัก Elite"],
      ["ตั้งแต่ 50,000 ดอลลาร์สหรัฐ", "วางกลยุทธ์สินทรัพย์และเข้าถึงตลาดโลกโดยไม่ต้องติดตามทุกวัน", "รู้จัก Select"],
      ["ตั้งแต่ 1,000,000 ดอลลาร์สหรัฐ", "จัดโครงสร้างสินทรัพย์ระหว่างประเทศ คุ้มครอง และวางแผนความต่อเนื่อง", "รู้จัก Private"]],
    authority: ["ประสบการณ์", "พัฒนามาตั้งแต่ปี 2018", "Varejo Investidor เชื่อมโยงความรู้ สัญญาณซื้อขาย ตลาดโลก และแนวทางจัดการสินทรัพย์สำหรับแต่ละช่วงของเส้นทางการเงิน",
      ["ส่งสัญญาณซื้อขายแล้วกว่า 4,500 ครั้ง", "ติดตามการซื้อขายแบบสดมาตั้งแต่ปี 2018"],
      ["ตลาดโลก", "ตลาดเงินตราต่างประเทศ หุ้น กองทุน ETF สินทรัพย์คริปโท และสินค้าโภคภัณฑ์"],
      ["การเรียนรู้อย่างเป็นระบบ", "พื้นฐานการเรียนรู้ตามแนวทาง Formiga, Lobo และ Harpia"],
      ["การสนับสนุนด้านสินทรัพย์", "Select และ Private สำหรับการวางแผนสินทรัพย์ระหว่างประเทศและคำแนะนำเชิงกลยุทธ์"]],
    education: ["พื้นฐานการเรียนรู้", "แนวทางของเราเริ่มต้นที่การเรียนรู้", "Formiga, Lobo และ Harpia คือระดับการเรียนรู้ของ Varejo Investidor ช่วยให้นักลงทุนเข้าใจความเสี่ยง วิเคราะห์ตลาดโลก และวางแผนสินทรัพย์ระยะยาว", "ดูหลักสูตร"],
  },
  tl: {
    journey: ["Pagbuo ng yaman", "Apat na yugto ng pag-unlad sa pananalapi", "Mula sa pag-aaral ng pananalapi hanggang sa pag-aayos ng mga ari-arian sa iba’t ibang bansa.",
      ["Unang hakbang", "Mga batayan ng pananalapi at pag-aayos ng sariling pera.", "Magsimula nang libre"],
      ["Para sa namumuhunang gustong umunlad", "Tumanggap ng mga senyas sa pangangalakal, pagsusuri, at balita sa pandaigdigang merkado.", "Kilalanin ang Elite"],
      ["Mula 50,000 dolyar ng US", "Magplano para sa mga ari-arian at magkaroon ng pagkakalantad sa pandaigdigang merkado nang hindi ito binabantayan araw-araw.", "Kilalanin ang Select"],
      ["Mula 1,000,000 dolyar ng US", "Ayusin at protektahan ang mga ari-arian sa iba’t ibang bansa at planuhin ang pagpapatuloy nito.", "Kilalanin ang Private"]],
    authority: ["Karanasan", "Itinataguyod mula noong 2018", "Pinagsasama ng Varejo Investidor ang pag-aaral, mga senyas sa pangangalakal, pandaigdigang merkado, at mga paraan ng pagpaplano ng ari-arian sa bawat yugto ng pananalapi.",
      ["Mahigit 4,500 senyas ang naipadala", "Sinusubaybayan ang mga transaksyon habang nagaganap mula noong 2018."],
      ["Pandaigdigang merkado", "Palitan ng salapi, sapi, mga pondong nakalista sa palitan (ETF), kripto, at mga kalakal."],
      ["Pag-aaral ayon sa antas", "Batayang pag-aaral gamit ang pamamaraang Formiga, Lobo, at Harpia."],
      ["Gabay sa pagpaplano ng ari-arian", "Select at Private para sa mga ari-arian sa iba’t ibang bansa at estratehikong pagpaplano."]],
    education: ["Batayan ng pag-aaral", "Nagsisimula sa pag-aaral ang aming pamamaraan.", "Ang Formiga, Lobo, at Harpia ang mga antas ng pag-aaral ng Varejo Investidor para maunawaan ang panganib, masuri ang pandaigdigang merkado, at makapagplano para sa pangmatagalang yaman.", "Tingnan ang programa"],
  },
  zh: {
    journey: ["财富成长之路", "财务成长的四个阶段", "从金融教育到跨境资产架构。",
      ["起步阶段", "学习金融知识、基本概念和个人财务管理。", "免费开始"],
      ["适合寻求进阶的投资者", "获取交易信号、市场分析和全球市场动态。", "了解 Elite"],
      ["5 万美元起", "制定资产配置策略，参与全球市场，无需每天盯盘。", "了解 Select"],
      ["100 万美元起", "规划跨境资产架构、资产保护与传承。", "了解 Private"]],
    authority: ["发展历程", "自 2018 年起持续建设", "Varejo Investidor 将金融教育、交易信号、全球市场和资产规划结合起来，服务于不同的财务阶段。",
      ["已发布超过 4,500 条交易信号", "自 2018 年起实时跟踪交易进展。"],
      ["全球市场", "外汇、股票、交易所交易基金（ETF）、加密资产和大宗商品。"],
      ["系统化教育", "以 Formiga、Lobo 和 Harpia 为基础的分级学习。"],
      ["资产规划支持", "Select 和 Private 提供跨境资产规划和战略指导。"]],
    education: ["教育基础", "我们的方法从学习开始。", "Formiga、Lobo 和 Harpia 是 Varejo Investidor 的学习阶段，帮助投资者理解风险、分析全球市场并进行长期资产规划。", "查看课程体系"],
  },
  ja: {
    journey: ["資産形成の道のり", "資産形成の4つのステップ", "金融の基礎を学ぶ段階から、国境を越えた資産設計まで。",
      ["最初の一歩", "金融の基礎知識と家計管理の基本を学びます。", "無料で始める"],
      ["次の段階を目指す投資家へ", "取引シグナル、分析、世界市場の動向を受け取れます。", "Eliteを見る"],
      ["5万米ドルから", "市場を毎日追わずに、資産戦略を立て、世界市場への投資を検討できます。", "Selectを見る"],
      ["100万米ドルから", "国境を越えた資産の設計・保全・承継を考えます。", "Privateを見る"]],
    authority: ["実績", "2018年から築いてきた基盤", "Varejo Investidorは、資産形成の段階に応じて、金融教育、取引シグナル、世界市場、資産設計をつなぎます。",
      ["4,500件を超えるシグナルを配信", "2018年から取引の推移をリアルタイムで記録しています。"],
      ["世界の市場", "外国為替、株式、ETF、暗号資産、コモディティ。"],
      ["段階的な金融教育", "Formiga、Lobo、Harpiaの3段階で学びます。"],
      ["資産設計をサポート", "SelectとPrivateで国際的な資産設計と戦略づくりを支援します。"]],
    education: ["学びの基礎", "私たちの方法は学びから始まります。", "Varejo InvestidorのFormiga、Lobo、Harpiaは、リスクを理解し、世界市場を読み解き、長期的な資産形成を考えるための学習段階です。", "教育プログラムを見る"],
  },
  ko: {
    journey: ["자산 형성의 여정", "재무 성장을 위한 네 단계", "금융 기초 교육부터 국제 자산 구조 설계까지.",
      ["첫걸음", "기초 금융 지식과 개인 재무 관리 방법을 배웁니다.", "무료로 시작하기"],
      ["성장을 원하는 투자자", "거래 신호와 분석, 글로벌 시장 동향을 받아 보세요.", "Elite 알아보기"],
      ["미화 5만 달러부터", "시장을 매일 지켜보지 않고도 자산 전략을 세우고 글로벌 시장에 접근할 수 있습니다.", "Select 알아보기"],
      ["미화 100만 달러부터", "국제 자산 구조를 설계하고 자산 보호와 승계를 계획합니다.", "Private 알아보기"]],
    authority: ["쌓아 온 경험", "2018년부터 구축해 온 기반", "Varejo Investidor는 재무 여정의 단계에 맞춰 교육, 거래 신호, 글로벌 시장과 자산 솔루션을 연결합니다.",
      ["거래 신호 4,500건 이상 전달", "2018년부터 거래 흐름을 실시간으로 추적해 왔습니다."],
      ["글로벌 시장", "외환, 주식, 상장지수펀드(ETF), 암호자산, 원자재."],
      ["단계별 교육", "Formiga, Lobo, Harpia 방식에 따른 금융 교육입니다."],
      ["자산 설계 지원", "Select와 Private로 국제 자산 설계와 전략 수립을 지원합니다."]],
    education: ["교육의 기초", "우리의 방법은 배움에서 시작합니다.", "Formiga, Lobo, Harpia는 Varejo Investidor의 학습 단계입니다. 투자자가 위험을 이해하고 글로벌 시장을 읽으며 장기 자산 계획을 세우도록 돕습니다.", "교육 과정 보기"],
  },
  pl: {
    journey: ["Droga do budowy majątku", "Cztery etapy rozwoju finansowego", "Od podstaw finansów po międzynarodową strukturę majątku.",
      ["Punkt wyjścia", "Edukacja finansowa, podstawowe pojęcia i porządkowanie finansów osobistych.", "Zacznij bezpłatnie"],
      ["Dla rozwijających się inwestorów", "Otrzymuj sygnały transakcyjne, analizy i informacje z rynków światowych.", "Poznaj Elite"],
      ["Od 50 000 USD", "Strategia majątkowa i dostęp do rynków światowych bez śledzenia ich każdego dnia.", "Poznaj Select"],
      ["Od 1 000 000 USD", "Międzynarodowa struktura majątku, jego ochrona i ciągłość.", "Poznaj Private"]],
    authority: ["Doświadczenie", "Budujemy tę strukturę od 2018 roku", "Varejo Investidor łączy edukację, sygnały transakcyjne, rynki światowe i rozwiązania majątkowe na różnych etapach rozwoju finansowego.",
      ["Wysłano ponad 4 500 sygnałów", "Od 2018 roku śledzimy przebieg transakcji na żywo."],
      ["Rynki światowe", "Waluty, akcje, fundusze ETF, kryptoaktywa i surowce."],
      ["Uporządkowana edukacja", "Podstawy edukacji według metody Formiga, Lobo i Harpia."],
      ["Wsparcie w planowaniu majątku", "Select i Private wspierają międzynarodowe planowanie majątku i dobór strategii."]],
    education: ["Podstawa edukacyjna", "Nasza metoda zaczyna się od edukacji.", "Formiga, Lobo i Harpia to etapy nauki w Varejo Investidor. Pomagają zrozumieć ryzyko, analizować rynki światowe i planować majątek w długim terminie.", "Zobacz program edukacyjny"],
  },
  he: {
    journey: ["הדרך לבניית הון", "ארבעה שלבים של התפתחות פיננסית", "מהשכלה פיננסית בסיסית ועד לתכנון מבנה נכסים בינלאומי.",
      ["נקודת ההתחלה", "השכלה פיננסית, מושגי יסוד וארגון הכספים האישיים.", "התחילו בחינם"],
      ["למשקיעים שרוצים להתקדם", "קבלו איתותי מסחר, ניתוחים ועדכונים על השווקים בעולם.", "הכירו את Elite"],
      ["מ־50,000 דולר ארה״ב", "אסטרטגיית נכסים וחשיפה לשווקים בעולם בלי לעקוב אחריהם מדי יום.", "הכירו את Select"],
      ["מ־1,000,000 דולר ארה״ב", "מבנה נכסים בינלאומי, הגנה על נכסים ותכנון המשכיות.", "הכירו את Private"]],
    authority: ["ניסיון", "תשתית שנבנית מאז 2018", "Varejo Investidor מחבר בין לימוד פיננסי, איתותי מסחר, שווקים עולמיים ופתרונות לתכנון נכסים בכל שלב בדרך.",
      ["נשלחו יותר מ־4,500 איתותים", "מעקב אחר מהלך העסקאות בזמן אמת מאז 2018."],
      ["שווקים עולמיים", "מטבע חוץ, מניות, קרנות סל, נכסי קריפטו וסחורות."],
      ["למידה מובנית", "בסיס ללימוד פיננסי לפי שיטת Formiga, Lobo ו־Harpia."],
      ["ליווי בתכנון נכסים", "Select ו־Private מסייעים בתכנון נכסים בינלאומי ובבניית אסטרטגיה."]],
    education: ["יסודות הלמידה", "השיטה שלנו מתחילה בלמידה.", "Formiga, Lobo ו־Harpia הם שלבי הלימוד של Varejo Investidor. הם מסייעים למשקיעים להבין סיכונים, לנתח שווקים בעולם ולתכנן נכסים לטווח ארוך.", "לתוכנית הלימודים"],
  },
} satisfies Record<ScreenshotLocale, HomeLocaleCards>;

const journeyProducts = [
  ["Formiga", "formiga"], ["Elite", "elite"], ["Select", "select"], ["Private", "private"],
] as const;

export function getHomeLocalizedCards(locale: string, languageCard: { title: string; text: string }) {
  if (!Object.prototype.hasOwnProperty.call(translations, locale)) return undefined;
  const { journey, authority, education } = translations[locale as ScreenshotLocale];
  const [journeyEyebrow, journeyTitle, journeyText, ...cards] = journey;
  const [authorityEyebrow, authorityTitle, authorityText, signals, markets, structuredEducation, wealth] = authority;
  const [educationEyebrow, educationTitle, educationText, educationAction] = education;
  const feature = ([title, text]: Feature) => ({ title, text });
  return {
    journey: {
      eyebrow: journeyEyebrow, title: journeyTitle, text: journeyText,
      cards: cards.map(([label, goal, cta], index) => {
        const [title, href] = journeyProducts[index];
        return { title, wealth: label, goal, cta, href };
      }),
    },
    authority: {
      eyebrow: authorityEyebrow, title: authorityTitle, text: authorityText,
      cards: [feature(signals), languageCard, feature(markets), feature(structuredEducation), feature(wealth)],
    },
    education: { eyebrow: educationEyebrow, title: educationTitle, text: educationText, cta: educationAction },
  };
}
