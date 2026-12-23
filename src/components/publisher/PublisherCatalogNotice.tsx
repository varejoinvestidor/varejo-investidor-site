export type PublisherCatalogNoticeState =
  | { kind: "snapshot"; capturedAt: string }
  | { kind: "unavailable"; archive?: boolean }
  | { kind: "limited" };

const copies: Record<string, readonly [string, string, string]> = {
  pt: ["Não foi possível carregar os artigos agora. Tente novamente em instantes.", "Catálogo completo temporariamente indisponível. A seleção abaixo é um arquivo fixo de contingência.", "Último catálogo verificado. Atualização pendente."],
  en: ["Articles could not be loaded right now. Please try again shortly.", "The complete catalog is temporarily unavailable. The selection below is a fixed backup archive.", "Last verified catalog. Refresh pending."],
  es: ["No se pudieron cargar los artículos ahora. Inténtalo de nuevo en unos instantes.", "El catálogo completo no está disponible temporalmente. La selección inferior es un archivo fijo de respaldo.", "Último catálogo verificado. Actualización pendiente."],
  fr: ["Impossible de charger les articles. Réessayez dans quelques instants.", "Le catalogue complet est temporairement indisponible. La sélection ci-dessous est une archive de secours fixe.", "Dernier catalogue vérifié. Actualisation en attente."],
  de: ["Artikel konnten nicht geladen werden. Bitte versuchen Sie es gleich erneut.", "Der vollständige Katalog ist vorübergehend nicht verfügbar. Darunter steht eine feste Archivauswahl.", "Zuletzt geprüfter Katalog. Aktualisierung ausstehend."],
  it: ["Impossibile caricare gli articoli. Riprova tra poco.", "Il catalogo completo non è temporaneamente disponibile. La selezione seguente è un archivio fisso di riserva.", "Ultimo catalogo verificato. Aggiornamento in attesa."],
  ar: ["تعذر تحميل المقالات الآن. يرجى المحاولة بعد قليل.", "الفهرس الكامل غير متاح مؤقتًا. المجموعة أدناه أرشيف احتياطي ثابت.", "آخر فهرس تم التحقق منه. التحديث قيد الانتظار."],
  fa: ["بارگیری مقاله‌ها ممکن نیست. لطفاً کمی بعد دوباره تلاش کنید.", "فهرست کامل موقتاً در دسترس نیست. مجموعه زیر یک آرشیو پشتیبان ثابت است.", "آخرین فهرست تأییدشده. به‌روزرسانی در انتظار است."],
  hi: ["अभी लेख लोड नहीं हो सके। कृपया कुछ देर में फिर कोशिश करें।", "पूरा कैटलॉग अस्थायी रूप से उपलब्ध नहीं है। नीचे चुने गए लेख स्थायी बैकअप संग्रह से हैं।", "अंतिम सत्यापित कैटलॉग। अपडेट लंबित है।"],
  ur: ["مضامین ابھی لوڈ نہیں ہو سکے۔ کچھ دیر بعد دوبارہ کوشش کریں۔", "مکمل فہرست عارضی طور پر دستیاب نہیں۔ نیچے مستقل بیک اپ آرکائیو کی منتخب تحریریں ہیں۔", "آخری تصدیق شدہ فہرست۔ تازہ کاری زیر التوا ہے۔"],
  bn: ["এখন নিবন্ধ লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।", "সম্পূর্ণ ক্যাটালগ সাময়িকভাবে অনুপলব্ধ। নিচের নির্বাচনটি স্থায়ী ব্যাকআপ আর্কাইভ।", "সর্বশেষ যাচাইকৃত ক্যাটালগ। আপডেট অপেক্ষমাণ।"],
  tr: ["Makaleler yüklenemedi. Lütfen biraz sonra tekrar deneyin.", "Tam katalog geçici olarak kullanılamıyor. Aşağıdaki seçki sabit yedek arşivdir.", "Son doğrulanmış katalog. Güncelleme bekleniyor."],
  ru: ["Не удалось загрузить статьи. Повторите попытку чуть позже.", "Полный каталог временно недоступен. Ниже показана фиксированная резервная подборка.", "Последний проверенный каталог. Обновление ожидается."],
  id: ["Artikel tidak dapat dimuat sekarang. Coba lagi sebentar.", "Katalog lengkap sementara tidak tersedia. Pilihan di bawah adalah arsip cadangan tetap.", "Katalog terakhir yang terverifikasi. Pembaruan tertunda."],
  vi: ["Không thể tải bài viết lúc này. Vui lòng thử lại sau.", "Danh mục đầy đủ tạm thời không khả dụng. Nội dung bên dưới là bộ lưu trữ dự phòng cố định.", "Danh mục đã xác minh gần nhất. Đang chờ cập nhật."],
  th: ["ไม่สามารถโหลดบทความได้ในขณะนี้ โปรดลองอีกครั้งในภายหลัง", "แค็ตตาล็อกฉบับเต็มไม่พร้อมใช้งานชั่วคราว รายการด้านล่างเป็นคลังสำรองแบบคงที่", "แค็ตตาล็อกที่ตรวจสอบล่าสุด รอการอัปเดต"],
  tl: ["Hindi ma-load ang mga artikulo ngayon. Subukan muli mamaya.", "Pansamantalang hindi magagamit ang buong katalogo. Ang pagpili sa ibaba ay nakapirming archive na reserba.", "Huling beripikadong katalogo. Naghihintay ng update."],
  zh: ["暂时无法加载文章，请稍后重试。", "完整目录暂时不可用。下方为固定的备用文章归档。", "最近一次验证的目录，等待更新。"],
  ja: ["記事を読み込めませんでした。しばらくしてから再試行してください。", "記事の完全な一覧は一時的に利用できません。下の一覧は固定の予備アーカイブです。", "最後に確認された記事一覧。更新待ちです。"],
  ko: ["현재 글을 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.", "전체 목록을 일시적으로 이용할 수 없습니다. 아래는 고정된 예비 자료입니다.", "마지막으로 확인된 목록입니다. 업데이트 대기 중입니다."],
  pl: ["Nie można teraz załadować artykułów. Spróbuj ponownie za chwilę.", "Pełny katalog jest chwilowo niedostępny. Poniżej znajduje się stałe archiwum awaryjne.", "Ostatni zweryfikowany katalog. Oczekuje na aktualizację."],
  he: ["לא ניתן לטעון את המאמרים כרגע. נסו שוב בעוד זמן קצר.", "הקטלוג המלא אינו זמין זמנית. המבחר שלהלן הוא ארכיון גיבוי קבוע.", "הקטלוג האחרון שאומת. העדכון ממתין."],
  uk: ["Зараз не вдалося завантажити статті. Спробуйте ще раз за кілька хвилин.", "Повний каталог тимчасово недоступний. Нижче показано фіксовану резервну добірку.", "Останній перевірений каталог. Очікується оновлення."],
  ms: ["Artikel tidak dapat dimuatkan sekarang. Sila cuba lagi sebentar nanti.", "Katalog penuh tidak tersedia buat sementara waktu. Pilihan di bawah ialah arkib sandaran tetap.", "Katalog terakhir yang disahkan. Kemas kini sedang menunggu."],
};

export function PublisherCatalogNotice({ notice, language }: { notice: PublisherCatalogNoticeState; language: string }) {
  const copy = copies[language] ?? copies.en;
  const limitedCopy = language === "uk" ? "Каталог містить також перевірену фіксовану добірку статей." : language === "ms" ? "Katalog ini turut mengandungi pilihan artikel tetap yang disahkan." : "This catalog also contains a verified fixed article selection.";
  return (
    <aside data-publisher-catalog-status={notice.kind} role="status" className="editorial-catalog-status mx-auto w-full max-w-7xl px-5 py-2 md:px-8">
      <p className={notice.kind === "unavailable" ? "border border-current px-3 py-2 text-sm leading-relaxed" : "text-xs leading-relaxed"}>
        {notice.kind === "limited" ? limitedCopy : notice.kind === "snapshot" ? copy[2] : notice.archive ? copy[1] : copy[0]}
        {notice.kind === "snapshot" ? <> <time dateTime={notice.capturedAt} dir="ltr">{notice.capturedAt.slice(0, 16).replace("T", " ")} UTC</time></> : null}
      </p>
    </aside>
  );
}
