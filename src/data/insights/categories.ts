import type { Locale } from "../../i18n";
import type { InsightCategoryKey } from "./types";

const ptLabels: Record<InsightCategoryKey, string> = {
  "global-economy": "Economia global",
  "monetary-policy": "Política monetária",
  forex: "Forex",
  stocks: "Ações internacionais",
  crypto: "Criptomoedas",
  "gold-metals": "Ouro e metais",
  "oil-energy": "Petróleo e energia",
  etfs: "ETFs e fundos",
  geopolitics: "Geopolítica",
  risk: "Gestão de risco",
  wealth: "Construção patrimonial",
};

const enLabels: Record<InsightCategoryKey, string> = {
  "global-economy": "Global economy",
  "monetary-policy": "Monetary policy",
  forex: "Forex",
  stocks: "International stocks",
  crypto: "Cryptocurrencies",
  "gold-metals": "Gold and metals",
  "oil-energy": "Oil and energy",
  etfs: "ETFs and funds",
  geopolitics: "Geopolitics",
  risk: "Risk management",
  wealth: "Wealth building",
};

const esLabels: Record<InsightCategoryKey, string> = {
  "global-economy": "Economía global",
  "monetary-policy": "Política monetaria",
  forex: "Forex",
  stocks: "Acciones internacionales",
  crypto: "Criptomonedas",
  "gold-metals": "Oro y metales",
  "oil-energy": "Petróleo y energía",
  etfs: "ETFs y fondos",
  geopolitics: "Geopolítica",
  risk: "Gestión de riesgo",
  wealth: "Construcción patrimonial",
};

const labelsByLocale: Partial<Record<Locale, Record<InsightCategoryKey, string>>> = {
  pt: ptLabels,
  en: enLabels,
  es: esLabels,
  uk: { "global-economy": "Світова економіка", "monetary-policy": "Монетарна політика", forex: "Валютний ринок",
    stocks: "Міжнародні акції", crypto: "Криптоактиви", "gold-metals": "Золото й метали", "oil-energy": "Нафта й енергетика",
    etfs: "ETF та інвестиційні фонди", geopolitics: "Геополітика", risk: "Управління ризиками", wealth: "Нарощування капіталу" },
  ms: { "global-economy": "Ekonomi global", "monetary-policy": "Dasar monetari", forex: "Pertukaran asing",
    stocks: "Saham antarabangsa", crypto: "Aset kripto", "gold-metals": "Emas dan logam", "oil-energy": "Minyak dan tenaga",
    etfs: "ETF dan dana pelaburan", geopolitics: "Geopolitik", risk: "Pengurusan risiko", wealth: "Pembinaan kekayaan" },
  ur: {"global-economy": "عالمی معیشت", "monetary-policy": "زری پالیسی", "forex": "فاریکس", "stocks": "بین الاقوامی حصص", "crypto": "کرپٹو کرنسیاں", "gold-metals": "سونا اور دھاتیں", "oil-energy": "تیل اور توانائی", "etfs": "ای ٹی ایف اور فنڈز", "geopolitics": "جغرافیائی سیاست", "risk": "خطرے کا انتظام", "wealth": "دولت کی تعمیر"},
  id: {"global-economy": "Ekonomi global", "monetary-policy": "Kebijakan moneter", "forex": "Valuta asing", "stocks": "Saham internasional", "crypto": "Mata uang kripto", "gold-metals": "Emas dan logam", "oil-energy": "Minyak dan energi", "etfs": "ETF dan dana investasi", "geopolitics": "Geopolitik", "risk": "Manajemen risiko", "wealth": "Membangun kekayaan"},
  th: {"global-economy": "เศรษฐกิจโลก", "monetary-policy": "นโยบายการเงิน", "forex": "ตลาดแลกเปลี่ยนเงินตรา", "stocks": "หุ้นต่างประเทศ", "crypto": "คริปโทเคอร์เรนซี", "gold-metals": "ทองคำและโลหะ", "oil-energy": "น้ำมันและพลังงาน", "etfs": "ETF และกองทุน", "geopolitics": "ภูมิรัฐศาสตร์", "risk": "การจัดการความเสี่ยง", "wealth": "การสร้างความมั่งคั่ง"},
  vi: {"global-economy": "Kinh tế toàn cầu", "monetary-policy": "Chính sách tiền tệ", "forex": "Ngoại hối", "stocks": "Cổ phiếu quốc tế", "crypto": "Tiền mã hóa", "gold-metals": "Vàng và kim loại", "oil-energy": "Dầu mỏ và năng lượng", "etfs": "ETF và quỹ đầu tư", "geopolitics": "Địa chính trị", "risk": "Quản lý rủi ro", "wealth": "Xây dựng tài sản"},
};

