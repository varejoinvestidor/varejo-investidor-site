import { isSupportedLocale, type SupportedLocale } from "./locales";

function navigation(
  menuLabels: [menu: string, open: string, close: string, site: string, mobile: string, language: string, changeLanguage: string, allLanguages: string],
  sections: [social: string, levels: string, markets: string, company: string, wealth: string, platforms: string, tools: string, platformsAndTools: string],
  links: [channels: string, partners: string, events: string, inPersonEvents: string, contact: string, forex: string, compound: string, xray: string, ichimoku: string, global: string],
  levelLinks: [formiga: string, lobo: string, harpia: string],
  marketLine: string,
) {
  const [menu, open, close, site, mobile, language, changeLanguage, allLanguages] = menuLabels;
  const [social, levels, markets, company, wealth, platforms, tools, platformsAndTools] = sections;
  const [channels, partners, events, inPersonEvents, contact, forexCalculator, compoundInterestTool, portfolioXrayTool, ichimokuGuide, globalDashboard] = links;
  return {
    menu, open, close, site, mobile, language, changeLanguage, allLanguages,
    social, levels, markets, company, wealth, platforms, tools, platformsAndTools,
    channels, partners, events, inPersonEvents, contact, forexCalculator,
    compoundInterestTool, portfolioXrayTool, ichimokuGuide, globalDashboard,
    levelLinks, marketLine,
  };
}

