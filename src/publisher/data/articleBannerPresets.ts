import { BRAND_BANNER_ART } from "../../data/brandBannerMedia";
import { fxproBannerSrc } from "../../data/fxproBanners";
import { fxproLinks } from "../../data/fxproLinks";
import { isSupportedLocale, type SupportedLocale } from "../../i18n/locales";
import { localizedPath } from "../../i18n/routing";
import type { ArticleBanner, ArticleBannerPreset } from "../types/banner";
import { inferChannelBannerPreset } from "../types/banner";
import { getFormigaChannelUrl, getLoboChannelUrlWithFallback } from "../../data/whatsappChannels";

const BINANCE_URL = "https://accounts.binance.com/register?ref=453580362";


/** Faixas 1324×150 alinhadas às seções da home (personagens em `/characters`). */
export const PRODUCT_STRIP_BANNER_ASSETS: Record<
  Exclude<ArticleBannerPreset, "fxpro" | "binance">,
  { image: string; alt: string }
> = {
  formiga: {
    image: BRAND_BANNER_ART.formiga,
    alt: "Canal Formiga · banner alto com botão · Varejo Investidor",
  },
  lobo: {
    image: BRAND_BANNER_ART.lobo,
    alt: "Canal Lobo · modelo A · Varejo Investidor",
  },
  elite: {
    image: BRAND_BANNER_ART.elite,
    alt: "Canal Elite Harpia · Research · Varejo Investidor",
  },
  educacao: {
    image: BRAND_BANNER_ART.educacao,
    alt: "Base educacional Formiga, Lobo e Harpia",
  },
  select: {
    image: BRAND_BANNER_ART.select,
    alt: "Select · estratégia patrimonial Varejo Investidor",
  },
  private: {
    image: BRAND_BANNER_ART.private,
    alt: "Private · estrutura patrimonial internacional",
  },
};

export const ARTICLE_BANNER_PRESETS: {
  id: ArticleBannerPreset;
  label: string;
  description: string;
}[] = [
  { id: "formiga", label: "Canal Formiga", description: "Banner alto + botão WhatsApp (componente React)" },
  { id: "lobo", label: "Canal Lobo", description: "Banner alto + botão WhatsApp (modelo A)" },
  { id: "elite", label: "Canal Elite", description: "Banner alto → página Research (/sinais)" },
  { id: "educacao", label: "Base educacional", description: "Banner modelo A → /educacao" },
  { id: "select", label: "Select", description: "Banner modelo A → /select" },
  { id: "private", label: "Private", description: "Banner modelo A → /private" },
  { id: "fxpro", label: "FxPro", description: "Banner corretora Forex (site)" },
  { id: "binance", label: "Binance", description: "Banner modelo A · conta cripto (afiliado)" },
];

function bannerLocale(language: string): SupportedLocale {
  const base = language.split("-")[0]?.toLowerCase() ?? "pt";
  return isSupportedLocale(base) ? base : "pt";
}

function fxproBannerImage(language: string): string {
  return fxproBannerSrc(language);
}