export const insightCategoryKeys: InsightCategoryKey[] = [
  "global-economy",
  "monetary-policy",
  "forex",
  "stocks",
  "crypto",
  "gold-metals",
  "oil-energy",
  "etfs",
  "geopolitics",
  "risk",
  "wealth",
];

export function getCategoryLabel(locale: Locale, key: InsightCategoryKey): string {
  return labelsByLocale[locale]?.[key] ?? enLabels[key];
}

export const insightCategories: Record<Locale, Record<InsightCategoryKey, string>> = new Proxy(
  {} as Record<Locale, Record<InsightCategoryKey, string>>,
  {
    get(_target, prop: string) {
      const locale = prop as Locale;
      return Object.fromEntries(
        insightCategoryKeys.map((key) => [key, getCategoryLabel(locale, key)]),
      ) as Record<InsightCategoryKey, string>;
    },
  },
);

/** Maps legacy hub keys from early builds to the expanded taxonomy. */
export function migrateLegacyCategory(
  legacy:
    | InsightCategoryKey
    | "macro"
    | "commodities"
    | "stocks"
    | "forex"
    | "crypto"
    | "etfs"
    | "risk"
    | "wealth",
): InsightCategoryKey {
  if (legacy === "macro") return "global-economy";
  if (legacy === "commodities") return "gold-metals";
  return legacy as InsightCategoryKey;
}

