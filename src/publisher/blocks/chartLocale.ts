import { isRtlLocale, localeToHtmlLang, type SupportedLocale } from "../../i18n/locales";
import { normalizeUrlLocaleSegment } from "../../i18n/routing";

type ChartCopy = [unit: string, scroll: string, values: string];
const CHART_COPY: Record<SupportedLocale, ChartCopy> = {
  pt: ["Unidade", "Gráfico com rolagem horizontal", "Categorias e valores"],
  en: ["Unit", "Horizontally scrollable chart", "Categories and values"],
  es: ["Unidad", "Gráfico con desplazamiento horizontal", "Categorías y valores"],
  fr: ["Unité", "Graphique à défilement horizontal", "Catégories et valeurs"],
  de: ["Einheit", "Horizontal scrollbares Diagramm", "Kategorien und Werte"],
  it: ["Unità", "Grafico a scorrimento orizzontale", "Categorie e valori"],
  ar: ["الوحدة", "مخطط قابل للتمرير أفقيًا", "الفئات والقيم"],
  fa: ["واحد", "نمودار با پیمایش افقی", "دسته‌ها و مقادیر"],
  hi: ["इकाई", "क्षैतिज रूप से स्क्रॉल किया जा सकने वाला चार्ट", "श्रेणियाँ और मान"],
  ur: ["اکائی", "افقی طور پر اسکرول کیا جا سکنے والا چارٹ", "زمرے اور اقدار"],
  bn: ["একক", "অনুভূমিকভাবে স্ক্রোল করা যায় এমন চার্ট", "বিভাগ ও মান"],
  tr: ["Birim", "Yatay kaydırılabilir grafik", "Kategoriler ve değerler"],
  ru: ["Единица", "График с горизонтальной прокруткой", "Категории и значения"],
  id: ["Satuan", "Grafik yang dapat digulir secara horizontal", "Kategori dan nilai"],
  vi: ["Đơn vị", "Biểu đồ có thể cuộn ngang", "Danh mục và giá trị"],
  th: ["หน่วย", "แผนภูมิที่เลื่อนในแนวนอนได้", "หมวดหมู่และค่า"],
  tl: ["Yunit", "Tsart na maaaring i-scroll nang pahalang", "Mga kategorya at halaga"],
  zh: ["单位", "可横向滚动的图表", "类别和数值"],
  ja: ["単位", "横にスクロールできるグラフ", "カテゴリと値"],
  ko: ["단위", "가로로 스크롤할 수 있는 차트", "범주 및 값"],
  pl: ["Jednostka", "Wykres przewijany w poziomie", "Kategorie i wartości"],
  he: ["יחידה", "תרשים שניתן לגלול אופקית", "קטגוריות וערכים"],
  uk: ["Одиниця", "Графік із горизонтальним прокручуванням", "Категорії та значення"],
  ms: ["Unit", "Carta boleh ditatal secara mendatar", "Kategori dan nilai"],
};
const formatters = new Map<SupportedLocale, ReturnType<typeof createFormatters>>();
function createFormatters(locale: SupportedLocale) {
  const name = locale === "tl" ? "fil" : locale === "ar" ? "ar-u-nu-arab" : localeToHtmlLang(locale);
  return {
    number: new Intl.NumberFormat(name, { maximumFractionDigits: 8 }),
    scientific: new Intl.NumberFormat(name, { notation: "scientific", maximumFractionDigits: 8 }),
  };
}
export function articleChartLocale(language = "pt") {
  const base = language.trim().toLowerCase().split(/[-_]/, 1)[0];
  const locale = normalizeUrlLocaleSegment(base) ?? "en";
  let pair = formatters.get(locale);
  if (!pair) {
    pair = createFormatters(locale);
    formatters.set(locale, pair);
  }
  const { number, scientific } = pair;
  const [unit, scroll, values] = CHART_COPY[locale];
  return {
    unit, scroll, values, lang: locale === "tl" ? "fil" : localeToHtmlLang(locale),
    dir: isRtlLocale(locale) ? "rtl" as const : "ltr" as const,
    show(value: number, axisTick = false) {
      return (value !== 0 && Math.abs(value) < 1e-8) || (axisTick && Math.abs(value) >= 1e8)
        ? scientific.format(value) : number.format(value);
    },
  };
}
