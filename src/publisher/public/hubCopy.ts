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