// The Publisher taxonomy is distinct from the legacy Insights taxonomy. Preserve
// database IDs/slugs and use a single display alias for the records and filters.
const publisherKeys = ["central-banks", "commodities", "crypto", "global-economy", "financial-education", "investment-strategies", "geopolitics", "financial-markets"] as const;
const publisherLabels: Record<string, readonly string[]> = {
  pt: ["Bancos Centrais", "Commodities", "Criptomoedas", "Economia Global", "Educação Financeira", "Estratégias de Investimento", "Geopolítica", "Mercados Financeiros"],
  en: ["Central Banks", "Commodities", "Cryptocurrencies", "Global Economy", "Financial Education", "Investment Strategies", "Geopolitics", "Financial Markets"],
  es: ["Bancos centrales", "Materias primas", "Criptomonedas", "Economía global", "Educación financiera", "Estrategias de inversión", "Geopolítica", "Mercados financieros"],
  fr: ["Banques centrales", "Matières premières", "Cryptomonnaies", "Économie mondiale", "Éducation financière", "Stratégies d’investissement", "Géopolitique", "Marchés financiers"],
  de: ["Zentralbanken", "Rohstoffe", "Kryptowährungen", "Weltwirtschaft", "Finanzbildung", "Anlagestrategien", "Geopolitik", "Finanzmärkte"],
  it: ["Banche centrali", "Materie prime", "Criptovalute", "Economia globale", "Educazione finanziaria", "Strategie di investimento", "Geopolitica", "Mercati finanziari"],
  ar: ["البنوك المركزية", "السلع", "العملات المشفرة", "الاقتصاد العالمي", "التثقيف المالي", "استراتيجيات الاستثمار", "الجغرافيا السياسية", "الأسواق المالية"],
  fa: ["بانک‌های مرکزی", "کالاها", "رمزارزها", "اقتصاد جهانی", "آموزش مالی", "راهبردهای سرمایه‌گذاری", "ژئوپلیتیک", "بازارهای مالی"],
  hi: ["केंद्रीय बैंक", "कमोडिटी", "क्रिप्टोकरेंसी", "वैश्विक अर्थव्यवस्था", "वित्तीय शिक्षा", "निवेश रणनीतियाँ", "भू-राजनीति", "वित्तीय बाज़ार"],
  ur: ["مرکزی بینک", "اجناس", "کرپٹو کرنسیاں", "عالمی معیشت", "مالی تعلیم", "سرمایہ کاری کی حکمت عملیاں", "جغرافیائی سیاست", "مالیاتی منڈیاں"],
  bn: ["কেন্দ্রীয় ব্যাংক", "পণ্যবাজার", "ক্রিপ্টোকারেন্সি", "বিশ্ব অর্থনীতি", "আর্থিক শিক্ষা", "বিনিয়োগ কৌশল", "ভূরাজনীতি", "আর্থিক বাজার"],
  tr: ["Merkez bankaları", "Emtialar", "Kripto paralar", "Küresel ekonomi", "Finansal eğitim", "Yatırım stratejileri", "Jeopolitik", "Finansal piyasalar"],
  ru: ["Центральные банки", "Сырьевые товары", "Криптовалюты", "Мировая экономика", "Финансовая грамотность", "Инвестиционные стратегии", "Геополитика", "Финансовые рынки"],
  id: ["Bank sentral", "Komoditas", "Mata uang kripto", "Ekonomi global", "Edukasi keuangan", "Strategi investasi", "Geopolitik", "Pasar keuangan"],
  vi: ["Ngân hàng trung ương", "Hàng hóa", "Tiền mã hóa", "Kinh tế toàn cầu", "Giáo dục tài chính", "Chiến lược đầu tư", "Địa chính trị", "Thị trường tài chính"],
  th: ["ธนาคารกลาง", "สินค้าโภคภัณฑ์", "คริปโทเคอร์เรนซี", "เศรษฐกิจโลก", "ความรู้ทางการเงิน", "กลยุทธ์การลงทุน", "ภูมิรัฐศาสตร์", "ตลาดการเงิน"],
  tl: ["Mga sentral na bangko", "Mga kalakal", "Cryptocurrency", "Pandaigdigang ekonomiya", "Edukasyong pinansyal", "Mga estratehiya sa pamumuhunan", "Heopolitika", "Mga pamilihang pinansyal"],
  zh: ["中央银行", "大宗商品", "加密货币", "全球经济", "金融教育", "投资策略", "地缘政治", "金融市场"],
  ja: ["中央銀行", "商品市場", "暗号資産", "世界経済", "金融教育", "投資戦略", "地政学", "金融市場"],
  ko: ["중앙은행", "원자재", "암호화폐", "세계 경제", "금융 교육", "투자 전략", "지정학", "금융 시장"],
  pl: ["Banki centralne", "Surowce", "Kryptowaluty", "Gospodarka światowa", "Edukacja finansowa", "Strategie inwestycyjne", "Geopolityka", "Rynki finansowe"],
  he: ["בנקים מרכזיים", "סחורות", "מטבעות קריפטוגרפיים", "כלכלה עולמית", "חינוך פיננסי", "אסטרטגיות השקעה", "גאופוליטיקה", "שווקים פיננסיים"],
  uk: ["Центральні банки", "Сировинні товари", "Криптоактиви", "Світова економіка", "Фінансова освіта", "Інвестиційні стратегії", "Геополітика", "Фінансові ринки"],
  ms: ["Bank pusat", "Komoditi", "Aset kripto", "Ekonomi global", "Pendidikan kewangan", "Strategi pelaburan", "Geopolitik", "Pasaran kewangan"],
};
const publisherAliases: readonly (readonly string[])[] = [
  ["bancos-centrais", "central banks"], ["commodities", "matérias-primas", "materias primas"],
  ["criptomoedas", "cryptocurrency", "crypto"], ["economia-global", "global economy"],
  ["educacao-financeira", "financial education"], ["estrategias-de-investimento", "investment strategies"],
  ["geopolitica", "geopolitics"], ["mercados-financeiros", "financial markets"],
];
const normalize = (value: string) => value.trim().normalize("NFC").toLowerCase();
function publisherCategoryIndex(name: string): number {
  const value = normalize(name);
  return publisherKeys.findIndex((key, index) => value === key ||
    publisherAliases[index].some(alias => normalize(alias) === value) ||
    Object.values(publisherLabels).some(labels => normalize(labels[index]) === value));
}

/** Localize only recognized taxonomy; never replace a custom category with another category. */
export function localizePublisherCategory(locale: Locale, name: string): string {
  const index = publisherCategoryIndex(name);
  if (index >= 0) return (publisherLabels[locale] ?? publisherLabels.en)[index];
  const normalized = normalize(name);
  const key = insightCategoryKeys.find(key =>
    [key, ...Object.values(labelsByLocale).map(labels => labels?.[key] ?? "")].some(label => normalize(label) === normalized));
  return key ? getCategoryLabel(locale, key) : name;
}

/** Normalize known labels to a stable identity, including localized aliases. */
export function publisherCategoryIdentity(name: string): string {
  const index = publisherCategoryIndex(name);
  if (index >= 0) return publisherKeys[index];
  const normalized = normalize(name);
  return insightCategoryKeys.find(key =>
    [key, ...Object.values(labelsByLocale).map(labels => labels?.[key] ?? "")].some(label => normalize(label) === normalized)) ?? normalized;
}
