import { withEstablishedLocaleCopy, type EstablishedLocale } from "../i18n/locales";
import { isSupportedLocale, localeToHtmlLang, type SupportedLocale } from "../i18n/locales";
// Private has its own commercial parameters. Keep changes to Select isolated.
export const PRIVATE_MANAGEMENT_FEE = 0.7;
export const PRIVATE_REFERENCE_RATE = 14;
export const PRIVATE_PERFORMANCE_RATE = 30;

type TermsCopy = [title: string, minimum: string, brazil: string, international: string, or: string, management: string, annual: string, performance: string, excess: string, custody: string];
const translations: Record<SupportedLocale, TermsCopy> = withEstablishedLocaleCopy({
  pt: ["Custos e aplicação mínima", "Aplicação mínima", "Investimento no Brasil", "Investimento internacional", "ou", "Taxa de gestão", "{n} ao ano", "Participação sobre o lucro excedente", "Incide somente sobre a parcela do lucro que exceder {n} ao ano.", "O cliente escolhe a instituição financeira onde mantém os recursos. Tarifas próprias dessa instituição, quando aplicáveis, são cobradas separadamente. Rentabilidade não é garantida."],
  en: ["Fees and minimum investment", "Minimum investment", "Investment in Brazil", "International investment", "or", "Management fee", "{n} per year", "Share of excess profit", "Applies only to the portion of profit above {n} per year.", "Clients choose the financial institution that holds their assets. That institution’s own fees, if applicable, are charged separately. Returns are not guaranteed."],
  es: ["Costes e inversión mínima", "Inversión mínima", "Inversión en Brasil", "Inversión internacional", "o", "Comisión de gestión", "{n} anual", "Participación en el beneficio excedente", "Solo se aplica a la parte del beneficio que supere el {n} anual.", "El cliente elige la entidad financiera donde mantiene sus activos. Las tarifas propias de esa entidad, si se aplican, se cobran aparte. La rentabilidad no está garantizada."],
  fr: ["Frais et investissement minimum", "Investissement minimum", "Investissement au Brésil", "Investissement international", "ou", "Frais de gestion", "{n} par an", "Part du bénéfice excédentaire", "Ne s’applique qu’à la part du bénéfice au-delà de {n} par an.", "Le client choisit l’établissement financier qui détient ses actifs. Les frais propres à cet établissement, le cas échéant, sont facturés séparément. Aucun rendement n’est garanti."],
  de: ["Kosten und Mindestanlage", "Mindestanlage", "Anlage in Brasilien", "Internationale Anlage", "oder", "Verwaltungsgebühr", "{n} pro Jahr", "Beteiligung am Mehrertrag", "Gilt nur für den Gewinnanteil oberhalb von {n} pro Jahr.", "Kunden wählen das Finanzinstitut, bei dem sie ihr Vermögen halten. Etwaige eigene Gebühren dieses Instituts werden separat erhoben. Renditen sind nicht garantiert."],
  it: ["Costi e investimento minimo", "Investimento minimo", "Investimento in Brasile", "Investimento internazionale", "oppure", "Commissione di gestione", "{n} all’anno", "Partecipazione agli utili eccedenti", "Si applica solo alla quota di utile superiore al {n} annuo.", "Il cliente sceglie l’istituto finanziario presso cui detiene il patrimonio. Gli eventuali costi propri dell’istituto sono addebitati separatamente. Il rendimento non è garantito."],
  ar: ["الرسوم والحد الأدنى للاستثمار", "الحد الأدنى للاستثمار", "الاستثمار في البرازيل", "الاستثمار الدولي", "أو", "رسوم الإدارة", "{n} سنويًا", "حصة من الأرباح الزائدة", "تُحتسب فقط على الجزء من الربح الذي يتجاوز {n} سنويًا.", "يختار العميل المؤسسة المالية التي يحتفظ فيها بأصوله. وتُحصّل رسوم المؤسسة الخاصة، إن وجدت، بصورة منفصلة. العوائد غير مضمونة."],
  fa: ["هزینه‌ها و حداقل سرمایه‌گذاری", "حداقل سرمایه‌گذاری", "سرمایه‌گذاری در برزیل", "سرمایه‌گذاری بین‌المللی", "یا", "کارمزد مدیریت", "{n} در سال", "سهم از سود مازاد", "فقط به بخشی از سود که از {n} در سال بیشتر باشد تعلق می‌گیرد.", "مشتری مؤسسه مالی محل نگهداری دارایی‌ها را انتخاب می‌کند. کارمزدهای خود مؤسسه، در صورت وجود، جداگانه دریافت می‌شود. بازده تضمین نمی‌شود."],
  hi: ["शुल्क और न्यूनतम निवेश", "न्यूनतम निवेश", "ब्राज़ील में निवेश", "अंतरराष्ट्रीय निवेश", "या", "प्रबंधन शुल्क", "{n} प्रति वर्ष", "अतिरिक्त लाभ में हिस्सेदारी", "यह केवल वार्षिक {n} से अधिक के लाभ वाले हिस्से पर लागू होती है।", "ग्राहक अपनी संपत्ति रखने वाली वित्तीय संस्था चुनते हैं। उस संस्था के अपने शुल्क, यदि लागू हों, अलग से लिए जाते हैं। प्रतिफल की गारंटी नहीं है।"],
  ur: ["فیس اور کم از کم سرمایہ کاری", "کم از کم سرمایہ کاری", "برازیل میں سرمایہ کاری", "بین الاقوامی سرمایہ کاری", "یا", "انتظامی فیس", "سالانہ {n}", "اضافی منافع میں حصہ", "یہ صرف منافع کے اس حصے پر لاگو ہوتا ہے جو سالانہ {n} سے زیادہ ہو۔", "صارف اپنے اثاثے رکھنے کے لیے مالیاتی ادارہ منتخب کرتا ہے۔ اس ادارے کی اپنی فیس، اگر لاگو ہو، الگ وصول کی جاتی ہے۔ منافع کی ضمانت نہیں ہے۔"],
  bn: ["ফি ও ন্যূনতম বিনিয়োগ", "ন্যূনতম বিনিয়োগ", "ব্রাজিলে বিনিয়োগ", "আন্তর্জাতিক বিনিয়োগ", "অথবা", "ব্যবস্থাপনা ফি", "বার্ষিক {n}", "অতিরিক্ত মুনাফার অংশ", "শুধু বার্ষিক {n}-এর অতিরিক্ত মুনাফার অংশের ওপর প্রযোজ্য।", "গ্রাহক নিজেই সম্পদ রাখার আর্থিক প্রতিষ্ঠান বেছে নেন। সেই প্রতিষ্ঠানের নিজস্ব ফি প্রযোজ্য হলে আলাদাভাবে নেওয়া হয়। রিটার্নের নিশ্চয়তা নেই।"],
  tr: ["Ücretler ve asgari yatırım", "Asgari yatırım", "Brezilya’da yatırım", "Uluslararası yatırım", "veya", "Yönetim ücreti", "Yıllık {n}", "Fazla kârdan pay", "Yalnızca yıllık {n} eşiğini aşan kâr kısmına uygulanır.", "Müşteri varlıklarını tutacağı finans kuruluşunu kendisi seçer. Kuruluşun kendi ücretleri varsa ayrıca tahsil edilir. Getiri garanti edilmez."],
  ru: ["Комиссии и минимальная сумма инвестиций", "Минимальная сумма инвестиций", "Инвестиции в Бразилии", "Международные инвестиции", "или", "Комиссия за управление", "{n} годовых", "Доля от сверхприбыли", "Начисляется только на часть прибыли сверх {n} годовых.", "Клиент сам выбирает финансовую организацию, в которой хранятся его активы. Собственные комиссии этой организации взимаются отдельно, если применимо. Доходность не гарантируется."],
  id: ["Biaya dan investasi minimum", "Investasi minimum", "Investasi di Brasil", "Investasi internasional", "atau", "Biaya pengelolaan", "{n} per tahun", "Bagian dari laba di atas ambang", "Hanya berlaku untuk bagian laba yang melebihi {n} per tahun.", "Nasabah memilih lembaga keuangan tempat asetnya disimpan. Biaya lembaga tersebut, jika berlaku, ditagih secara terpisah. Imbal hasil tidak dijamin."],
  vi: ["Phí và mức đầu tư tối thiểu", "Mức đầu tư tối thiểu", "Đầu tư tại Brazil", "Đầu tư quốc tế", "hoặc", "Phí quản lý", "{n}/năm", "Phần chia trên lợi nhuận vượt ngưỡng", "Chỉ áp dụng cho phần lợi nhuận vượt {n}/năm.", "Khách hàng chọn tổ chức tài chính nắm giữ tài sản của mình. Phí riêng của tổ chức đó, nếu có, được thu riêng. Lợi nhuận không được bảo đảm."],
  th: ["ค่าธรรมเนียมและเงินลงทุนขั้นต่ำ", "เงินลงทุนขั้นต่ำ", "การลงทุนในบราซิล", "การลงทุนระหว่างประเทศ", "หรือ", "ค่าธรรมเนียมการจัดการ", "{n} ต่อปี", "ส่วนแบ่งกำไรส่วนเกิน", "คิดเฉพาะกำไรส่วนที่เกิน {n} ต่อปี", "ลูกค้าเลือกสถาบันการเงินที่เก็บรักษาสินทรัพย์เอง ค่าธรรมเนียมของสถาบันนั้นจะเรียกเก็บแยกต่างหาก (ถ้ามี) ไม่รับประกันผลตอบแทน"],
  tl: ["Mga bayarin at minimum na puhunan", "Minimum na puhunan", "Pamumuhunan sa Brazil", "Internasyonal na pamumuhunan", "o", "Bayad sa pamamahala", "{n} kada taon", "Bahagi sa sobrang kita", "Nalalapat lamang sa bahagi ng kita na lampas sa {n} kada taon.", "Ang kliyente ang pumipili ng institusyong pinansyal na hahawak ng kanilang mga asset. Hiwalay ang sariling bayarin ng institusyong iyon, kung mayroon. Hindi garantisado ang kita."],
  zh: ["费用与最低投资额", "最低投资额", "巴西境内投资", "国际投资", "或", "管理费", "每年 {n}", "超额利润分成", "仅对超过年化 {n} 的利润部分收取。", "客户自行选择保管资产的金融机构。该机构自身的费用（如适用）另行收取。不保证投资回报。"],
  ja: ["費用と最低投資額", "最低投資額", "ブラジル国内投資", "海外投資", "または", "運用管理手数料", "年率 {n}", "超過利益に対する報酬", "年率 {n} を超えた利益部分にのみ適用されます。", "資産を預ける金融機関はお客様が選択します。当該金融機関独自の手数料がある場合は別途請求されます。運用成果は保証されません。"],
  ko: ["수수료 및 최소 투자금", "최소 투자금", "브라질 내 투자", "해외 투자", "또는", "관리 수수료", "연 {n}", "초과 수익에 대한 보수", "연 {n}를 초과하는 수익 부분에만 적용됩니다.", "고객이 자산을 보관할 금융기관을 선택합니다. 해당 기관의 자체 수수료가 있는 경우 별도로 부과됩니다. 수익은 보장되지 않습니다."],
  pl: ["Opłaty i minimalna inwestycja", "Minimalna inwestycja", "Inwestycja w Brazylii", "Inwestycja międzynarodowa", "lub", "Opłata za zarządzanie", "{n} rocznie", "Udział w nadwyżce zysku", "Dotyczy wyłącznie części zysku powyżej {n} rocznie.", "Klient wybiera instytucję finansową, w której przechowuje aktywa. Własne opłaty tej instytucji, jeśli mają zastosowanie, są naliczane osobno. Zwrot z inwestycji nie jest gwarantowany."],
  he: ["עמלות וסכום השקעה מינימלי", "סכום השקעה מינימלי", "השקעה בברזיל", "השקעה בינלאומית", "או", "דמי ניהול", "{n} לשנה", "השתתפות ברווח העודף", "חלה רק על החלק של הרווח שמעל {n} לשנה.", "הלקוח בוחר את המוסד הפיננסי שבו יוחזקו נכסיו. העמלות של אותו מוסד, אם ישנן, נגבות בנפרד. התשואה אינה מובטחת."],
} satisfies Record<EstablishedLocale, TermsCopy>);

