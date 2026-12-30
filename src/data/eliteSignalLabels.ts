/** Localized example labels; the example does not claim execution or a result. */
const labels = {
  pt:["Sinal","Compra","Venda","Take Profit","Stop Loss","Mensagem","Aguardando sinal…","Exemplo ilustrativo no WhatsApp","Gráfico diário"],
  en:["Signal","Buy","Sell","Take Profit","Stop Loss","Message","Waiting for a signal…","Illustrative WhatsApp example","Daily chart"],
  es:["Señal","Compra","Venta","Objetivo","Límite de pérdida","Mensaje","Esperando señal…","Ejemplo ilustrativo en WhatsApp","Gráfico diario"],
  fr:["Signal","Achat","Vente","Objectif de gain","Limite de perte","Message","En attente d’un signal…","Exemple illustratif sur WhatsApp","Graphique journalier"],
  de:["Signal","Kauf","Verkauf","Gewinnziel","Verlustgrenze","Nachricht","Warten auf ein Signal…","Illustratives WhatsApp-Beispiel","Tageschart"],
  it:["Segnale","Acquisto","Vendita","Obiettivo di profitto","Limite di perdita","Messaggio","In attesa del segnale…","Esempio illustrativo su WhatsApp","Grafico giornaliero"],
  ar:["إشارة","شراء","بيع","جني الأرباح","وقف الخسارة","رسالة","في انتظار إشارة…","مثال توضيحي على واتساب","الرسم البياني اليومي"],
  fa:["سیگنال","خرید","فروش","حد سود","حد ضرر","پیام","در انتظار سیگنال…","نمونهٔ توضیحی در واتساپ","نمودار روزانه"],
  he:["איתות","קנייה","מכירה","יעד רווח","עצירת הפסד","הודעה","ממתינים לאיתות…","דוגמה להמחשה בוואטסאפ","גרף יומי"],
  hi:["सिग्नल","खरीद","बिक्री","लाभ लक्ष्य","हानि सीमा","संदेश","सिग्नल की प्रतीक्षा…","WhatsApp पर उदाहरण","दैनिक चार्ट"],
  ur:["سگنل","خرید","فروخت","منافع کا ہدف","نقصان کی حد","پیغام","سگنل کا انتظار…","واٹس ایپ پر وضاحتی مثال","روزانہ چارٹ"],
  bn:["সংকেত","ক্রয়","বিক্রয়","মুনাফার লক্ষ্য","ক্ষতির সীমা","বার্তা","সংকেতের অপেক্ষায়…","WhatsApp-এ উদাহরণ","দৈনিক চার্ট"],
  id:["Sinyal","Beli","Jual","Target laba","Batas rugi","Pesan","Menunggu sinyal…","Contoh ilustratif di WhatsApp","Grafik harian"],
  ms:["Isyarat","Beli","Jual","Sasaran untung","Had rugi","Mesej","Menunggu isyarat…","Contoh ilustrasi di WhatsApp","Carta harian"],
  tr:["Sinyal","Alış","Satış","Kâr hedefi","Zarar durdurma","Mesaj","Sinyal bekleniyor…","WhatsApp üzerinde örnek","Günlük grafik"],
  ru:["Сигнал","Покупка","Продажа","Цель прибыли","Ограничение убытка","Сообщение","Ожидание сигнала…","Иллюстративный пример в WhatsApp","Дневной график"],
  uk:["Сигнал","Купівля","Продаж","Ціль прибутку","Обмеження збитку","Повідомлення","Очікування сигналу…","Ілюстративний приклад у WhatsApp","Денний графік"],
  ja:["シグナル","買い","売り","利益確定","損切り","メッセージ","シグナルを待機中…","WhatsAppでの説明用例","日足チャート"],
  ko:["신호","매수","매도","이익 실현","손절","메시지","신호 대기 중…","WhatsApp 예시","일봉 차트"],
  zh:["信号","买入","卖出","止盈","止损","消息","等待信号…","WhatsApp 示意示例","日线图"],
  tl:["Signal","Bili","Benta","Target na tubo","Hangganan ng pagkalugi","Mensahe","Naghihintay ng signal…","Halimbawa sa WhatsApp","Arawang tsart"],
  vi:["Tín hiệu","Mua","Bán","Chốt lời","Cắt lỗ","Tin nhắn","Đang chờ tín hiệu…","Ví dụ minh họa trên WhatsApp","Biểu đồ ngày"],
  th:["สัญญาณ","ซื้อ","ขาย","เป้าหมายกำไร","จุดตัดขาดทุน","ข้อความ","รอสัญญาณ…","ตัวอย่างประกอบบน WhatsApp","กราฟรายวัน"],
  pl:["Sygnał","Kupno","Sprzedaż","Cel zysku","Limit straty","Wiadomość","Oczekiwanie na sygnał…","Przykład ilustracyjny w WhatsApp","Wykres dzienny"],
} as const;

export function getEliteSignalLabels(locale:string) {
  const [signal,buy,sell,take,stop,message,waiting,notice,daily] = labels[locale as keyof typeof labels] ?? labels.en;
  return {signal,buy,sell,take,stop,message,waiting,notice,daily};
}
export const eliteSignalLabelLocales = Object.keys(labels);