export const sharedNavigationCopy = {
  pt: navigation(
    ["Menu", "Abrir menu", "Fechar menu", "Navegação do site", "Navegação móvel", "Idioma", "Alterar idioma", "Ver todos os idiomas"],
    ["Redes", "Níveis", "Mercados", "Empresa", "Estrutura Patrimonial", "Plataformas", "Ferramentas", "Plataformas e Ferramentas"],
    ["Canais WhatsApp", "Parcerias", "Eventos", "Eventos presenciais", "Contato", "Calculadora Forex", "Calculadora de Juros Compostos", "Raio-X da Carteira Global", "Guia Ichimoku", "Painel Global"],
    ["Nível Formiga", "Nível Lobo", "Nível Harpia"], "Forex | Cripto | Commodities | Mercados globais",
  ),
  en: navigation(
    ["Menu", "Open menu", "Close menu", "Site navigation", "Mobile navigation", "Language", "Change language", "View all languages"],
    ["Social media", "Levels", "Markets", "Company", "Wealth Structure", "Platforms", "Tools", "Platforms and Tools"],
    ["WhatsApp Channels", "Partners", "Events", "In-person events", "Contact", "Forex Calculator", "Compound Interest Calculator", "Global Portfolio X-Ray", "Ichimoku Guide", "Global Dashboard"],
    ["Ant Level", "Wolf Level", "Harpy Level"], "Forex | Crypto | Commodities | Global markets",
  ),
  es: navigation(
    ["Menú", "Abrir menú", "Cerrar menú", "Navegación del sitio", "Navegación móvil", "Idioma", "Cambiar de idioma", "Ver todos los idiomas"],
    ["Redes sociales", "Niveles", "Mercados", "Empresa", "Estructura patrimonial", "Plataformas", "Herramientas", "Plataformas y herramientas"],
    ["Canales de WhatsApp", "Socios", "Eventos", "Eventos presenciales", "Contacto", "Calculadora de divisas", "Calculadora de interés compuesto", "Radiografía de la cartera global", "Guía de Ichimoku", "Panel global"],
    ["Nivel Hormiga", "Nivel Lobo", "Nivel Harpía"], "Divisas | Criptoactivos | Materias primas | Mercados globales",
  ),
  fr: navigation(
    ["Menu", "Ouvrir le menu", "Fermer le menu", "Navigation du site", "Navigation mobile", "Langue", "Changer de langue", "Voir toutes les langues"],
    ["Réseaux sociaux", "Niveaux", "Marchés", "Entreprise", "Structure patrimoniale", "Plateformes", "Outils", "Plateformes et outils"],
    ["Canaux WhatsApp", "Partenaires", "Événements", "Événements en présentiel", "Contact", "Calculateur Forex", "Calculateur d’intérêts composés", "Analyse du portefeuille mondial", "Guide Ichimoku", "Tableau de bord mondial"],
    ["Niveau Fourmi", "Niveau Loup", "Niveau Harpie"], "Devises | Cryptoactifs | Matières premières | Marchés mondiaux",
  ),
  de: navigation(
    ["Menü", "Menü öffnen", "Menü schließen", "Seitennavigation", "Mobile Navigation", "Sprache", "Sprache ändern", "Alle Sprachen anzeigen"],
    ["Soziale Medien", "Stufen", "Märkte", "Unternehmen", "Vermögensstruktur", "Plattformen", "Werkzeuge", "Plattformen und Werkzeuge"],
    ["WhatsApp-Kanäle", "Partnerschaften", "Veranstaltungen", "Präsenzveranstaltungen", "Kontakt", "Devisenrechner", "Zinseszinsrechner", "Analyse des globalen Portfolios", "Ichimoku-Leitfaden", "Globale Marktübersicht"],
    ["Stufe Ameise", "Stufe Wolf", "Stufe Harpyie"], "Devisen | Kryptoanlagen | Rohstoffe | Globale Märkte",
  ),
  it: navigation(
    ["Menù", "Apri il menù", "Chiudi il menù", "Navigazione del sito", "Navigazione mobile", "Lingua", "Cambia lingua", "Visualizza tutte le lingue"],
    ["Social network", "Livelli", "Mercati", "Azienda", "Struttura patrimoniale", "Piattaforme", "Strumenti", "Piattaforme e strumenti"],
    ["Canali WhatsApp", "Collaborazioni", "Eventi", "Eventi in presenza", "Contatti", "Calcolatore Forex", "Calcolatore dell’interesse composto", "Analisi del portafoglio globale", "Guida a Ichimoku", "Panoramica globale"],
    ["Livello Formica", "Livello Lupo", "Livello Arpia"], "Valute | Criptoattività | Materie prime | Mercati globali",
  ),
  ar: navigation(
    ["القائمة", "فتح القائمة", "إغلاق القائمة", "التنقل في الموقع", "التنقل على الجوال", "اللغة", "تغيير اللغة", "عرض جميع اللغات"],
    ["التواصل الاجتماعي", "المستويات", "الأسواق", "الشركة", "هيكلة الثروة", "المنصات", "الأدوات", "المنصات والأدوات"],
    ["قنوات واتساب", "الشراكات", "الفعاليات", "الفعاليات الحضورية", "اتصل بنا", "حاسبة الفوركس", "حاسبة الفائدة المركبة", "تحليل المحفظة العالمية", "دليل إيشيموكو", "لوحة المؤشرات العالمية"],
    ["مستوى النملة", "مستوى الذئب", "مستوى العقاب الخطّاف"], "العملات | الأصول المشفرة | السلع | الأسواق العالمية",
  ),
  fa: navigation(
    ["منو", "باز کردن منو", "بستن منو", "ناوبری سایت", "ناوبری موبایل", "زبان", "تغییر زبان", "نمایش همهٔ زبان‌ها"],
    ["شبکه‌های اجتماعی", "سطح‌ها", "بازارها", "شرکت", "ساختار دارایی", "پلتفرم‌ها", "ابزارها", "پلتفرم‌ها و ابزارها"],
    ["کانال‌های واتس‌اپ", "همکاری‌ها", "رویدادها", "رویدادهای حضوری", "تماس با ما", "ماشین‌حساب فارکس", "ماشین‌حساب سود مرکب", "تحلیل سبد سرمایه‌گذاری جهانی", "راهنمای ایچیموکو", "داشبورد جهانی"],
    ["سطح مورچه", "سطح گرگ", "سطح عقاب هارپی"], "ارزها | رمزارزها | کالاها | بازارهای جهانی",
  ),
  hi: navigation(
    ["मेनू", "मेनू खोलें", "मेनू बंद करें", "साइट नेविगेशन", "मोबाइल नेविगेशन", "भाषा", "भाषा बदलें", "सभी भाषाएँ देखें"],
    ["सोशल मीडिया", "स्तर", "बाज़ार", "कंपनी", "संपत्ति की संरचना", "प्लैटफ़ॉर्म", "उपकरण", "प्लैटफ़ॉर्म और उपकरण"],
    ["व्हाट्सऐप चैनल", "साझेदारियाँ", "कार्यक्रम", "स्थल पर आयोजित कार्यक्रम", "संपर्क", "विदेशी मुद्रा कैलकुलेटर", "चक्रवृद्धि ब्याज कैलकुलेटर", "वैश्विक पोर्टफ़ोलियो का विश्लेषण", "इचिमोकु मार्गदर्शिका", "वैश्विक संकेतक पटल"],
    ["चींटी स्तर", "भेड़िया स्तर", "हार्पी गरुड़ स्तर"], "विदेशी मुद्रा | क्रिप्टो परिसंपत्तियाँ | जिंस | वैश्विक बाज़ार",
  ),
  ur: navigation(
    ["مینو", "مینو کھولیں", "مینو بند کریں", "ویب سائٹ کی رہنمائی", "موبائل کی رہنمائی", "زبان", "زبان بدلیں", "تمام زبانیں دیکھیں"],
    ["سماجی رابطے", "درجے", "منڈیاں", "کمپنی", "اثاثوں کی ساخت", "پلیٹ فارم", "اوزار", "پلیٹ فارم اور اوزار"],
    ["واٹس ایپ چینلز", "شراکت داریاں", "تقریبات", "بالمشافہ تقریبات", "رابطہ", "زرِ مبادلہ کیلکولیٹر", "مرکب سود کیلکولیٹر", "عالمی سرمایہ کاری پورٹ فولیو کا تجزیہ", "اچیموکو رہنما", "عالمی اشاریوں کا جائزہ"],
    ["چیونٹی کا درجہ", "بھیڑیے کا درجہ", "ہارپی عقاب کا درجہ"], "زرِ مبادلہ | کرپٹو اثاثے | اجناس | عالمی منڈیاں",
  ),
  bn: navigation(
    ["মেনু", "মেনু খুলুন", "মেনু বন্ধ করুন", "সাইটের নেভিগেশন", "মোবাইল নেভিগেশন", "ভাষা", "ভাষা পরিবর্তন করুন", "সব ভাষা দেখুন"],
    ["সামাজিক মাধ্যম", "স্তর", "বাজার", "প্রতিষ্ঠান", "সম্পদের কাঠামো", "প্ল্যাটফর্ম", "সরঞ্জাম", "প্ল্যাটফর্ম ও সরঞ্জাম"],
    ["হোয়াটসঅ্যাপ চ্যানেল", "অংশীদারিত্ব", "অনুষ্ঠান", "সশরীরে অংশগ্রহণের অনুষ্ঠান", "যোগাযোগ", "বৈদেশিক মুদ্রার ক্যালকুলেটর", "চক্রবৃদ্ধি সুদের ক্যালকুলেটর", "বৈশ্বিক পোর্টফোলিও বিশ্লেষণ", "ইচিমোকু নির্দেশিকা", "বৈশ্বিক সূচকের ড্যাশবোর্ড"],
    ["পিঁপড়া স্তর", "নেকড়ে স্তর", "হার্পি ঈগল স্তর"], "বৈদেশিক মুদ্রা | ক্রিপ্টো সম্পদ | পণ্য | বৈশ্বিক বাজার",
  ),
  tr: navigation(
    ["Menü", "Menüyü aç", "Menüyü kapat", "Site gezintisi", "Mobil gezinti", "Dil", "Dili değiştir", "Tüm dilleri göster"],
    ["Sosyal medya", "Seviyeler", "Piyasalar", "Şirket", "Varlık yapısı", "Platformlar", "Araçlar", "Platformlar ve araçlar"],
    ["WhatsApp Kanalları", "İş ortaklıkları", "Etkinlikler", "Yüz yüze etkinlikler", "İletişim", "Döviz hesaplayıcısı", "Bileşik faiz hesaplayıcısı", "Küresel portföy analizi", "Ichimoku rehberi", "Küresel gösterge paneli"],
    ["Karınca Seviyesi", "Kurt Seviyesi", "Harpi Kartalı Seviyesi"], "Döviz | Kripto varlıklar | Emtialar | Küresel piyasalar",
  ),
  ru: navigation(
    ["Меню", "Открыть меню", "Закрыть меню", "Навигация по сайту", "Мобильная навигация", "Язык", "Изменить язык", "Показать все языки"],
    ["Социальные сети", "Уровни", "Рынки", "Компания", "Структура капитала", "Платформы", "Инструменты", "Платформы и инструменты"],
    ["Каналы WhatsApp", "Партнёрство", "Мероприятия", "Очные мероприятия", "Контакты", "Калькулятор валютного рынка", "Калькулятор сложных процентов", "Анализ глобального портфеля", "Руководство по Ишимоку", "Глобальные показатели"],
    ["Уровень «Муравей»", "Уровень «Волк»", "Уровень «Гарпия»"], "Валюты | Криптоактивы | Сырьё | Мировые рынки",
  ),
  id: navigation(
    ["Menu", "Buka menu", "Tutup menu", "Navigasi situs", "Navigasi seluler", "Bahasa", "Ganti bahasa", "Lihat semua bahasa"],
    ["Media sosial", "Tingkat", "Pasar", "Perusahaan", "Struktur kekayaan", "Platform", "Alat", "Platform dan alat"],
    ["Saluran WhatsApp", "Kemitraan", "Acara", "Acara tatap muka", "Kontak", "Kalkulator valuta asing", "Kalkulator bunga majemuk", "Analisis portofolio global", "Panduan Ichimoku", "Dasbor global"],
    ["Tingkat Semut", "Tingkat Serigala", "Tingkat Elang Harpi"], "Valuta asing | Aset kripto | Komoditas | Pasar global",
  ),
  vi: navigation(
    ["Trình đơn", "Mở trình đơn", "Đóng trình đơn", "Điều hướng trang web", "Điều hướng trên thiết bị di động", "Ngôn ngữ", "Đổi ngôn ngữ", "Xem tất cả ngôn ngữ"],
    ["Mạng xã hội", "Cấp độ", "Thị trường", "Doanh nghiệp", "Cấu trúc tài sản", "Nền tảng", "Công cụ", "Nền tảng và công cụ"],
    ["Kênh WhatsApp", "Đối tác", "Sự kiện", "Sự kiện trực tiếp", "Liên hệ", "Máy tính ngoại hối", "Máy tính lãi kép", "Phân tích danh mục đầu tư toàn cầu", "Hướng dẫn Ichimoku", "Bảng chỉ số toàn cầu"],
    ["Cấp độ Kiến", "Cấp độ Sói", "Cấp độ Đại bàng Harpy"], "Ngoại hối | Tài sản mã hoá | Hàng hoá | Thị trường toàn cầu",
  ),
  th: navigation(
    ["เมนู", "เปิดเมนู", "ปิดเมนู", "เมนูนำทางเว็บไซต์", "เมนูนำทางบนมือถือ", "ภาษา", "เปลี่ยนภาษา", "ดูภาษาทั้งหมด"],
    ["สื่อสังคมออนไลน์", "ระดับ", "ตลาด", "บริษัท", "โครงสร้างทรัพย์สิน", "แพลตฟอร์ม", "เครื่องมือ", "แพลตฟอร์มและเครื่องมือ"],
    ["ช่อง WhatsApp", "ความร่วมมือ", "กิจกรรม", "กิจกรรมแบบพบหน้า", "ติดต่อ", "เครื่องคำนวณอัตราแลกเปลี่ยน", "เครื่องคำนวณดอกเบี้ยทบต้น", "วิเคราะห์พอร์ตลงทุนทั่วโลก", "คู่มืออิจิโมกุ", "แผงข้อมูลทั่วโลก"],
    ["ระดับมด", "ระดับหมาป่า", "ระดับอินทรีฮาร์ปี"], "เงินตราต่างประเทศ | สินทรัพย์คริปโต | สินค้าโภคภัณฑ์ | ตลาดโลก",
  ),
  tl: navigation(
    ["Menu", "Buksan ang menu", "Isara ang menu", "Nabigasyon ng website", "Nabigasyon sa telepono", "Wika", "Palitan ang wika", "Tingnan ang lahat ng wika"],
    ["Mga social network", "Mga antas", "Mga pamilihan", "Kompanya", "Estruktura ng yaman", "Mga plataporma", "Mga kasangkapan", "Mga plataporma at kasangkapan"],
    ["Mga channel sa WhatsApp", "Mga katuwang", "Mga kaganapan", "Mga kaganapang dinadaluhan nang personal", "Makipag-ugnayan", "Kalkulador ng palitan ng pera", "Kalkulador ng patong-patong na interes", "Pagsusuri sa pandaigdigang portfolio", "Gabay sa Ichimoku", "Pandaigdigang talaan ng mga pananda"],
    ["Antas Langgam", "Antas Lobo", "Antas Harpyang Agila"], "Palitan ng pera | Mga kriptoasset | Mga komodidad | Mga pandaigdigang pamilihan",
  ),
  zh: navigation(
    ["菜单", "打开菜单", "关闭菜单", "网站导航", "移动端导航", "语言", "更改语言", "查看所有语言"],
    ["社交媒体", "级别", "市场", "公司", "财富架构", "平台", "工具", "平台和工具"],
    ["WhatsApp 频道", "合作伙伴", "活动", "线下活动", "联系我们", "外汇计算器", "复利计算器", "全球投资组合分析", "一目均衡表指南", "全球指标面板"],
    ["蚂蚁级", "狼级", "角雕级"], "外汇 | 加密资产 | 大宗商品 | 全球市场",
  ),
  ja: navigation(
    ["メニュー", "メニューを開く", "メニューを閉じる", "サイト内ナビゲーション", "モバイル用ナビゲーション", "言語", "言語を変更", "すべての言語を表示"],
    ["SNS", "レベル", "市場", "会社", "資産の構造", "プラットフォーム", "ツール", "プラットフォームとツール"],
    ["WhatsAppチャンネル", "提携", "イベント", "対面イベント", "お問い合わせ", "外国為替計算機", "複利計算機", "グローバルポートフォリオ分析", "一目均衡表ガイド", "世界の主要指標"],
    ["アリレベル", "オオカミレベル", "オウギワシレベル"], "外国為替 | 暗号資産 | 商品 | 世界の市場",
  ),
  ko: navigation(
    ["메뉴", "메뉴 열기", "메뉴 닫기", "사이트 탐색", "모바일 탐색", "언어", "언어 변경", "모든 언어 보기"],
    ["소셜 미디어", "단계", "시장", "회사", "자산 구조", "플랫폼", "도구", "플랫폼 및 도구"],
    ["왓츠앱 채널", "제휴", "행사", "현장 행사", "문의", "외환 계산기", "복리 계산기", "글로벌 포트폴리오 분석", "일목균형표 안내", "글로벌 지표 대시보드"],
    ["개미 단계", "늑대 단계", "부채머리수리 단계"], "외환 | 암호화폐 | 원자재 | 글로벌 시장",
  ),
  pl: navigation(
    ["Menu", "Otwórz menu", "Zamknij menu", "Nawigacja witryny", "Nawigacja mobilna", "Język", "Zmień język", "Zobacz wszystkie języki"],
    ["Media społecznościowe", "Poziomy", "Rynki", "Firma", "Struktura majątku", "Platformy", "Narzędzia", "Platformy i narzędzia"],
    ["Kanały WhatsApp", "Współpraca", "Wydarzenia", "Wydarzenia stacjonarne", "Kontakt", "Kalkulator walutowy", "Kalkulator procentu składanego", "Analiza globalnego portfela", "Przewodnik po Ichimoku", "Globalny pulpit wskaźników"],
    ["Poziom Mrówka", "Poziom Wilk", "Poziom Harpia"], "Waluty | Kryptoaktywa | Surowce | Rynki światowe",
  ),
  uk: navigation(
    ["Меню", "Відкрити меню", "Закрити меню", "Навігація сайтом", "Мобільна навігація", "Мова", "Змінити мову", "Усі мови"],
    ["Соціальні мережі", "Рівні", "Ринки", "Компанія", "Структура капіталу", "Платформи", "Інструменти", "Платформи та інструменти"],
    ["Канали WhatsApp", "Партнерство", "Події", "Офлайн-події", "Контакти", "Калькулятор Форекс", "Калькулятор складних відсотків", "Аналіз глобального портфеля", "Посібник з Ichimoku", "Глобальна панель"],
    ["Рівень «Мураха»", "Рівень «Вовк»", "Рівень «Гарпія»"], "Форекс | Криптоактиви | Сировина | Світові ринки",
  ),
  ms: navigation(
    ["Menu", "Buka menu", "Tutup menu", "Navigasi laman web", "Navigasi mudah alih", "Bahasa", "Tukar bahasa", "Lihat semua bahasa"],
    ["Media sosial", "Peringkat", "Pasaran", "Syarikat", "Struktur kekayaan", "Platform", "Alat", "Platform dan alat"],
    ["Saluran WhatsApp", "Rakan kongsi", "Acara", "Acara bersemuka", "Hubungi kami", "Kalkulator Forex", "Kalkulator faedah kompaun", "Analisis portfolio global", "Panduan Ichimoku", "Papan pemuka global"],
    ["Peringkat Semut", "Peringkat Serigala", "Peringkat Harpia"], "Forex | Kripto | Komoditi | Pasaran global",
  ),
  he: navigation(
    ["תפריט", "פתיחת תפריט", "סגירת תפריט", "ניווט באתר", "ניווט בנייד", "שפה", "שינוי שפה", "הצגת כל השפות"],
    ["רשתות חברתיות", "רמות", "שווקים", "החברה", "מבנה ההון", "פלטפורמות", "כלים", "פלטפורמות וכלים"],
    ["ערוצי ווטסאפ", "שותפויות", "אירועים", "אירועים פנים אל פנים", "צור קשר", "מחשבון מט״ח", "מחשבון ריבית דריבית", "ניתוח תיק ההשקעות הגלובלי", "מדריך איצ׳ימוקו", "לוח מחוונים עולמי"],
    ["רמת נמלה", "רמת זאב", "רמת עיט הרפיה"], "מט״ח | נכסי קריפטו | סחורות | שווקים גלובליים",
  ),
} satisfies Record<SupportedLocale, ReturnType<typeof navigation>>;

