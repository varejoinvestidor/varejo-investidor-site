import type { Locale } from "../i18n";
import { fxproBannerSrc } from "../data/fxproBanners";
import { fxproLinks } from "../data/fxproLinks";

export function ForexBrokerBannerWide({ language }: { language: Locale }) {
  if (language !== "pt" && language !== "en" && language !== "es" && language !== "fr" && language !== "hi" && language !== "ar" && language !== "tr" && language !== "id" && language !== "vi" && language !== "th" && language !== "ru" && language !== "ur" && language !== "bn" && language !== "ja" && language !== "ko") {
    return null;
  }

  const banner = { src: fxproBannerSrc(language), alt: "FxPro" };
  const ctaMap = {
    pt: { before: "ABRA SUA CONTA E ", highlight: "COMECE A NEGOCIAR", after: " AGORA.", second: "CLIQUE NO BANNER." },
    en: { before: "OPEN YOUR ACCOUNT AND ", highlight: "START TRADING", after: " NOW.", second: "CLICK THE BANNER." },
    es: { before: "ABRE TU CUENTA Y ", highlight: "EMPIEZA A NEGOCIAR", after: " AHORA.", second: "HAZ CLIC EN EL BANNER." },
    fr: { before: "OUVREZ VOTRE COMPTE ET ", highlight: "COMMENCEZ A TRADER", after: " MAINTENANT.", second: "CLIQUEZ SUR LA BANNIERE." },
    hi: { before: "अपना खाता खोलें और ", highlight: "ट्रेडिंग शुरू करें", after: "।", second: "बैनर पर क्लिक करें।" },
    ar: { before: "افتح حسابك و", highlight: "ابدأ التداول", after: " الآن.", second: "اضغط على اللافتة." },
    tr: { before: "HESABINI AC VE ", highlight: "ISLEM YAPMAYA BASLA", after: ".", second: "BANNERA TIKLA." },
    id: { before: "BUKA AKUN ANDA DAN ", highlight: "MULAI TRADING", after: " SEKARANG.", second: "KLIK BANNER." },
    vi: { before: "MO TAI KHOAN VA ", highlight: "BAT DAU GIAO DICH", after: " NGAY.", second: "NHAP VAO BANNER." },
    th: { before: "เปิดบัญชีและ", highlight: "เริ่มเทรด", after: "วันนี้", second: "คลิกที่แบนเนอร์" },
    ru: { before: "Откройте счет и ", highlight: "начните торговать", after: " сегодня.", second: "Нажмите на баннер." },
    ur: { before: "اکاؤنٹ کھولیں اور ", highlight: "ٹریڈنگ شروع کریں", after: " آج ہی۔", second: "بینر پر کلک کریں۔" },
    bn: { before: "অ্যাকাউন্ট খুলুন এবং ", highlight: "ট্রেডিং শুরু করুন", after: " আজই।", second: "ব্যানারে ক্লিক করুন।" },
    ja: { before: "口座を開設して", highlight: "取引を開始", after: "しましょう。", second: "バナーをクリックしてください。" },
    ko: { before: "계좌를 개설하고 ", highlight: "거래를 시작하세요", after: ".", second: "배너를 클릭하세요." },
  };
  const ariaMap = {
    pt: "Abrir conta Forex na FxPro",
    en: "Open a Forex account with FxPro",
    es: "Abrir una cuenta de Forex en FxPro",
    fr: "Ouvrir un compte Forex chez FxPro",
    hi: "FxPro में Forex खाता खोलें",
    ar: "افتح حساب فوركس لدى FxPro",
    tr: "FxPro'da Forex hesabı aç",
    id: "Buka akun Forex di FxPro",
    vi: "Mở tài khoản Forex tại FxPro",
    th: "เปิดบัญชี Forex กับ FxPro",
    ru: "Открыть счёт Forex в FxPro",
    ur: "FxPro میں فاریکس اکاؤنٹ کھولیں",
    bn: "FxPro-তে ফরেক্স অ্যাকাউন্ট খুলুন",
    ja: "FxProでFX口座を開設する",
    ko: "FxPro에서 Forex 계좌 개설",
  };
  const cta = ctaMap[language as keyof typeof ctaMap] ?? ctaMap.en;
  const ariaLabel = ariaMap[language as keyof typeof ariaMap] ?? ariaMap.en;

  return (
    <section className="px-5 py-10 md:px-8 md:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 text-center">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-ink md:text-base">
            {cta.before}
            <span className="text-gold">{cta.highlight}</span>
            {cta.after}
          </p>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.22em] text-ink/[0.58]">{cta.second}</p>
        </div>
        <a
          rel="noopener"
          target="_blank"
          href={fxproLinks[language]}
          className="group block w-full max-w-[1324px] overflow-hidden rounded-xl transition duration-300 hover:-translate-y-0.5 hover:shadow-premium"
          aria-label={ariaLabel}
        >
          <img
            src={banner.src}
            alt={banner.alt}
            width="1324"
            height="150"
            loading="lazy"
            decoding="async"
            className="block h-auto w-full object-contain"
          />
        </a>
      </div>
    </section>
  );
}
