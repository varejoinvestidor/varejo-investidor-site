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

/** Localize a known taxonomy label without changing the publisher's stored filter identity. */
export function localizePublisherCategory(locale: Locale, name: string): string {
  const normalized = name.trim().toLowerCase();
  const key = insightCategoryKeys.find((key) =>
    [key, enLabels[key], ptLabels[key], esLabels[key]].some((label) => label.toLowerCase() === normalized));
  return key && labelsByLocale[locale] ? getCategoryLabel(locale, key) : name;
}
