import type { SupportedLocale } from "../i18n/locales";

// Title, level, purpose, planned content, price label, CTA, availability note.
type PrelaunchCopy = readonly [string, string, string, string, string, string, string];
export const ICHIMOKU_PRELAUNCH_COPY = {
  "pt": [
    "Domine o Ichimoku",
    "Formação Lobo · Nível 4",
    "Aprenda a interpretar as cinco linhas, a nuvem Kumo, a tendência e os níveis de invalidação em Forex, ações, criptomoedas, índices e commodities.",
    "Ebook, aulas disponíveis na área de membros, estudos de caso e exercícios de gestão de risco.",
    "Pagamento único",
    "Comprar agora",
    "Disponível em português. A compra dá acesso ao material educacional na área de membros. O indicador gratuito continua gratuito."
  ],
  "en": [
    "Master Ichimoku",
    "Lobo training · Level 4",
    "Learn to interpret the five lines, Kumo cloud, trends and invalidation levels across forex, stocks, crypto, indices and commodities.",
    "Ebook, lessons, case studies and risk-management exercises. The new edition is in preparation.",
    "Planned price",
    "Coming soon",
    "Payment is unavailable until the new edition and recordings are complete. The free indicator is not being sold."
  ],
  "es": [
    "Domina Ichimoku",
    "Formación Lobo · Nivel 4",
    "Aprende a interpretar las cinco líneas, la nube Kumo, las tendencias y los niveles de invalidación en forex, acciones, cripto, índices y materias primas.",
    "Libro digital, clases, casos prácticos y ejercicios de gestión del riesgo. La nueva edición está en preparación.",
    "Precio previsto",
    "Próximamente",
    "El pago está bloqueado hasta terminar la nueva edición y las grabaciones. El indicador gratuito no se vende."
  ],
  "fr": [
    "Maîtrisez Ichimoku",
    "Formation Lobo · Niveau 4",
    "Apprenez à lire les cinq lignes, le nuage Kumo, les tendances et les niveaux d'invalidation sur le forex, les actions, les cryptomonnaies, les indices et les matières premières.",
    "Livre numérique, cours, études de cas et exercices de gestion du risque. La nouvelle édition est en préparation.",
    "Prix prévu",
    "Bientôt disponible",
    "Le paiement est indisponible jusqu'à la finalisation de l'édition et des enregistrements. L'indicateur gratuit n'est pas vendu."
  ],
  "de": [
    "Ichimoku meistern",
    "Lobo-Ausbildung · Stufe 4",
    "Lerne, die fünf Linien, die Kumo-Wolke, Trends und Invalidierungsniveaus bei Devisen, Aktien, Kryptowährungen, Indizes und Rohstoffen zu interpretieren.",
    "E-Book, Lektionen, Fallstudien und Übungen zum Risikomanagement. Die neue Ausgabe wird vorbereitet.",
    "Geplanter Preis",
    "Demnächst verfügbar",
    "Die Zahlung ist bis zur Fertigstellung der neuen Ausgabe und Aufnahmen gesperrt. Der kostenlose Indikator wird nicht verkauft."
  ],
  "it": [
    "Padroneggia Ichimoku",
    "Formazione Lobo · Livello 4",
    "Impara a interpretare le cinque linee, la nuvola Kumo, le tendenze e i livelli di invalidazione su forex, azioni, criptovalute, indici e materie prime.",
    "Ebook, lezioni, casi pratici ed esercizi di gestione del rischio. La nuova edizione è in preparazione.",
    "Prezzo previsto",
    "Disponibile a breve",
    "Il pagamento è bloccato fino al completamento della nuova edizione e delle registrazioni. L'indicatore gratuito non è in vendita."
  ],
  "ar": [
    "أتقن إيشيموكو",
    "تدريب لوبو · المستوى الرابع",
    "تعلّم قراءة الخطوط الخمسة وسحابة كومو والاتجاه ومستويات إبطال الفرضية في الفوركس والأسهم والعملات المشفرة والمؤشرات والسلع.",
    "كتاب إلكتروني ودروس ودراسات حالة وتمارين لإدارة المخاطر. الإصدار الجديد قيد الإعداد.",
    "السعر المتوقع",
    "قريباً",
    "الدفع غير متاح حتى اكتمال الإصدار الجديد والتسجيلات. المؤشر المجاني ليس للبيع."
  ],
  "fa": [
    "تسلط بر ایچیموکو",
    "آموزش لوبو · سطح ۴",
    "خواندن پنج خط، ابر کومو، روند و سطوح ابطال فرضیه را در فارکس، سهام، رمزارزها، شاخص‌ها و کالاها بیاموزید.",
    "کتاب الکترونیکی، درس‌ها، مطالعات موردی و تمرین‌های مدیریت ریسک. نسخه جدید در دست آماده‌سازی است.",
    "قیمت پیش‌بینی‌شده",
    "به‌زودی",
    "پرداخت تا تکمیل نسخه جدید و ضبط درس‌ها غیرفعال است. اندیکاتور رایگان فروخته نمی‌شود."
  ],
  "hi": [
    "इचिमोकू में महारत",
    "लोबो प्रशिक्षण · स्तर 4",
    "फॉरेक्स, शेयर, क्रिप्टो, सूचकांक और कमोडिटी में पाँच रेखाओं, कुमो क्लाउड, रुझान और परिकल्पना अमान्य होने के स्तर का अर्थ समझें।",
    "ईबुक, पाठ, केस स्टडी और जोखिम प्रबंधन के अभ्यास। नया संस्करण तैयार किया जा रहा है।",
    "प्रस्तावित मूल्य",
    "जल्द उपलब्ध",
    "नया संस्करण और रिकॉर्डिंग पूरी होने तक भुगतान बंद है। मुफ़्त इंडिकेटर बेचा नहीं जा रहा है।"
  ],
  "ur": [
    "اچیموکو میں مہارت",
    "لوبو تربیت · سطح ۴",
    "فاریکس، حصص، کرپٹو، انڈیکس اور کموڈیٹیز میں پانچ لائنوں، کومو کلاؤڈ، رجحان اور مفروضے کو رد کرنے کی سطح سمجھیں۔",
    "ای بک، اسباق، عملی مثالیں اور خطرے کے انتظام کی مشقیں۔ نیا ایڈیشن تیار ہو رہا ہے۔",
    "متوقع قیمت",
    "جلد دستیاب",
    "نیا ایڈیشن اور ریکارڈنگ مکمل ہونے تک ادائیگی بند ہے۔ مفت انڈیکیٹر فروخت نہیں کیا جا رہا۔"
  ],
  "bn": [
    "ইচিমোকুতে দক্ষতা",
    "লোবো প্রশিক্ষণ · স্তর ৪",
    "ফরেক্স, শেয়ার, ক্রিপ্টো, সূচক ও পণ্যে পাঁচটি রেখা, কুমো ক্লাউড, প্রবণতা এবং ধারণা বাতিলের স্তর বুঝতে শিখুন।",
    "ই-বুক, পাঠ, কেস স্টাডি ও ঝুঁকি ব্যবস্থাপনার অনুশীলন। নতুন সংস্করণ প্রস্তুত হচ্ছে।",
    "প্রস্তাবিত মূল্য",
    "শীঘ্রই উপলব্ধ",
    "নতুন সংস্করণ ও রেকর্ডিং সম্পূর্ণ না হওয়া পর্যন্ত অর্থপ্রদান বন্ধ। বিনামূল্যের নির্দেশকটি বিক্রি করা হচ্ছে না।"
  ],
  "tr": [
    "Ichimoku'da Ustalaş",
    "Lobo Eğitimi · Seviye 4",
    "Forex, hisse senetleri, kripto, endeksler ve emtialarda beş çizgiyi, Kumo bulutunu, trendleri ve geçersizlik seviyelerini yorumlamayı öğrenin.",
    "E-kitap, dersler, vaka çalışmaları ve risk yönetimi alıştırmaları. Yeni baskı hazırlanıyor.",
    "Planlanan fiyat",
    "Çok yakında",
    "Yeni baskı ve kayıtlar tamamlanana kadar ödeme kapalıdır. Ücretsiz gösterge satılmamaktadır."
  ],
  "ru": [
    "Освойте Ишимоку",
    "Обучение Lobo · Уровень 4",
    "Научитесь понимать пять линий, облако Кумо, тренд и уровни отмены гипотезы на валютном рынке, акциях, криптовалютах, индексах и сырьевых товарах.",
    "Электронная книга, уроки, практические примеры и упражнения по управлению риском. Новое издание готовится.",
    "Планируемая цена",
    "Скоро",
    "Оплата недоступна до завершения нового издания и записи уроков. Бесплатный индикатор не продаётся."
  ],
  "id": [
    "Kuasai Ichimoku",
    "Pelatihan Lobo · Tingkat 4",
    "Pelajari cara membaca lima garis, awan Kumo, tren dan tingkat invalidasi pada forex, saham, kripto, indeks dan komoditas.",
    "Ebook, pelajaran, studi kasus dan latihan manajemen risiko. Edisi baru sedang disiapkan.",
    "Harga rencana",
    "Segera hadir",
    "Pembayaran ditutup sampai edisi baru dan perekaman selesai. Indikator gratis tidak dijual."
  ],
  "vi": [
    "Làm chủ Ichimoku",
    "Đào tạo Lobo · Cấp độ 4",
    "Học cách đọc năm đường, mây Kumo, xu hướng và mức vô hiệu hóa giả thuyết trên ngoại hối, cổ phiếu, tiền mã hóa, chỉ số và hàng hóa.",
    "Sách điện tử, bài học, tình huống thực tế và bài tập quản trị rủi ro. Phiên bản mới đang được chuẩn bị.",
    "Giá dự kiến",
    "Sắp ra mắt",
    "Thanh toán bị khóa cho đến khi hoàn tất phiên bản mới và ghi hình. Chỉ báo miễn phí không được bán."
  ],
  "th": [
    "เชี่ยวชาญอิชิโมกุ",
    "หลักสูตร Lobo · ระดับ 4",
    "เรียนรู้การอ่านเส้นทั้งห้า เมฆคุโมะ แนวโน้ม และระดับที่สมมติฐานใช้ไม่ได้ ในฟอเร็กซ์ หุ้น คริปโต ดัชนี และสินค้าโภคภัณฑ์",
    "อีบุ๊ก บทเรียน กรณีศึกษา และแบบฝึกหัดการจัดการความเสี่ยง กำลังจัดทำฉบับใหม่",
    "ราคาที่คาดไว้",
    "เร็ว ๆ นี้",
    "ยังไม่เปิดชำระเงินจนกว่าฉบับใหม่และการบันทึกจะเสร็จสิ้น ไม่ได้ขายอินดิเคเตอร์ฟรี"
  ],
  "tl": [
    "Masterin ang Ichimoku",
    "Pagsasanay Lobo · Antas 4",
    "Matutong bumasa ng limang linya, Kumo cloud, trend at antas ng pagpapawalang-bisa sa forex, stocks, crypto, indices at commodities.",
    "Ebook, mga aralin, case study at pagsasanay sa pamamahala ng panganib. Inihahanda ang bagong edisyon.",
    "Inaasahang presyo",
    "Malapit na",
    "Hindi pa bukas ang pagbabayad hanggang matapos ang bagong edisyon at mga recording. Hindi ibinebenta ang libreng indicator."
  ],
  "zh": [
    "掌握一目均衡表",
    "Lobo 培训 · 第 4 级",
    "学习解读五条线、云层、趋势及假设失效位置，并应用于外汇、股票、加密资产、指数和大宗商品。",
    "电子书、课程、案例研究及风险管理练习。新版正在制作中。",
    "预计价格",
    "即将推出",
    "新版和课程录制完成前不开放付款。免费指标本身不出售。"
  ],
  "ja": [
    "一目均衡表をマスター",
    "Lobo トレーニング · レベル4",
    "5本の線、雲、トレンド、仮説が無効になる水準の読み方を、FX、株式、暗号資産、指数、商品市場で学びます。",
    "電子書籍、講座、事例研究、リスク管理の演習。新版を準備しています。",
    "予定価格",
    "近日公開",
    "新版と収録が完了するまで決済はできません。無料の指標自体を販売するものではありません。"
  ],
  "ko": [
    "일목균형표 마스터",
    "Lobo 교육 · 레벨 4",
    "외환, 주식, 암호자산, 지수 및 원자재에서 다섯 선, 구름대, 추세와 가설 무효화 수준을 읽는 법을 배웁니다.",
    "전자책, 강의, 사례 연구, 위험 관리 연습. 새 판을 준비 중입니다.",
    "예정 가격",
    "출시 예정",
    "새 판과 강의 녹화가 완료될 때까지 결제할 수 없습니다. 무료 지표 자체를 판매하지 않습니다."
  ],
  "pl": [
    "Opanuj Ichimoku",
    "Szkolenie Lobo · Poziom 4",
    "Naucz się interpretować pięć linii, chmurę Kumo, trendy i poziomy unieważnienia hipotezy na rynku forex, akcji, kryptowalut, indeksów i surowców.",
    "E-book, lekcje, studia przypadków i ćwiczenia z zarządzania ryzykiem. Nowe wydanie jest w przygotowaniu.",
    "Planowana cena",
    "Wkrótce",
    "Płatności pozostają zablokowane do ukończenia nowej edycji i nagrań. Bezpłatny wskaźnik nie jest sprzedawany."
  ],
  "he": [
    "שליטה באיצ'ימוקו",
    "הכשרת Lobo · רמה 4",
    "למדו לקרוא את חמשת הקווים, ענן קומו, המגמה והרמות המבטלות השערה במט״ח, מניות, קריפטו, מדדים וסחורות.",
    "ספר דיגיטלי, שיעורים, מקרי בוחן ותרגילי ניהול סיכון. המהדורה החדשה בהכנה.",
    "מחיר מתוכנן",
    "בקרוב",
    "התשלום חסום עד להשלמת המהדורה החדשה וההקלטות. האינדיקטור החינמי אינו למכירה."
  ],
  "uk": [
    "Опануйте Ішимоку",
    "Навчання Lobo · Рівень 4",
    "Навчіться читати п’ять ліній, хмару Кумo, тренди та рівні скасування гіпотези на валютному ринку, акціях, криптоактивах, індексах і сировині.",
    "Електронна книга, уроки, практичні приклади та вправи з управління ризиками. Нове видання готується.",
    "Запланована ціна",
    "Незабаром",
    "Оплату закрито до завершення нового видання та записів. Безплатний індикатор не продається."
  ],
  "ms": [
    "Kuasai Ichimoku",
    "Latihan Lobo · Tahap 4",
    "Pelajari cara mentafsir lima garisan, awan Kumo, trend dan tahap pembatalan hipotesis dalam forex, saham, kripto, indeks dan komoditi.",
    "E-buku, pelajaran, kajian kes dan latihan pengurusan risiko. Edisi baharu sedang disediakan.",
    "Harga dirancang",
    "Akan datang",
    "Bayaran ditutup sehingga edisi baharu dan rakaman selesai. Penunjuk percuma tidak dijual."
  ]
} as const satisfies Record<SupportedLocale, PrelaunchCopy>;

// PT is released by the owner and the active Lastlink offer is verified. All other
// locales remain fail-closed until their localized delivery and checkout are approved.
const CHECKOUT_ENABLED: Readonly<Partial<Record<SupportedLocale, true>>> = { pt: true };
export function isIchimokuCheckoutEnabled(locale: SupportedLocale): boolean {
  return CHECKOUT_ENABLED[locale] === true;
}
export function ichimokuPlannedPrice(locale: SupportedLocale): string {
  return locale === "pt" ? "R$ 79,90" : "US$ 15";
}
