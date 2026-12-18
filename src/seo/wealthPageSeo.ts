import { withEstablishedLocaleCopy, type EstablishedLocale } from "../i18n/locales";
import type { SupportedLocale } from "../i18n/locales";

export type WealthPath = "/select" | "/private";

// These summaries are independent of client-side translation and are available to link crawlers.
const summaries = withEstablishedLocaleCopy({
  pt: [
    "Exposição a mercados globais com operações automatizadas e acompanhamento profissional, sem precisar acompanhar cada operação diariamente.",
    "Estrutura patrimonial para alocação global, com acompanhamento estratégico, controle na instituição escolhida pelo cliente e relatórios mensais.",
  ],
  en: [
    "Access global markets through automated execution and professional oversight, without having to monitor trades every day.",
    "A global wealth structure with strategic oversight, monthly reporting and assets held at the financial institution you choose.",
  ],
  es: [
    "Accede a los mercados globales con operaciones automatizadas y seguimiento profesional, sin tener que vigilar cada operación a diario.",
    "Estructura patrimonial con asignación global, seguimiento estratégico, informes mensuales y activos en la institución financiera que elijas.",
  ],
  fr: [
    "Accédez aux marchés mondiaux avec une exécution automatisée et un suivi professionnel, sans avoir à surveiller chaque opération au quotidien.",
    "Une structure patrimoniale avec allocation mondiale, suivi stratégique, rapports mensuels et actifs conservés auprès de l'établissement financier de votre choix.",
  ],
  de: [
    "Zugang zu globalen Märkten mit automatisierter Handelsausführung und professioneller Begleitung, ohne täglich jede Transaktion verfolgen zu müssen.",
    "Globale Vermögensstruktur mit strategischer Begleitung, monatlichen Berichten und Verwahrung bei dem Finanzinstitut Ihrer Wahl.",
  ],
  it: [
    "Accedi ai mercati globali con esecuzione automatizzata e supervisione professionale, senza dover seguire ogni operazione ogni giorno.",
    "Struttura patrimoniale con allocazione globale, supervisione strategica, report mensili e custodia presso l'istituto finanziario di tua scelta.",
  ],
  ar: [
    "الوصول إلى الأسواق العالمية من خلال تنفيذ آلي وإشراف مهني، دون الحاجة إلى متابعة كل صفقة يوميًا.",
    "هيكل لإدارة الثروة بتوزيع عالمي للأصول، ومتابعة استراتيجية، وتقارير شهرية، وحفظ الأصول لدى المؤسسة المالية التي تختارها.",
  ],
  fa: [
    "با اجرای خودکار معاملات و نظارت حرفه‌ای به بازارهای جهانی دسترسی داشته باشید، بدون نیاز به پیگیری روزانه هر معامله.",
    "ساختاری برای تخصیص جهانی دارایی‌ها، با نظارت راهبردی، گزارش‌های ماهانه و نگهداری دارایی‌ها نزد مؤسسه مالی منتخب شما.",
  ],
  hi: [
    "स्वचालित ट्रेड निष्पादन और पेशेवर निगरानी के साथ वैश्विक बाज़ारों तक पहुँचें, बिना हर दिन हर ट्रेड पर नज़र रखे।",
    "वैश्विक परिसंपत्ति आवंटन, रणनीतिक निगरानी और मासिक रिपोर्ट के साथ एक संपत्ति ढाँचा, जिसमें परिसंपत्तियाँ आपके चुने वित्तीय संस्थान में रहती हैं।",
  ],
  ur: [
    "خودکار تجارتی عمل اور پیشہ ورانہ نگرانی کے ساتھ عالمی منڈیوں تک رسائی، ہر سودے کی روزانہ نگرانی کیے بغیر۔",
    "عالمی اثاثہ جاتی تخصیص، حکمتِ عملی کی نگرانی اور ماہانہ رپورٹوں کے ساتھ ایسا ڈھانچہ جس میں اثاثے آپ کے منتخب مالیاتی ادارے کے پاس رہتے ہیں۔",
  ],
  bn: [
    "স্বয়ংক্রিয় লেনদেন ও পেশাদার তত্ত্বাবধানে বিশ্ববাজারে প্রবেশ করুন, প্রতিদিন প্রতিটি লেনদেন নজরে রাখার প্রয়োজন ছাড়াই।",
    "বৈশ্বিক সম্পদ বণ্টন, কৌশলগত তত্ত্বাবধান ও মাসিক প্রতিবেদনসহ একটি কাঠামো, যেখানে সম্পদ থাকে আপনার পছন্দের আর্থিক প্রতিষ্ঠানে।",
  ],
  tr: [
    "Her işlemi günlük olarak izlemek zorunda kalmadan otomatik işlem yürütme ve profesyonel gözetimle küresel piyasalara erişin.",
    "Küresel varlık dağılımı, stratejik takip ve aylık raporlar sunan, varlıkların seçtiğiniz finans kuruluşunda tutulduğu bir yapı.",
  ],
  ru: [
    "Доступ к мировым рынкам с автоматическим исполнением сделок и профессиональным сопровождением, без необходимости следить за каждой сделкой ежедневно.",
    "Глобальное распределение активов, стратегическое сопровождение и ежемесячная отчётность с хранением активов в выбранной вами финансовой организации.",
  ],
  id: [
    "Akses pasar global melalui eksekusi transaksi otomatis dan pengawasan profesional, tanpa harus memantau setiap transaksi setiap hari.",
    "Struktur kekayaan dengan alokasi global, pengawasan strategis, laporan bulanan, dan aset yang disimpan di lembaga keuangan pilihan Anda.",
  ],
  vi: [
    "Tiếp cận thị trường toàn cầu với giao dịch tự động và giám sát chuyên nghiệp mà không cần theo dõi từng giao dịch hằng ngày.",
    "Cơ cấu tài sản với phân bổ toàn cầu, giám sát chiến lược, báo cáo hằng tháng và lưu ký tại tổ chức tài chính do bạn lựa chọn.",
  ],
  th: [
    "เข้าถึงตลาดทั่วโลกด้วยการดำเนินคำสั่งซื้อขายอัตโนมัติและการดูแลจากผู้เชี่ยวชาญ โดยไม่ต้องติดตามทุกคำสั่งในแต่ละวัน",
    "โครงสร้างบริหารสินทรัพย์ที่ครอบคลุมการจัดสรรทั่วโลก การติดตามเชิงกลยุทธ์ และรายงานรายเดือน โดยเก็บสินทรัพย์ไว้กับสถาบันการเงินที่คุณเลือก",
  ],
  tl: [
    "Makilahok sa mga pandaigdigang merkado sa pamamagitan ng awtomatikong transaksyon at propesyonal na pangangasiwa, nang hindi kailangang bantayan araw-araw ang bawat trade.",
    "Balangkas para sa pandaigdigang alokasyon ng mga ari-arian, may estratehikong paggabay at buwanang ulat, at nasa institusyong pinansyal na pinili mo ang mga asset.",
  ],
  zh: [
    "通过自动执行交易和专业监督参与全球市场，无需每天跟踪每笔交易。",
    "提供全球资产配置、战略跟进和每月报告，资产托管于您选择的金融机构。",
  ],
  ja: [
    "取引の自動執行と専門的なモニタリングにより、毎日個々の取引を確認することなく、世界の市場にアクセスできます。",
    "世界各地への資産配分、戦略的なサポート、月次レポートを提供し、資産はお客様が選んだ金融機関で保管します。",
  ],
  ko: [
    "자동 거래 실행과 전문가의 모니터링을 통해 매일 개별 거래를 확인하지 않고도 글로벌 시장에 접근할 수 있습니다.",
    "글로벌 자산 배분, 전략적 지원, 월간 보고서를 제공하며 자산은 고객이 선택한 금융기관에 보관합니다.",
  ],
  pl: [
    "Uzyskaj dostęp do rynków globalnych dzięki automatycznej realizacji transakcji i profesjonalnemu nadzorowi, bez konieczności codziennego śledzenia każdej transakcji.",
    "Struktura majątkowa z globalną alokacją, strategicznym wsparciem i miesięcznymi raportami, z aktywami w wybranej przez Ciebie instytucji finansowej.",
  ],
  he: [
    "גישה לשווקים גלובליים באמצעות ביצוע אוטומטי של עסקאות ומעקב מקצועי, בלי צורך לעקוב אחר כל עסקה מדי יום.",
    "מבנה לניהול הון עם הקצאה גלובלית, ליווי אסטרטגי ודוחות חודשיים, כשהנכסים מוחזקים במוסד הפיננסי לבחירתכם.",
  ],
} satisfies Record<EstablishedLocale, readonly [string, string]>);

export function wealthPageSeo(path: string, locale: SupportedLocale) {
  if (path !== "/select" && path !== "/private") return null;
  const select = path === "/select";
  return {
    title: select ? "Varejo Investidor Select" : "Varejo Investidor Private",
    description: summaries[locale][select ? 0 : 1],
  };
}