const BANNER_ALT: Record<string, Record<Exclude<ArticleBannerPreset, "fxpro"> | "fxpro", string>> = {
  pt: {
    formiga: "Canal Formiga · banner alto com botão · Varejo Investidor",
    lobo: "Canal Lobo · modelo A · Varejo Investidor",
    elite: "Canal Elite Harpia · Research · Varejo Investidor",
    educacao: "Base educacional Formiga, Lobo e Harpia",
    select: "Select · estratégia patrimonial Varejo Investidor",
    private: "Private · estrutura patrimonial internacional",
    fxpro: "FxPro · corretora Forex",
    binance: "Binance · conta cripto",
  },
  en: {
    formiga: "Formiga Channel · tall banner with button · Varejo Investidor",
    lobo: "Wolf Channel · model A · Varejo Investidor",
    elite: "Elite Harpy Channel · Research · Varejo Investidor",
    educacao: "Educational base Formiga, Lobo and Harpia",
    select: "Select · wealth strategy Varejo Investidor",
    private: "Private · international wealth structure",
    fxpro: "FxPro · Forex broker",
    binance: "Binance · crypto account",
  },
  es: {
    formiga: "Canal Formiga · banner alto con botón · Varejo Investidor",
    lobo: "Canal Lobo · modelo A · Varejo Investidor",
    elite: "Canal Elite Harpia · Research · Varejo Investidor",
    educacao: "Base educativa Formiga, Lobo y Harpia",
    select: "Select · estrategia patrimonial Varejo Investidor",
    private: "Private · estructura patrimonial internacional",
    fxpro: "FxPro · bróker Forex",
    binance: "Binance · cuenta cripto",
  },
  fr: {
    formiga: "Canal Formiga · bannière haute avec bouton · Varejo Investidor",
    lobo: "Canal Loup · modèle A · Varejo Investidor",
    elite: "Canal Elite Harpie · Research · Varejo Investidor",
    educacao: "Base éducative Formiga, Lobo et Harpia",
    select: "Select · stratégie patrimoniale Varejo Investidor",
    private: "Private · structure patrimoniale internationale",
    fxpro: "FxPro · courtier Forex",
    binance: "Binance · compte crypto",
  },
  de: {
    formiga: "Formiga-Kanal · hohes Banner mit Schaltfläche · Varejo Investidor",
    lobo: "Wolf-Kanal · Modell A · Varejo Investidor",
    elite: "Elite-Harpyie-Kanal · Research · Varejo Investidor",
    educacao: "Bildungsbasis Formiga, Lobo und Harpia",
    select: "Select · Vermögensstrategie Varejo Investidor",
    private: "Private · internationale Vermögensstruktur",
    fxpro: "FxPro · Forex-Broker",
    binance: "Binance · Krypto-Konto",
  },
  it: {
    formiga: "Canale Formiga · banner alto con pulsante · Varejo Investidor",
    lobo: "Canale Lupo · modello A · Varejo Investidor",
    elite: "Canale Elite Arpia · Research · Varejo Investidor",
    educacao: "Base educativa Formiga, Lobo e Harpia",
    select: "Select · strategia patrimoniale Varejo Investidor",
    private: "Private · struttura patrimoniale internazionale",
    fxpro: "FxPro · broker Forex",
    binance: "Binance · conto crypto",
  },
  ar: {
    formiga: "قناة فورميغا · لافتة طويلة مع زر · فاريجو إنفستيدور",
    lobo: "قناة الذئب · النموذج أ · فاريجو إنفستيدور",
    elite: "قناة النخبة هاربيا · البحث · فاريجو إنفستيدور",
    educacao: "الأساس التعليمي فورميغا ولوبو وهاربيا",
    select: "سيليكت · استراتيجية الثروة · فاريجو إنفستيدور",
    private: "برايفت · هيكل ثروة دولي",
    fxpro: "FxPro · وسيط فوركس",
    binance: "بينانس · حساب العملات المشفرة",
  },
  fa: {
    formiga: "کانال فورمیگا · بنر بلند با دکمه · واریژو اینوستیدور",
    lobo: "کانال گرگ · مدل A · واریژو اینوستیدور",
    elite: "کانال الیت هارپی · پژوهش · واریژو اینوستیدور",
    educacao: "پایه آموزشی فورمیگا، لوبو و هارپیا",
    select: "سلکت · راهبرد دارایی · واریژو اینوستیدور",
    private: "پرایوت · ساختار دارایی بین‌المللی",
    fxpro: "FxPro · کارگزار فارکس",
    binance: "بایننس · حساب رمزارز",
  },
  hi: {
    formiga: "फॉर्मिगा चैनल · बटन वाला लंबा बैनर · Varejo Investidor",
    lobo: "भेड़िया चैनल · मॉडल A · Varejo Investidor",
    elite: "एलीट हार्पी चैनल · Research · Varejo Investidor",
    educacao: "शैक्षिक आधार Formiga, Lobo और Harpia",
    select: "Select · संपत्ति रणनीति Varejo Investidor",
    private: "Private · अंतरराष्ट्रीय संपत्ति संरचना",
    fxpro: "FxPro · Forex ब्रोकर",
    binance: "Binance · क्रिप्टो खाता",
  },
  ur: {
    formiga: "فارمیگا چینل · بٹن والا لمبا بینر · Varejo Investidor",
    lobo: "بھیڑیا چینل · ماڈل A · Varejo Investidor",
    elite: "ایلیٹ ہارپی چینل · Research · Varejo Investidor",
    educacao: "تعلیمی بنیاد Formiga، Lobo اور Harpia",
    select: "Select · دولت کی حکمت عملی Varejo Investidor",
    private: "Private · بین الاقوامی دولت کا ڈھانچہ",
    fxpro: "FxPro · فاریکس بروکر",
    binance: "Binance · کرپٹو اکاؤنٹ",
  },
  bn: {
    formiga: "ফরমিগা চ্যানেল · বোতামসহ লম্বা ব্যানার · Varejo Investidor",
    lobo: "নেকড়ে চ্যানেল · মডেল A · Varejo Investidor",
    elite: "এলিট হার্পি চ্যানেল · Research · Varejo Investidor",
    educacao: "শিক্ষামূলক ভিত্তি Formiga, Lobo ও Harpia",
    select: "Select · সম্পদ কৌশল Varejo Investidor",
    private: "Private · আন্তর্জাতিক সম্পদ কাঠামো",
    fxpro: "FxPro · ফরেক্স ব্রোকার",
    binance: "Binance · ক্রিপ্টো অ্যাকাউন্ট",
  },
  tr: {
    formiga: "Formiga Kanalı · düğmeli yüksek banner · Varejo Investidor",
    lobo: "Kurt Kanalı · model A · Varejo Investidor",
    elite: "Elite Harpia Kanalı · Research · Varejo Investidor",
    educacao: "Eğitim temeli Formiga, Lobo ve Harpia",
    select: "Select · servet stratejisi Varejo Investidor",
    private: "Private · uluslararası servet yapısı",
    fxpro: "FxPro · Forex brokeri",
    binance: "Binance · kripto hesabı",
  },
  ru: {
    formiga: "Канал Formiga · высокий баннер с кнопкой · Varejo Investidor",
    lobo: "Канал Волка · модель A · Varejo Investidor",
    elite: "Канал Elite Гарпия · Research · Varejo Investidor",
    educacao: "Образовательная база Formiga, Lobo и Harpia",
    select: "Select · стратегия капитала Varejo Investidor",
    private: "Private · международная структура капитала",
    fxpro: "FxPro · форекс-брокер",
    binance: "Binance · криптосчёт",
  },
  id: {
    formiga: "Kanal Formiga · banner tinggi dengan tombol · Varejo Investidor",
    lobo: "Kanal Serigala · model A · Varejo Investidor",
    elite: "Kanal Elite Harpy · Research · Varejo Investidor",
    educacao: "Dasar pendidikan Formiga, Lobo, dan Harpia",
    select: "Select · strategi kekayaan Varejo Investidor",
    private: "Private · struktur kekayaan internasional",
    fxpro: "FxPro · broker Forex",
    binance: "Binance · akun kripto",
  },
  vi: {
    formiga: "Kênh Formiga · banner cao có nút · Varejo Investidor",
    lobo: "Kênh Sói · mẫu A · Varejo Investidor",
    elite: "Kênh Elite Harpy · Research · Varejo Investidor",
    educacao: "Nền tảng giáo dục Formiga, Lobo và Harpia",
    select: "Select · chiến lược tài sản Varejo Investidor",
    private: "Private · cấu trúc tài sản quốc tế",
    fxpro: "FxPro · nhà môi giới Forex",
    binance: "Binance · tài khoản crypto",
  },
  th: {
    formiga: "ช่อง Formiga · แบนเนอร์สูงพร้อมปุ่ม · Varejo Investidor",
    lobo: "ช่องหมาป่า · แบบ A · Varejo Investidor",
    elite: "ช่อง Elite Harpy · Research · Varejo Investidor",
    educacao: "ฐานการศึกษา Formiga, Lobo และ Harpia",
    select: "Select · กลยุทธ์ความมั่งคั่ง Varejo Investidor",
    private: "Private · โครงสร้างความมั่งคั่งระหว่างประเทศ",
    fxpro: "FxPro · โบรกเกอร์ Forex",
    binance: "Binance · บัญชีคริปโต",
  },
  tl: {
    formiga: "Kanal Formiga · mataas na banner na may button · Varejo Investidor",
    lobo: "Kanal Lobo · modelo A · Varejo Investidor",
    elite: "Kanal Elite Harpy · Research · Varejo Investidor",
    educacao: "Batayang edukasyon Formiga, Lobo at Harpia",
    select: "Select · estratehiya sa yaman Varejo Investidor",
    private: "Private · internasyonal na istruktura ng yaman",
    fxpro: "FxPro · Forex broker",
    binance: "Binance · crypto account",
  },
  zh: {
    formiga: "Formiga 频道 · 带按钮的高幅横幅 · Varejo Investidor",
    lobo: "狼频道 · 样式 A · Varejo Investidor",
    elite: "Elite Harpy 频道 · Research · Varejo Investidor",
    educacao: "教育基础 Formiga、Lobo 与 Harpia",
    select: "Select · 财富策略 Varejo Investidor",
    private: "Private · 国际财富结构",
    fxpro: "FxPro · 外汇经纪商",
    binance: "Binance · 加密账户",
  },
  ja: {
    formiga: "Formigaチャンネル · ボタン付き縦長バナー · Varejo Investidor",
    lobo: "ウルフチャンネル · モデルA · Varejo Investidor",
    elite: "Elite Harpyチャンネル · Research · Varejo Investidor",
    educacao: "教育基盤 Formiga、Lobo、Harpia",
    select: "Select · 資産戦略 Varejo Investidor",
    private: "Private · 国際的な資産構造",
    fxpro: "FxPro · FXブローカー",
    binance: "Binance · 暗号資産口座",
  },
  ko: {
    formiga: "Formiga 채널 · 버튼이 있는 높은 배너 · Varejo Investidor",
    lobo: "울프 채널 · 모델 A · Varejo Investidor",
    elite: "Elite Harpy 채널 · Research · Varejo Investidor",
    educacao: "교육 기반 Formiga, Lobo, Harpia",
    select: "Select · 자산 전략 Varejo Investidor",
    private: "Private · 국제 자산 구조",
    fxpro: "FxPro · 외환 브로커",
    binance: "Binance · 암호화폐 계정",
  },
  pl: {
    formiga: "Kanał Formiga · wysoki baner z przyciskiem · Varejo Investidor",
    lobo: "Kanał Wilka · model A · Varejo Investidor",
    elite: "Kanał Elite Harpia · Research · Varejo Investidor",
    educacao: "Baza edukacyjna Formiga, Lobo i Harpia",
    select: "Select · strategia majątkowa Varejo Investidor",
    private: "Private · międzynarodowa struktura majątku",
    fxpro: "FxPro · broker Forex",
    binance: "Binance · konto krypto",
  },
  he: {
    formiga: "ערוץ Formiga · באנר גבוה עם כפתור · Varejo Investidor",
    lobo: "ערוץ הזאב · דגם A · Varejo Investidor",
    elite: "ערוץ Elite Harpy · Research · Varejo Investidor",
    educacao: "בסיס חינוכי Formiga, Lobo ו-Harpia",
    select: "Select · אסטרטגיית הון Varejo Investidor",
    private: "Private · מבנה הון בינלאומי",
    fxpro: "FxPro · ברוקר פורקס",
    binance: "Binance · חשבון קריפטו",
  },
  uk: {
    formiga: "Канал Formiga · високий банер із кнопкою · Varejo Investidor",
    lobo: "Канал Вовка · модель A · Varejo Investidor",
    elite: "Канал Elite Гарпія · Research · Varejo Investidor",
    educacao: "Освітня база Formiga, Lobo і Harpia",
    select: "Select · стратегія капіталу Varejo Investidor",
    private: "Private · міжнародна структура капіталу",
    fxpro: "FxPro · форекс-брокер",
    binance: "Binance · крипторахунок",
  },
  ms: {
    formiga: "Saluran Formiga · sepanduk tinggi dengan butang · Varejo Investidor",
    lobo: "Saluran Serigala · model A · Varejo Investidor",
    elite: "Saluran Elite Harpy · Research · Varejo Investidor",
    educacao: "Asas pendidikan Formiga, Lobo dan Harpia",
    select: "Select · strategi kekayaan Varejo Investidor",
    private: "Private · struktur kekayaan antarabangsa",
    fxpro: "FxPro · broker Forex",
    binance: "Binance · akaun kripto",
  },
};

