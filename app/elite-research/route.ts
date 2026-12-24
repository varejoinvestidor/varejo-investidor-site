// Public read-only research dashboard; no private operations are exposed. Existing public routes remain unchanged.
export const dynamic = "force-dynamic";

const localeMessages: Record<string, {title: string; nojs: string}> = {
  "pt": {
    "title": "Painel de resultados",
    "nojs": "Ative o JavaScript para visualizar o painel."
  },
  "en": {
    "title": "Results dashboard",
    "nojs": "Enable JavaScript to view the dashboard."
  },
  "es": {
    "title": "Panel de resultados",
    "nojs": "Activa JavaScript para ver el panel."
  },
  "fr": {
    "title": "Tableau de bord des résultats",
    "nojs": "Activez JavaScript pour afficher le tableau de bord."
  },
  "de": {
    "title": "Ergebnisübersicht",
    "nojs": "Aktivieren Sie JavaScript, um die Übersicht anzuzeigen."
  },
  "it": {
    "title": "Quadro dei risultati",
    "nojs": "Attiva JavaScript per visualizzare il pannello."
  },
  "ar": {
    "title": "لوحة النتائج",
    "nojs": "فعّل JavaScript لعرض لوحة النتائج."
  },
  "fa": {
    "title": "نمای کلی نتایج",
    "nojs": "برای مشاهده داشبورد جاوااسکریپت را فعال کنید."
  },
  "hi": {
    "title": "परिणाम पैनल",
    "nojs": "डैशबोर्ड देखने के लिए JavaScript सक्षम करें।"
  },
  "ur": {
    "title": "نتائج کا خلاصہ",
    "nojs": "ڈیش بورڈ دیکھنے کے لیے JavaScript فعال کریں۔"
  },
  "bn": {
    "title": "ফলাফলের সারসংক্ষেপ",
    "nojs": "ড্যাশবোর্ড দেখতে JavaScript চালু করুন।"
  },
  "tr": {
    "title": "Sonuç paneli",
    "nojs": "Paneli görüntülemek için JavaScript’i etkinleştirin."
  },
  "ru": {
    "title": "Панель результатов",
    "nojs": "Включите JavaScript для просмотра панели."
  },
  "id": {
    "title": "Panel hasil",
    "nojs": "Aktifkan JavaScript untuk melihat dasbor."
  },
  "vi": {
    "title": "Bảng kết quả",
    "nojs": "Bật JavaScript để xem bảng điều khiển."
  },
  "th": {
    "title": "หน้าสรุปผล",
    "nojs": "เปิดใช้งาน JavaScript เพื่อดูแดชบอร์ด"
  },
  "tl": {
    "title": "Buod ng mga resulta",
    "nojs": "Paganahin ang JavaScript upang makita ang dashboard."
  },
  "zh": {
    "title": "结果面板",
    "nojs": "请启用 JavaScript 以查看结果面板。"
  },
  "ja": {
    "title": "取引結果の概要",
    "nojs": "ダッシュボードを表示するには JavaScript を有効にしてください。"
  },
  "ko": {
    "title": "결과 요약",
    "nojs": "대시보드를 보려면 JavaScript를 활성화하세요."
  },
  "pl": {
    "title": "Panel wyników",
    "nojs": "Włącz JavaScript, aby wyświetlić panel."
  },
  "he": {
    "title": "לוח תוצאות",
    "nojs": "יש להפעיל JavaScript כדי להציג את לוח התוצאות."
  },
  "uk": {
    "title": "Панель результатів",
    "nojs": "Увімкніть JavaScript, щоб переглянути панель."
  },
  "ms": {
    "title": "Papan pemuka keputusan",
    "nojs": "Dayakan JavaScript untuk melihat papan pemuka."
  }
};
const rtl = new Set(["ar", "fa", "ur", "he"]);
const htmlEscape = (value: string) => value.replace(/[&<>"']/g, (c) => (({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"} as Record<string,string>)[c] ?? c));

export async function GET(request: Request) {
  const requested = new URL(request.url).searchParams.get("lang") ?? "pt";
  const locale = Object.prototype.hasOwnProperty.call(localeMessages, requested) ? requested : "pt";
  const lang = locale === "pt" ? "pt-BR" : locale === "zh" ? "zh-CN" : locale;
  const direction = rtl.has(locale) ? "rtl" : "ltr";
  const translated = localeMessages[locale];
  const html = `<!doctype html>
<html lang="${htmlEscape(lang)}" dir="${direction}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="color-scheme" content="light dark"><title>Varejo Investidor | ${htmlEscape(translated.title)}</title><link rel="stylesheet" href="/elite-research-assets/research.css"><script type="module" src="/elite-research-assets/research.mjs"></script></head>
<body><header><div class="brand"><span class="mark">VI</span><div><strong>Varejo Investidor</strong><small>Elite Research</small></div></div><div id="actions"></div></header><main id="app" aria-live="polite"></main><noscript>${htmlEscape(translated.nojs)}</noscript></body>
</html>`;
  return new Response(html, {headers: {"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"}});
}