export function getSharedNavigationCopy(locale: string) {
  return sharedNavigationCopy[isSupportedLocale(locale) ? locale : "en"];
}

export const researchNavLabel = {
  pt: "Análise de mercado",
  en: "Research",
  es: "Análisis de mercado",
  fr: "Analyse de marché",
  de: "Marktanalysen",
  it: "Analisi di mercato",
  ar: "تحليل الأسواق",
  fa: "تحلیل بازار",
  hi: "बाज़ार विश्लेषण",
  ur: "مارکیٹ کا تجزیہ",
  bn: "বাজার বিশ্লেষণ",
  tr: "Piyasa analizi",
  ru: "Анализ рынков",
  id: "Analisis pasar",
  vi: "Phân tích thị trường",
  th: "บทวิเคราะห์ตลาด",
  tl: "Pagsusuri ng merkado",
  zh: "市场研究",
  ja: "市場分析",
  ko: "시장 분석",
  pl: "Analizy rynkowe",
  uk: "Аналіз ринків",
  ms: "Analisis pasaran",
  he: "ניתוח שווקים",
} satisfies Record<SupportedLocale, string>;

export const localizedHomeLabel: Partial<Record<SupportedLocale, string>> = {
  uk: "Головна",
  ms: "Laman utama",
  pt: "Início", it: "Inizio", tl: "Pangunahing pahina",
};