export function articleBannerAlt(language: string, preset: ArticleBannerPreset): string {
  const locale = bannerLocale(language);
  return BANNER_ALT[locale]?.[preset] ?? BANNER_ALT.en[preset];
}

const FORMIGA_FALLBACK = "https://whatsapp.com/channel/0029Va9J7SAAO7R8cN76Ib13";

export function resolveArticleBanner(banner: ArticleBanner, language: string): ArticleBanner {
  const preset = banner.preset ?? inferChannelBannerPreset(banner);
  if (!preset) return banner;

  const lang = language.startsWith("pt") ? "pt" : language.startsWith("es") ? "es" : language;
  const locale = bannerLocale(language);
  switch (preset) {
    case "formiga":
      return {
        ...banner,
        preset: "formiga",
        image_url: PRODUCT_STRIP_BANNER_ASSETS.formiga.image,
        alt: articleBannerAlt(language, "formiga"),
        href: getFormigaChannelUrl(lang, FORMIGA_FALLBACK),
      };
    case "lobo":
      return {
        ...banner,
        preset: "lobo",
        image_url: PRODUCT_STRIP_BANNER_ASSETS.lobo.image,
        alt: articleBannerAlt(language, "lobo"),
        href: getLoboChannelUrlWithFallback(lang),
      };
    case "elite":
      return {
        ...banner,
        preset: "elite",
        image_url: PRODUCT_STRIP_BANNER_ASSETS.elite.image,
        alt: articleBannerAlt(language, "elite"),
        href: localizedPath("/sinais", locale),
      };
    case "educacao":
      return {
        ...banner,
        preset: "educacao",
        image_url: PRODUCT_STRIP_BANNER_ASSETS.educacao.image,
        alt: articleBannerAlt(language, "educacao"),
        href: localizedPath("/educacao", locale),
      };
    case "select":
      return {
        ...banner,
        preset: "select",
        image_url: PRODUCT_STRIP_BANNER_ASSETS.select.image,
        alt: articleBannerAlt(language, "select"),
        href: localizedPath("/select", locale),
      };
    case "private":
      return {
        ...banner,
        preset: "private",
        image_url: PRODUCT_STRIP_BANNER_ASSETS.private.image,
        alt: articleBannerAlt(language, "private"),
        href: localizedPath("/private", locale),
      };
    case "fxpro":
      return {
        ...banner,
        image_url: fxproBannerImage(lang),
        alt: articleBannerAlt(language, "fxpro"),
        href: fxproLinks[lang as keyof typeof fxproLinks] ?? fxproLinks.en,
      };
    case "binance":
      return {
        ...banner,
        preset: "binance",
        image_url: BRAND_BANNER_ART.binance,
        alt: articleBannerAlt(language, "binance"),
        href: BINANCE_URL,
      };
    default:
      return banner;
  }
}

export function bannerFromPreset(
  preset: ArticleBannerPreset,
  placement: ArticleBanner["placement"] = "bottom",
): ArticleBanner {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `preset-${preset}-${Date.now()}`;
  const meta = ARTICLE_BANNER_PRESETS.find((p) => p.id === preset);
  return {
    id,
    preset,
    image_url: "",
    alt: meta?.label ?? preset,
    placement,
  };
}