export function isPrivateTermsFaq(slug: string) {
  return slug === "patrimonio-minimo" || slug === "remuneracao";
}

export function privateTerms(locale: string) {
  const [title, minimum, brazil, international, or, management, annual, performance, excess, custody] =
    translations[isSupportedLocale(locale) ? locale : "en"];
  const lang = localeToHtmlLang(isSupportedLocale(locale) ? locale : "en");
  const number = (value: number) => new Intl.NumberFormat(lang).format(value);
  const percent = (value: number, digits = 0) => new Intl.NumberFormat(lang, {
    style: "percent",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value / 100);
  const domesticCapital = `R$ ${number(5_000_000)}`;
  const internationalCapital = `US$ ${number(1_000_000)}`;
  const summary = `${brazil}: ${domesticCapital} ${or} ${international}: ${internationalCapital}`;
  return {
    title, minimum, summary, custody, or,
    minimumSummary: `${minimum}: ${summary}`,
    minimums: [[brazil, domesticCapital], [international, internationalCapital]],
    fees: [
      [management, annual.replace("{n}", percent(PRIVATE_MANAGEMENT_FEE, 2)), ""],
      [performance, percent(PRIVATE_PERFORMANCE_RATE), excess.replace("{n}", percent(PRIVATE_REFERENCE_RATE))],
    ],
  };
}
