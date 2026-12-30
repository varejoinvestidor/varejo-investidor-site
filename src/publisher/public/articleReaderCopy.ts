import type { SupportedLocale } from "../../i18n/locales";

// Reader chrome follows the document locale, never the browser or PT default.
const copy: Record<SupportedLocale, readonly [string, string, string, string, string, string, string, string, string]> = {
  pt: ["Artigos", "Fontes", "Compartilhar", "Navegação estrutural", "Horizontal", "Vertical", "Assistir nesta página", "Ativar som", "min de leitura"],
  en: ["Articles", "Sources", "Share", "Breadcrumb", "Widescreen", "Vertical", "Watch on this page", "Turn on sound", "min read"],
  es: ["Artículos", "Fuentes", "Compartir", "Ruta de navegación", "Horizontal", "Vertical", "Ver en esta página", "Activar sonido", "min de lectura"],
  fr: ["Articles", "Sources", "Partager", "Fil d’Ariane", "Horizontal", "Vertical", "Regarder sur cette page", "Activer le son", "min de lecture"],
  de: ["Artikel", "Quellen", "Teilen", "Brotkrümelnavigation", "Querformat", "Hochformat", "Auf dieser Seite ansehen", "Ton einschalten", "Min. Lesezeit"],
  it: ["Articoli", "Fonti", "Condividi", "Percorso di navigazione", "Orizzontale", "Verticale", "Guarda in questa pagina", "Attiva audio", "min di lettura"],
  ar: ["المقالات", "المصادر", "مشاركة", "مسار التنقل", "أفقي", "عمودي", "شاهد في هذه الصفحة", "تشغيل الصوت", "دقائق قراءة"],
  fa: ["مقاله‌ها", "منابع", "اشتراک‌گذاری", "مسیر پیمایش", "افقی", "عمودی", "تماشا در این صفحه", "فعال کردن صدا", "دقیقه مطالعه"],
  hi: ["लेख", "स्रोत", "साझा करें", "नेविगेशन मार्ग", "क्षैतिज", "ऊर्ध्वाधर", "इस पेज पर देखें", "ध्वनि चालू करें", "मिनट पठन"],
  ur: ["مضامین", "ذرائع", "شیئر کریں", "نیویگیشن کا راستہ", "افقی", "عمودی", "اس صفحے پر دیکھیں", "آواز چالو کریں", "منٹ مطالعہ"],
  bn: ["নিবন্ধ", "উৎস", "শেয়ার করুন", "নেভিগেশন পথ", "অনুভূমিক", "উল্লম্ব", "এই পৃষ্ঠায় দেখুন", "শব্দ চালু করুন", "মিনিট পড়া"],
  tr: ["Makaleler", "Kaynaklar", "Paylaş", "Gezinme yolu", "Yatay", "Dikey", "Bu sayfada izle", "Sesi aç", "dk okuma"],
  ru: ["Статьи", "Источники", "Поделиться", "Навигационная цепочка", "Горизонтально", "Вертикально", "Смотреть на этой странице", "Включить звук", "мин чтения"],
  id: ["Artikel", "Sumber", "Bagikan", "Jalur navigasi", "Horizontal", "Vertikal", "Tonton di halaman ini", "Aktifkan suara", "menit baca"],
  vi: ["Bài viết", "Nguồn", "Chia sẻ", "Đường dẫn điều hướng", "Ngang", "Dọc", "Xem trên trang này", "Bật âm thanh", "phút đọc"],
  th: ["บทความ", "แหล่งที่มา", "แชร์", "เส้นทางการนำทาง", "แนวนอน", "แนวตั้ง", "ดูบนหน้านี้", "เปิดเสียง", "นาทีในการอ่าน"],
  tl: ["Mga artikulo", "Mga sanggunian", "Ibahagi", "Landas ng nabigasyon", "Pahalang", "Patayo", "Panoorin sa pahinang ito", "I-on ang tunog", "min na pagbasa"],
  zh: ["文章", "来源", "分享", "导航路径", "横屏", "竖屏", "在此页观看", "开启声音", "分钟阅读"],
  ja: ["記事", "出典", "共有", "パンくずリスト", "横長", "縦長", "このページで視聴", "音声をオンにする", "分で読めます"],
  ko: ["기사", "출처", "공유", "탐색 경로", "가로형", "세로형", "이 페이지에서 시청", "소리 켜기", "분 읽기"],
  pl: ["Artykuły", "Źródła", "Udostępnij", "Ścieżka nawigacji", "Poziomy", "Pionowy", "Obejrzyj na tej stronie", "Włącz dźwięk", "min czytania"],
  he: ["מאמרים", "מקורות", "שיתוף", "נתיב ניווט", "אופקי", "אנכי", "צפייה בדף זה", "הפעלת שמע", "דקות קריאה"],
  uk: ["Статті", "Джерела", "Поділитися", "Навігаційний шлях", "Горизонтальне", "Вертикальне", "Дивитися на цій сторінці", "Увімкнути звук", "хв читання"],
  ms: ["Artikel", "Sumber", "Kongsi", "Laluan navigasi", "Mendatar", "Menegak", "Tonton di halaman ini", "Hidupkan bunyi", "min bacaan"],
};

const editorial: Record<SupportedLocale, string> = {
  pt: "Editorial", en: "Editorial", es: "Editorial", fr: "Éditorial", de: "Redaktion",
  it: "Editoriale", ar: "التحرير", fa: "تحریریه", hi: "संपादकीय", ur: "ادارتی",
  bn: "সম্পাদকীয়", tr: "Editoryal", ru: "Редакция", id: "Editorial", vi: "Biên tập",
  th: "บทบรรณาธิการ", tl: "Editoryal", zh: "编辑部", ja: "編集部", ko: "편집부",
  pl: "Redakcja", he: "מערכת", uk: "Редакція", ms: "Editorial",
};

export function articleReaderCopy(language: string) {
  const key = language === "fil" ? "tl" : language.split("-")[0];
  const [articles, sources, share, breadcrumb, horizontal, vertical, watch, unmute, readingMinute] =
    Object.hasOwn(copy, key) ? copy[key as SupportedLocale] : copy.en;
  return { articles, sources, share, breadcrumb, readingMinute, editorial: editorial[key as SupportedLocale] ?? editorial.en, video: { horizontal, vertical, watch, unmute } };
}
