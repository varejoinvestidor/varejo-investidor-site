import type { Locale } from "../../i18n";
import { insightsHero } from "../../data/insightsContent";
import { portalCopy } from "../portal/copy";

export type PublisherHubCopy = {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  empty: string;
  featured: string;
  loadMore: string;
  categories: string;
  all: string;
  moreArticles: string;
  editorial: string;
  readingMinute: string;
};

const UI: Record<string, Omit<PublisherHubCopy, "title" | "subtitle">> = {
  pt: {
    categories: "Categorias",
    all: "Todos",
    moreArticles: "Mais artigos",
    editorial: "Editorial",
    readingMinute: "min de leitura",
    searchPlaceholder: "Buscar artigos…",
    empty: "Nenhum artigo publicado neste idioma. Volte em breve ou acompanhe pelo WhatsApp.",
    featured: "Destaque",
    loadMore: "Carregar mais",
  },
  en: {
    categories: "Categories",
    all: "All",
    moreArticles: "More articles",
    editorial: "Editorial",
    readingMinute: "min read",
    searchPlaceholder: "Search articles…",
    empty: "No published articles in this language yet.",
    featured: "Featured",
    loadMore: "Load more",
  },
  es: {
    categories: "Categorías",
    all: "Todos",
    moreArticles: "Más artículos",
    editorial: "Editorial",
    readingMinute: "min de lectura",
    searchPlaceholder: "Buscar artículos…",
    empty: "Aún no hay artículos publicados en este idioma.",
    featured: "Destacado",
    loadMore: "Cargar más",
  },
  uk: {
    categories: "Категорії", all: "Усі", moreArticles: "Більше статей", editorial: "Редакція",
    readingMinute: "хв читання", searchPlaceholder: "Шукати статті…",
    empty: "Українською ще немає опублікованих статей.", featured: "Вибране", loadMore: "Показати більше",
  },
  ms: {
    categories: "Kategori", all: "Semua", moreArticles: "Artikel lain", editorial: "Editorial",
    readingMinute: "min bacaan", searchPlaceholder: "Cari artikel…",
    empty: "Belum ada artikel yang diterbitkan dalam bahasa Melayu.", featured: "Pilihan", loadMore: "Muatkan lagi",
  },
  ur: {
    categories: "زمرے",
    all: "تمام",
    moreArticles: "مزید مضامین",
    editorial: "اداریہ",
    readingMinute: "منٹ کی پڑھائی",
    searchPlaceholder: "مضامین تلاش کریں…",
    empty: "اس زبان میں ابھی کوئی مضمون شائع نہیں ہوا۔",
    featured: "نمایاں",
    loadMore: "مزید لوڈ کریں",
  },
  id: {
    categories: "Kategori",
    all: "Semua",
    moreArticles: "Artikel lainnya",
    editorial: "Editorial",
    readingMinute: "menit baca",
    searchPlaceholder: "Cari artikel…",
    empty: "Belum ada artikel terbit dalam bahasa ini.",
    featured: "Pilihan",
    loadMore: "Muat lagi",
  },
  th: {
    categories: "หมวดหมู่",
    all: "ทั้งหมด",
    moreArticles: "บทความเพิ่มเติม",
    editorial: "บทบรรณาธิการ",
    readingMinute: "นาทีในการอ่าน",
    searchPlaceholder: "ค้นหาบทความ…",
    empty: "ยังไม่มีบทความเผยแพร่ในภาษานี้",
    featured: "บทความเด่น",
    loadMore: "โหลดเพิ่ม",
  },
  vi: {
    categories: "Danh mục",
    all: "Tất cả",
    moreArticles: "Thêm bài viết",
    editorial: "Ban biên tập",
    readingMinute: "phút đọc",
    searchPlaceholder: "Tìm bài viết…",
    empty: "Chưa có bài viết nào bằng ngôn ngữ này.",
    featured: "Nổi bật",
    loadMore: "Tải thêm",
  },
  fr: {
    categories: "Catégories",
    editorial: "Éditorial",
    readingMinute: "min de lecture",
    searchPlaceholder: "Rechercher des articles…",
    empty: "Aucun article publié dans cette langue pour le moment.",
    featured: "À la une",
    loadMore: "Charger plus",
    moreArticles: "Plus d’articles",
    all: "Tous",
  },
  de: {
    categories: "Kategorien",
    editorial: "Redaktion",
    readingMinute: "Min. Lesezeit",
    searchPlaceholder: "Artikel suchen…",
    empty: "In dieser Sprache sind noch keine Artikel veröffentlicht.",
    featured: "Hervorgehoben",
    loadMore: "Mehr laden",
    moreArticles: "Weitere Artikel",
    all: "Alle",
  },
  it: {
    categories: "Categorie",
    editorial: "Editoriale",
    readingMinute: "min di lettura",
    searchPlaceholder: "Cerca articoli…",
    empty: "Non ci sono ancora articoli pubblicati in questa lingua.",
    featured: "In evidenza",
    loadMore: "Carica altri",
    moreArticles: "Altri articoli",
    all: "Tutti",
  },
  ar: {
    categories: "الفئات",
    editorial: "تحرير",
    readingMinute: "دقائق قراءة",
    searchPlaceholder: "البحث في المقالات…",
    empty: "لا توجد مقالات منشورة بهذه اللغة بعد.",
    featured: "مميز",
    loadMore: "تحميل المزيد",
    moreArticles: "المزيد من المقالات",
    all: "الكل",
  },
  fa: {
    categories: "دسته‌بندی‌ها",
    editorial: "تحریریه",
    readingMinute: "دقیقه مطالعه",
    searchPlaceholder: "جست‌وجوی مقاله‌ها…",
    empty: "هنوز مقاله‌ای به این زبان منتشر نشده است.",
    featured: "ویژه",
    loadMore: "بارگذاری بیشتر",
    moreArticles: "مقاله‌های بیشتر",
    all: "همه",
  },
  hi: {
    categories: "श्रेणियाँ",
    editorial: "संपादकीय",
    readingMinute: "मिनट पठन",
    searchPlaceholder: "लेख खोजें…",
    empty: "इस भाषा में अभी कोई लेख प्रकाशित नहीं है।",
    featured: "विशेष",
    loadMore: "और लोड करें",
    moreArticles: "और लेख",
    all: "सभी",
  },
  bn: {
    categories: "বিভাগ",
    editorial: "সম্পাদকীয়",
    readingMinute: "মিনিট পড়া",
    searchPlaceholder: "নিবন্ধ খুঁজুন…",
    empty: "এই ভাষায় এখনও কোনো নিবন্ধ প্রকাশিত হয়নি।",
    featured: "নির্বাচিত",
    loadMore: "আরও দেখুন",
    moreArticles: "আরও নিবন্ধ",
    all: "সব",
  },
  tr: {
    categories: "Kategoriler",
    editorial: "Editoryal",
    readingMinute: "dk okuma",
    searchPlaceholder: "Yazı ara…",
    empty: "Bu dilde henüz yayımlanmış yazı yok.",
    featured: "Öne çıkan",
    loadMore: "Daha fazla yükle",
    moreArticles: "Daha fazla yazı",
    all: "Tümü",
  },
  ru: {
    categories: "Категории",
    editorial: "Редакция",
    readingMinute: "мин чтения",
    searchPlaceholder: "Искать статьи…",
    empty: "На этом языке пока нет опубликованных статей.",
    featured: "Избранное",
    loadMore: "Загрузить ещё",
    moreArticles: "Ещё статьи",
    all: "Все",
  },
  tl: {
    categories: "Mga kategorya",
    editorial: "Editoryal",
    readingMinute: "min na pagbasa",
    searchPlaceholder: "Maghanap ng artikulo…",
    empty: "Wala pang nailathalang artikulo sa wikang ito.",
    featured: "Tampok",
    loadMore: "Mag-load pa",
    moreArticles: "Higit pang artikulo",
    all: "Lahat",
  },
  zh: {
    categories: "分类",
    editorial: "编辑部",
    readingMinute: "分钟阅读",
    searchPlaceholder: "搜索文章…",
    empty: "该语言尚无已发布文章。",
    featured: "精选",
    loadMore: "加载更多",
    moreArticles: "更多文章",
    all: "全部",
  },
  ja: {
    categories: "カテゴリー",
    editorial: "編集部",
    readingMinute: "分で読めます",
    searchPlaceholder: "記事を検索…",
    empty: "この言語の公開記事はまだありません。",
    featured: "注目",
    loadMore: "さらに読み込む",
    moreArticles: "ほかの記事",
    all: "すべて",
  },
  ko: {
    categories: "카테고리",
    editorial: "편집부",
    readingMinute: "분 읽기",
    searchPlaceholder: "기사 검색…",
    empty: "이 언어로 게시된 기사가 아직 없습니다.",
    featured: "주요",
    loadMore: "더 보기",
    moreArticles: "더 많은 기사",
    all: "전체",
  },
  pl: {
    categories: "Kategorie",
    editorial: "Redakcja",
    readingMinute: "min czytania",
    searchPlaceholder: "Szukaj artykułów…",
    empty: "W tym języku nie ma jeszcze opublikowanych artykułów.",
    featured: "Wyróżnione",
    loadMore: "Załaduj więcej",
    moreArticles: "Więcej artykułów",
    all: "Wszystkie",
  },
  he: {
    categories: "קטגוריות",
    editorial: "מערכת",
    readingMinute: "דקות קריאה",
    searchPlaceholder: "חיפוש מאמרים…",
    empty: "עדיין אין מאמרים שפורסמו בשפה זו.",
    featured: "נבחר",
    loadMore: "טען עוד",
    moreArticles: "עוד מאמרים",
    all: "הכל",
  },
};

