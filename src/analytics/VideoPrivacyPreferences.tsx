"use client";

import { useEffect, useState } from "react";
import { chooseBrowserVideoPreferences, isVideoPreferenceStorageKey, readBrowserVideoPreferences, VIDEO_PREFERENCES_CHANGED } from "../publisher/portal/videoPreferences";

type Copy = readonly [string,string,string,string,string,string];
const copy:Record<string,Copy> = {
  pt:["Preferências de vídeo","Se permitir players externos, vídeos de terceiros poderão carregar e reproduzir sem som ao rolar a página. Esses serviços podem tratar dados segundo suas políticas. Você pode recusar ou revogar aqui, sem perder acesso aos artigos.","Permitir mídia externa","Recusar mídia externa","Mídia externa permitida.","Mídia externa não permitida."],
  en:["Video preferences","If you allow external players, third-party videos may load and play muted as you scroll. These services may process data under their own policies. You can decline or revoke this here without losing access to articles.","Allow external media","Decline external media","External media allowed.","External media not allowed."],
  es:["Preferencias de vídeo","Si permites reproductores externos, vídeos de terceros podrán cargarse y reproducirse sin sonido al desplazarte. Estos servicios pueden tratar datos según sus políticas. Puedes rechazar o revocar esta opción sin perder acceso a los artículos.","Permitir contenido multimedia externo","Rechazar contenido multimedia externo","Contenido multimedia externo permitido.","Contenido multimedia externo no permitido."],
  fr:["Préférences vidéo","Si vous autorisez les lecteurs externes, des vidéos tierces pourront se charger et jouer sans son lors du défilement. Ces services peuvent traiter des données selon leurs politiques. Vous pouvez refuser ou retirer ce choix sans perdre l'accès aux articles.","Autoriser les médias externes","Refuser les médias externes","Médias externes autorisés.","Médias externes non autorisés."],
  de:["Videoeinstellungen","Wenn Sie externe Player erlauben, können Videos Dritter beim Scrollen geladen und stumm abgespielt werden. Diese Dienste können Daten nach ihren Richtlinien verarbeiten. Sie können dies ablehnen oder widerrufen, ohne den Zugriff auf Artikel zu verlieren.","Externe Medien erlauben","Externe Medien ablehnen","Externe Medien erlaubt.","Externe Medien nicht erlaubt."],
  it:["Preferenze video","Consentendo i player esterni, i video di terzi possono caricarsi e riprodursi senza audio durante lo scorrimento. Questi servizi possono trattare dati secondo le loro politiche. Puoi rifiutare o revocare questa scelta senza perdere l'accesso agli articoli.","Consenti media esterni","Rifiuta media esterni","Media esterni consentiti.","Media esterni non consentiti."],
  ar:["تفضيلات الفيديو","عند السماح بالمشغلات الخارجية، قد يتم تحميل فيديوهات الجهات الخارجية وتشغيلها بصمت أثناء التمرير. وقد تعالج هذه الخدمات البيانات وفق سياساتها. يمكنك الرفض أو إلغاء الموافقة دون فقدان الوصول إلى المقالات.","السماح بالوسائط الخارجية","رفض الوسائط الخارجية","تم السماح بالوسائط الخارجية.","لم يتم السماح بالوسائط الخارجية."],
  fa:["تنظیمات ویدیو","در صورت اجازه به پخش‌کننده‌های خارجی، ویدیوهای شخص ثالث ممکن است هنگام پیمایش بارگیری و بی‌صدا پخش شوند. این خدمات ممکن است داده‌ها را طبق سیاست‌های خود پردازش کنند. بدون از دست دادن دسترسی به مقاله‌ها می‌توانید رد کنید یا رضایت را پس بگیرید.","اجازه رسانه خارجی","رد رسانه خارجی","رسانه خارجی مجاز است.","رسانه خارجی مجاز نیست."],
  hi:["वीडियो प्राथमिकताएँ","बाहरी प्लेयर की अनुमति देने पर तृतीय-पक्ष वीडियो स्क्रॉल करते समय लोड होकर बिना आवाज़ चल सकते हैं। ये सेवाएँ अपनी नीतियों के अनुसार डेटा संसाधित कर सकती हैं। लेखों की पहुँच बनाए रखते हुए आप यहाँ मना कर सकते हैं या सहमति वापस ले सकते हैं।","बाहरी मीडिया की अनुमति दें","बाहरी मीडिया अस्वीकार करें","बाहरी मीडिया की अनुमति है।","बाहरी मीडिया की अनुमति नहीं है।"],
  ur:["ویڈیو ترجیحات","بیرونی پلیئر کی اجازت دینے پر تیسرے فریق کی ویڈیوز اسکرول کرتے وقت لوڈ ہو کر خاموشی سے چل سکتی ہیں۔ یہ خدمات اپنی پالیسیوں کے مطابق ڈیٹا پر کارروائی کر سکتی ہیں۔ مضامین تک رسائی برقرار رکھتے ہوئے آپ انکار یا اجازت واپس لے سکتے ہیں۔","بیرونی میڈیا کی اجازت دیں","بیرونی میڈیا مسترد کریں","بیرونی میڈیا کی اجازت ہے۔","بیرونی میڈیا کی اجازت نہیں ہے۔"],
  bn:["ভিডিও পছন্দ","বাইরের প্লেয়ার অনুমোদন করলে তৃতীয় পক্ষের ভিডিও স্ক্রল করার সময় লোড হয়ে নিঃশব্দে চলতে পারে। এই পরিষেবাগুলো নিজস্ব নীতি অনুযায়ী ডেটা প্রক্রিয়া করতে পারে। নিবন্ধে প্রবেশাধিকার না হারিয়ে এখানে প্রত্যাখ্যান বা সম্মতি প্রত্যাহার করতে পারেন।","বাইরের মিডিয়া অনুমোদন করুন","বাইরের মিডিয়া প্রত্যাখ্যান করুন","বাইরের মিডিয়া অনুমোদিত।","বাইরের মিডিয়া অনুমোদিত নয়।"],
  tr:["Video tercihleri","Harici oynatıcılara izin verirseniz üçüncü taraf videolar kaydırırken yüklenip sessiz oynatılabilir. Bu hizmetler verileri kendi politikalarına göre işleyebilir. Makalelere erişiminizi kaybetmeden reddedebilir veya izni geri çekebilirsiniz.","Harici medyaya izin ver","Harici medyayı reddet","Harici medyaya izin verildi.","Harici medyaya izin verilmedi."],
  ru:["Настройки видео","Если разрешить внешние плееры, сторонние видео могут загружаться и воспроизводиться без звука при прокрутке. Эти сервисы могут обрабатывать данные по своим правилам. Вы можете отказаться или отозвать согласие без потери доступа к статьям.","Разрешить внешние медиа","Отказаться от внешних медиа","Внешние медиа разрешены.","Внешние медиа не разрешены."],
  id:["Preferensi video","Jika mengizinkan pemutar eksternal, video pihak ketiga dapat dimuat dan diputar tanpa suara saat menggulir. Layanan ini dapat memproses data berdasarkan kebijakannya. Anda dapat menolak atau mencabut izin tanpa kehilangan akses ke artikel.","Izinkan media eksternal","Tolak media eksternal","Media eksternal diizinkan.","Media eksternal tidak diizinkan."],
  vi:["Tùy chọn video","Nếu cho phép trình phát ngoài, video của bên thứ ba có thể tải và phát không tiếng khi cuộn. Các dịch vụ có thể xử lý dữ liệu theo chính sách riêng. Bạn có thể từ chối hoặc rút lại mà không mất quyền truy cập bài viết.","Cho phép nội dung ngoài","Từ chối nội dung ngoài","Đã cho phép nội dung ngoài.","Chưa cho phép nội dung ngoài."],
  th:["การตั้งค่าวิดีโอ","หากอนุญาตโปรแกรมเล่นภายนอก วิดีโอของบุคคลที่สามอาจโหลดและเล่นแบบปิดเสียงขณะเลื่อนหน้า บริการเหล่านี้อาจประมวลผลข้อมูลตามนโยบายของตน คุณปฏิเสธหรือถอนความยินยอมได้โดยยังอ่านบทความได้ตามปกติ","อนุญาตสื่อภายนอก","ปฏิเสธสื่อภายนอก","อนุญาตสื่อภายนอกแล้ว","ยังไม่อนุญาตสื่อภายนอก"],
  tl:["Mga kagustuhan sa video","Kapag pinayagan ang external player, maaaring mag-load at mag-play nang tahimik ang third-party videos habang nag-scroll. Maaaring magproseso ng data ang mga serbisyong ito ayon sa kanilang patakaran. Maaaring tumanggi o bawiin ang pahintulot nang hindi nawawala ang access sa mga artikulo.","Payagan ang external media","Tanggihan ang external media","Pinayagan ang external media.","Hindi pinayagan ang external media."],
  zh:["视频偏好","如果允许外部播放器，第三方视频可能在滚动时加载并静音播放。这些服务可能按照自身政策处理数据。您可随时拒绝或撤回同意，仍可阅读文章。","允许外部媒体","拒绝外部媒体","已允许外部媒体。","未允许外部媒体。"],
  ja:["動画の設定","外部プレーヤーを許可すると、スクロール時に第三者の動画が読み込まれ、音声なしで再生される場合があります。各サービスは独自の方針に従ってデータを処理することがあります。記事へのアクセスを失うことなく、拒否や同意の撤回ができます。","外部メディアを許可","外部メディアを拒否","外部メディアを許可しました。","外部メディアを許可していません。"],
  ko:["동영상 설정","외부 플레이어를 허용하면 스크롤할 때 제3자 동영상이 로드되어 음소거 재생될 수 있습니다. 해당 서비스는 자체 정책에 따라 데이터를 처리할 수 있습니다. 기사 이용을 유지하면서 거부하거나 동의를 철회할 수 있습니다.","외부 미디어 허용","외부 미디어 거부","외부 미디어가 허용되었습니다.","외부 미디어가 허용되지 않았습니다."],
  pl:["Ustawienia wideo","Jeśli zezwolisz na zewnętrzne odtwarzacze, filmy stron trzecich mogą ładować się i odtwarzać bez dźwięku podczas przewijania. Usługi te mogą przetwarzać dane według własnych zasad. Możesz odmówić lub wycofać zgodę bez utraty dostępu do artykułów.","Zezwól na zewnętrzne media","Odrzuć zewnętrzne media","Zewnętrzne media dozwolone.","Zewnętrzne media niedozwolone."],
  he:["העדפות וידאו","אם תאפשרו נגנים חיצוניים, סרטוני צד שלישי עשויים להיטען ולהתנגן ללא קול בזמן גלילה. שירותים אלה עשויים לעבד נתונים לפי המדיניות שלהם. ניתן לסרב או לבטל את ההסכמה בלי לאבד גישה למאמרים.","לאפשר מדיה חיצונית","לסרב למדיה חיצונית","מדיה חיצונית מותרת.","מדיה חיצונית אינה מותרת."],
  uk:["Налаштування відео","Якщо дозволити зовнішні плеєри, відео сторонніх сервісів можуть завантажуватися та відтворюватися без звуку під час прокручування. Ці сервіси можуть обробляти дані за власними політиками. Ви можете відмовитися або відкликати згоду без втрати доступу до статей.","Дозволити зовнішні медіа","Відхилити зовнішні медіа","Зовнішні медіа дозволено.","Зовнішні медіа не дозволено."],
  ms:["Keutamaan video","Jika pemain luaran dibenarkan, video pihak ketiga boleh dimuatkan dan dimainkan tanpa bunyi semasa menatal. Perkhidmatan ini boleh memproses data mengikut polisi mereka. Anda boleh menolak atau menarik balik kebenaran tanpa kehilangan akses kepada artikel.","Benarkan media luaran","Tolak media luaran","Media luaran dibenarkan.","Media luaran tidak dibenarkan."]
};
export function VideoPrivacyPreferences({language}:{language:string}) {
  const [allowed,setAllowed] = useState(false);
  const [heading,body,allow,deny,on,off] = copy[language] ?? copy.en;
  useEffect(()=>{
    const refresh=()=>setAllowed(readBrowserVideoPreferences().mediaConsent);
    const onStorage=(event:StorageEvent)=>{if(isVideoPreferenceStorageKey(event.key)) refresh();};
    refresh();
    window.addEventListener(VIDEO_PREFERENCES_CHANGED,refresh);
    window.addEventListener("storage",onStorage);
    return ()=>{window.removeEventListener(VIDEO_PREFERENCES_CHANGED,refresh);window.removeEventListener("storage",onStorage);};
  },[]);
  const select=(value:boolean)=>setAllowed(chooseBrowserVideoPreferences(value).mediaConsent);
  return <details id="video-privacy-preferences" className="mt-3 rounded-md border border-current/25 p-4">
    <summary className="cursor-pointer font-medium">{heading}</summary>
    <p className="my-3 leading-relaxed">{body}</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="rounded-md border border-current px-3 py-2" onClick={()=>select(true)}>{allow}</button>
      <button type="button" className="rounded-md border border-current px-3 py-2" onClick={()=>select(false)}>{deny}</button>
    </div>
    <p role="status" className="mt-2">{allowed?on:off}</p>
  </details>;
}
