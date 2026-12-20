import type { SupportedLocale } from "../i18n/locales";

const labels = {
  "pt": [
    "idiomas no site",
    "Participação indireta, sujeita a aprovação",
    "Último sinal oficial"
  ],
  "en": [
    "website languages",
    "Indirect equity, subject to approval",
    "Latest official signal"
  ],
  "es": [
    "idiomas en el sitio",
    "Participación indirecta, sujeta a aprobación",
    "Última señal oficial"
  ],
  "fr": [
    "langues sur le site",
    "Participation indirecte, sous réserve d’approbation",
    "Dernier signal officiel"
  ],
  "de": [
    "Sprachen auf der Website",
    "Indirekte Beteiligung, vorbehaltlich Genehmigung",
    "Letztes offizielles Signal"
  ],
  "it": [
    "lingue sul sito",
    "Partecipazione indiretta, soggetta ad approvazione",
    "Ultimo segnale ufficiale"
  ],
  "ar": [
    "لغة على الموقع",
    "ملكية غير مباشرة، تخضع للموافقة",
    "أحدث إشارة رسمية"
  ],
  "fa": [
    "زبان در وب‌سایت",
    "سهام غیرمستقیم، مشروط به تأیید",
    "آخرین سیگنال رسمی"
  ],
  "hi": [
    "वेबसाइट की भाषाएँ",
    "अप्रत्यक्ष हिस्सेदारी, मंज़ूरी के अधीन",
    "नवीनतम आधिकारिक सिग्नल"
  ],
  "ur": [
    "ویب سائٹ کی زبانیں",
    "بالواسطہ حصص، منظوری سے مشروط",
    "تازہ ترین سرکاری سگنل"
  ],
  "bn": [
    "ওয়েবসাইটের ভাষা",
    "পরোক্ষ মালিকানা, অনুমোদনসাপেক্ষ",
    "সর্বশেষ আনুষ্ঠানিক সংকেত"
  ],
  "tr": [
    "web sitesi dili",
    "Onaya tabi dolaylı ortaklık",
    "Son resmî sinyal"
  ],
  "ru": [
    "языка сайта",
    "Косвенное участие после одобрения",
    "Последний официальный сигнал"
  ],
  "id": [
    "bahasa di situs",
    "Kepemilikan tidak langsung, tunduk pada persetujuan",
    "Sinyal resmi terbaru"
  ],
  "vi": [
    "ngôn ngữ trên trang web",
    "Sở hữu gián tiếp, cần được phê duyệt",
    "Tín hiệu chính thức mới nhất"
  ],
  "th": [
    "ภาษาบนเว็บไซต์",
    "การถือหุ้นทางอ้อม ต้องได้รับอนุมัติ",
    "สัญญาณทางการล่าสุด"
  ],
  "tl": [
    "na wika sa website",
    "Hindi direktang pagmamay-ari, kailangang aprubahan",
    "Pinakabagong opisyal na signal"
  ],
  "zh": [
    "种网站语言",
    "间接持股，须经批准",
    "最新官方信号"
  ],
  "ja": [
    "言語に対応",
    "承認制の間接持分",
    "最新の公式シグナル"
  ],
  "ko": [
    "개 웹사이트 언어",
    "승인이 필요한 간접 지분",
    "최신 공식 시그널"
  ],
  "pl": [
    "języki witryny",
    "Udział pośredni, wymagający zatwierdzenia",
    "Ostatni oficjalny sygnał"
  ],
  "he": [
    "שפות באתר",
    "אחזקה עקיפה, בכפוף לאישור",
    "האות הרשמי האחרון"
  ],
  "uk": [
    "мови на сайті",
    "Непряма участь за умови схвалення",
    "Останній офіційний сигнал"
  ],
  "ms": [
    "bahasa di laman web",
    "Pegangan tidak langsung, tertakluk pada kelulusan",
    "Isyarat rasmi terkini"
  ]
} as const satisfies Record<SupportedLocale, readonly [string, string, string]>;

export function commercialAuditLabels(locale: string) {
  return Object.prototype.hasOwnProperty.call(labels, locale) ? labels[locale as SupportedLocale] : labels.en;
}