const DEFAULT_UI = UI.en;

export function getPublisherHubCopy(language: string): PublisherHubCopy {
  const locale = language as Locale;
  const hero = insightsHero[locale] ?? insightsHero.en;
  const ui = UI[language] ?? DEFAULT_UI;
  if (language === "uk") return {
    title: "Статті про фінанси та інвестування",
    subtitle: "Практичні матеріали про особисті фінанси, економіку та інвестування: від першого бюджету до управління капіталом.",
    ...ui,
  };
  if (language === "ms") return {
    title: "Artikel kewangan dan pelaburan",
    subtitle: "Panduan praktikal tentang kewangan peribadi, ekonomi dan pelaburan, daripada bajet pertama hingga pengurusan modal.",
    ...ui,
  };
  return {
    title: hero.title,
    subtitle: portalCopy(language).subtitle,
    ...ui,
  };
}

export function dateLocaleForArticles(language: string): string {
  if (language === "pt") return "pt-BR";
  if (language === "en") return "en-US";
  if (language === "es") return "es-ES";
  if (language === "fr") return "fr-FR";
  if (language === "de") return "de-DE";
  if (language === "ja") return "ja-JP";
  if (language === "ko") return "ko-KR";
  if (language === "zh") return "zh-CN";
  if (language === "ar") return "ar";
  if (language === "he") return "he-IL";
  return language;
}