export const footerEditorialCopy: Partial<Record<SupportedLocale, {
  description?: string;
  support?: [title: string, button: string];
  disclaimer?: [title: string, text?: string];
}>> = {
  uk: {
    description: "Глобальна платформа для фінансової освіти, аналізу ринків і планування для роздрібних інвесторів.",
    support: ["Підтримка Varejo Investidor", "Зв’язатися з підтримкою"],
    disclaimer: ["Попередження про ризики", "Матеріали мають освітній та інформаційний характер. Вони не є персональною інвестиційною рекомендацією чи гарантією результату. Торгівля на фінансових ринках пов’язана з ризиком збитків."],
  },
  ms: {
    description: "Platform global untuk pendidikan kewangan, analisis pasaran dan perancangan pelabur runcit.",
    support: ["Sokongan Varejo Investidor", "Hubungi khidmat sokongan"],
    disclaimer: ["Amaran risiko", "Kandungan ini disediakan untuk tujuan pendidikan dan maklumat. Ia bukan nasihat pelaburan peribadi atau jaminan hasil. Dagangan di pasaran kewangan melibatkan risiko kerugian."],
  },
  pt: { disclaimer: ["Aviso de risco"] },
  es: { disclaimer: ["Aviso de riesgo"] },
  de: { support: ["Kundendienst von Varejo Investidor", "Kundendienst kontaktieren"] },
  it: { disclaimer: ["Avvertenza sui rischi"] },
  id: { disclaimer: ["Peringatan risiko"] },
  tl: { support: ["Suporta ng Varejo Investidor", "Makipag-ugnayan sa suporta"], disclaimer: ["Babala sa panganib"] },
  fa: {
    description: "پلتفرمی جهانی برای آموزش، ارائهٔ سیگنال، تحلیل بازار و برنامه‌ریزی راهبردی سرمایه‌گذاران خرد.",
    support: ["پشتیبانی Varejo Investidor", "تماس با پشتیبانی"],
    disclaimer: ["هشدار ریسک", "محتوای Varejo Investidor فقط برای آموزش و اطلاع‌رسانی ارائه می‌شود. تحلیل‌ها، سیگنال‌ها، مثال‌ها، دوره‌های راهنمایی و خدمات مشاوره‌ای، توصیه یا مشاورهٔ مالی شخصی، وعدهٔ سود یا تضمین نتیجه نیستند. معامله در بازار ارز، رمزارزها، کالاها، شاخص‌ها و دیگر بازارها با ریسک همراه است و ممکن است زیان به دنبال داشته باشد. مسئولیت تصمیم‌های مالی بر عهدهٔ هر کاربر است و پیش از معامله یا سرمایه‌گذاری باید شرایط، اهداف و توان تحمل ریسک خود را ارزیابی کند."],
  },
  zh: {
    description: "面向个人投资者的全球平台，提供金融教育、交易信号、市场分析和策略规划。",
    support: ["Varejo Investidor 客户支持", "联系支持团队"],
    disclaimer: ["风险提示", "Varejo Investidor 的内容仅供教育和参考。所提供的分析、交易信号、示例、指导、咨询服务和资料均不构成个性化投资建议、个人财务咨询、收益承诺或结果保证。外汇、加密资产、大宗商品、指数及其他市场的交易存在风险，可能产生亏损。用户应对自己的财务决策负责，在交易或投资前评估自身情况、目标和风险承受能力。"],
  },
};
