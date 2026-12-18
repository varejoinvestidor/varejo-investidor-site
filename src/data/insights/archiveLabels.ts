import type { EditorialSceneCopy } from "../../components/markets/EtfEditorialScene";

export type ArchiveLabels = EditorialSceneCopy & {
  breadcrumbs: string;
  tags: string;
  updated: string;
  sources: string;
  toc: string;
  share: string;
  minutes: string;
};

type LabelTuple = [string, string, string, string, string, string, string, string, string, string];
const labels: Record<string, LabelTuple> = {
  pt: ["Cenário interativo em 3D","Escolher a situação","Esquema ilustrativo, sem escala","Caminho de navegação","Temas","Atualizado em","Fontes","Neste artigo","Compartilhar","{n} min de leitura"],
  en: ["Interactive 3D scenario","Choose a scenario","Illustrative diagram, not to scale","Breadcrumb","Topics","Updated on","Sources","In this article","Share","{n} min read"],
  es: ["Escenario interactivo en 3D","Elige un escenario","Esquema ilustrativo, no a escala","Ruta de navegación","Temas","Actualizado el","Fuentes","En este artículo","Compartir","{n} min de lectura"],
  fr: ["Scénario interactif en 3D","Choisir un scénario","Schéma indicatif, non à l’échelle","Fil d’Ariane","Thèmes","Mis à jour le","Sources","Dans cet article","Partager","{n} min de lecture"],
  de: ["Interaktives 3D-Szenario","Szenario wählen","Schematische Darstellung, nicht maßstabsgetreu","Navigationspfad","Themen","Aktualisiert am","Quellen","In diesem Artikel","Teilen","{n} Min. Lesezeit"],
  it: ["Scenario interattivo in 3D","Scegli uno scenario","Schema illustrativo, non in scala","Percorso di navigazione","Argomenti","Aggiornato il","Fonti","In questo articolo","Condividi","{n} min di lettura"],
  ar: ["سيناريو تفاعلي ثلاثي الأبعاد","اختر سيناريو","رسم توضيحي غير مقياسي","مسار التنقل","المواضيع","آخر تحديث","المصادر","في هذا المقال","مشاركة","مدة القراءة: {n} دقائق"],
  fa: ["سناریوی تعاملی سه‌بعدی","انتخاب سناریو","نمودار شماتیک، بدون مقیاس","مسیر پیمایش","موضوع‌ها","به‌روزرسانی","منابع","در این مقاله","اشتراک‌گذاری","زمان مطالعه: {n} دقیقه"],
  hi: ["इंटरैक्टिव 3D परिदृश्य","परिदृश्य चुनें","उदाहरणात्मक आरेख, वास्तविक पैमाने पर नहीं","नेविगेशन पथ","विषय","अपडेट की तारीख","स्रोत","इस लेख में","साझा करें","पढ़ने का समय: {n} मिनट"],
  ur: ["انٹرایکٹو سہ جہتی منظرنامہ","منظرنامہ منتخب کریں","وضاحتی خاکہ، حقیقی پیمانے پر نہیں","صفحے تک کا راستہ","موضوعات","آخری تازہ کاری","ذرائع","اس مضمون میں","شیئر کریں","مطالعے کا وقت: {n} منٹ"],
  bn: ["ইন্টার‌্যাক্টিভ ত্রিমাত্রিক দৃশ্যপট","দৃশ্যপট বেছে নিন","ব্যাখ্যামূলক চিত্র, মাপ অনুযায়ী নয়","নেভিগেশন পথ","বিষয়","হালনাগাদের তারিখ","উৎস","এই নিবন্ধে","শেয়ার করুন","পড়তে {n} মিনিট"],
  tr: ["Etkileşimli 3B senaryo","Senaryo seçin","Örnek şema, ölçekli değildir","Gezinme yolu","Konular","Güncelleme tarihi","Kaynaklar","Bu yazıda","Paylaş","{n} dk okuma"],
  ru: ["Интерактивный 3D-сценарий","Выберите сценарий","Условная схема, не в масштабе","Путь навигации","Темы","Обновлено","Источники","В этой статье","Поделиться","Время чтения: {n} мин"],
  id: ["Skenario 3D interaktif","Pilih skenario","Diagram ilustratif, tidak berskala","Jalur navigasi","Topik","Diperbarui pada","Sumber","Dalam artikel ini","Bagikan","Waktu baca: {n} menit"],
  vi: ["Kịch bản 3D tương tác","Chọn kịch bản","Sơ đồ minh họa, không theo tỷ lệ","Đường dẫn điều hướng","Chủ đề","Cập nhật ngày","Nguồn","Trong bài viết này","Chia sẻ","Thời gian đọc: {n} phút"],
  th: ["สถานการณ์จำลอง 3 มิติแบบโต้ตอบ","เลือกสถานการณ์","แผนภาพประกอบ ไม่ได้แสดงตามมาตราส่วน","เส้นทางการนำทาง","หัวข้อ","อัปเดตเมื่อ","แหล่งข้อมูล","ในบทความนี้","แชร์","เวลาอ่าน {n} นาที"],
  tl: ["Interaktibong senaryong 3D","Pumili ng senaryo","Larawang paliwanag, hindi ayon sa sukat","Landas ng nabigasyon","Mga paksa","Huling na-update","Mga sanggunian","Sa artikulong ito","Ibahagi","{n} min na pagbabasa"],
  zh: ["交互式 3D 情境","选择情境","示意图，不按比例绘制","导航路径","主题","更新于","资料来源","本文目录","分享","阅读约需 {n} 分钟"],
  ja: ["インタラクティブな3Dシナリオ","シナリオを選択","概念図（縮尺どおりではありません）","パンくずリスト","トピック","更新日","出典","この記事の目次","共有","読了目安：{n}分"],
  ko: ["인터랙티브 3D 시나리오","시나리오 선택","설명용 도식으로 실제 비율과 다릅니다","탐색 경로","주제","업데이트 날짜","출처","이 글의 목차","공유","읽는 시간: {n}분"],
  pl: ["Interaktywny scenariusz 3D","Wybierz scenariusz","Schemat poglądowy, bez zachowania skali","Ścieżka nawigacji","Tematy","Data aktualizacji","Źródła","W tym artykule","Udostępnij","Czas czytania: {n} min"],
  uk: ["Інтерактивний 3D-сценарій","Виберіть сценарій","Схема для ілюстрації, не в масштабі","Навігаційний шлях","Теми","Оновлено","Джерела","У цій статті","Поділитися","{n} хв читання"],
  ms: ["Senario 3D interaktif","Pilih senario","Gambar rajah ilustrasi, bukan mengikut skala","Laluan navigasi","Topik","Dikemas kini","Sumber","Dalam artikel ini","Kongsi","{n} minit bacaan"],
  he: ["תרחיש תלת־ממדי אינטראקטיבי","בחירת תרחיש","תרשים להמחשה, לא בקנה מידה","נתיב ניווט","נושאים","עודכן בתאריך","מקורות","במאמר זה","שיתוף","זמן קריאה: {n} דקות"],
};

export function archiveLabels(locale: string): ArchiveLabels {
  const [sceneLabel, choose, diagram, breadcrumbs, tags, updated, sources, toc, share, minutes] = labels[locale] ?? labels.en;
  return { sceneLabel, choose, diagram, breadcrumbs, tags, updated, sources, toc, share, minutes };
}
