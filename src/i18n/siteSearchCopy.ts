import { isSupportedLocale, type SupportedLocale } from "./locales";

function search(title: string, placeholder: string, empty: string, hint: string, loading: string, close: string) {
  return { title, placeholder, empty, hint, loading, close };
}

export const siteSearchCopy = {
  pt: search("Pesquisar no site", "Buscar temas, artigos, mercados…", "Nenhum resultado. Tente Forex, Elite, formação ou o nome de um ativo.", "Digite pelo menos 2 caracteres", "Buscando…", "Fechar a busca"),
  en: search("Search the site", "Search topics, articles, markets…", "No results. Try forex, Elite, education, or an asset name.", "Enter at least 2 characters", "Searching…", "Close search"),
  es: search("Buscar en el sitio", "Buscar temas, artículos, mercados…", "No hay resultados. Prueba con divisas, Elite, formación o el nombre de un activo.", "Escribe al menos 2 caracteres", "Buscando…", "Cerrar la búsqueda"),
  fr: search("Rechercher sur le site", "Rechercher un sujet, un article, un marché…", "Aucun résultat. Essayez devises, Elite, formation ou le nom d’un actif.", "Saisissez au moins 2 caractères", "Recherche en cours…", "Fermer la recherche"),
  de: search("Website durchsuchen", "Themen, Artikel oder Märkte suchen…", "Keine Ergebnisse. Versuchen Sie es mit Devisen, Elite, Ausbildung oder dem Namen eines Vermögenswerts.", "Geben Sie mindestens 2 Zeichen ein", "Suche läuft…", "Suche schließen"),
  it: search("Cerca nel sito", "Cerca argomenti, articoli o mercati…", "Nessun risultato. Prova a cercare valute, Elite, formazione o il nome di un’attività finanziaria.", "Inserisci almeno 2 caratteri", "Ricerca in corso…", "Chiudi la ricerca"),
  ar: search("البحث في الموقع", "ابحث عن موضوعات أو مقالات أو أسواق…", "لا توجد نتائج. جرّب البحث عن العملات أو Elite أو التعليم أو اسم أصل مالي.", "أدخل حرفين على الأقل", "جارٍ البحث…", "إغلاق البحث"),
  fa: search("جست‌وجو در سایت", "موضوعات، مقاله‌ها یا بازارها را جست‌وجو کنید…", "نتیجه‌ای یافت نشد. ارز، Elite، آموزش یا نام یک دارایی را امتحان کنید.", "دست‌کم ۲ نویسه وارد کنید", "در حال جست‌وجو…", "بستن جست‌وجو"),
  hi: search("साइट पर खोजें", "विषय, लेख या बाज़ार खोजें…", "कोई परिणाम नहीं मिला। विदेशी मुद्रा, Elite, प्रशिक्षण या किसी परिसंपत्ति का नाम खोजें।", "कम से कम 2 अक्षर दर्ज करें", "खोज जारी है…", "खोज बंद करें"),
  ur: search("سائٹ پر تلاش کریں", "موضوعات، مضامین یا منڈیاں تلاش کریں…", "کوئی نتیجہ نہیں ملا۔ زرِ مبادلہ، Elite، تربیت یا کسی اثاثے کا نام تلاش کریں۔", "کم از کم ۲ حروف درج کریں", "تلاش جاری ہے…", "تلاش بند کریں"),
  bn: search("সাইটে খুঁজুন", "বিষয়, নিবন্ধ বা বাজার খুঁজুন…", "কোনো ফল পাওয়া যায়নি। বৈদেশিক মুদ্রা, Elite, প্রশিক্ষণ বা কোনো সম্পদের নাম দিয়ে খুঁজুন।", "অন্তত ২টি অক্ষর লিখুন", "খোঁজা হচ্ছে…", "অনুসন্ধান বন্ধ করুন"),
  tr: search("Sitede ara", "Konu, makale veya piyasa ara…", "Sonuç bulunamadı. Döviz, Elite, eğitim veya bir varlık adıyla aramayı deneyin.", "En az 2 karakter girin", "Aranıyor…", "Aramayı kapat"),
  ru: search("Поиск по сайту", "Искать темы, статьи или рынки…", "Ничего не найдено. Попробуйте поискать валюты, Elite, обучение или название актива.", "Введите не менее 2 символов", "Выполняется поиск…", "Закрыть поиск"),
  id: search("Cari di situs", "Cari topik, artikel, atau pasar…", "Tidak ada hasil. Coba cari valuta asing, Elite, pelatihan, atau nama aset.", "Masukkan setidaknya 2 karakter", "Sedang mencari…", "Tutup pencarian"),
  vi: search("Tìm kiếm trên trang", "Tìm chủ đề, bài viết hoặc thị trường…", "Không tìm thấy kết quả. Hãy thử ngoại hối, Elite, đào tạo hoặc tên một tài sản.", "Nhập ít nhất 2 ký tự", "Đang tìm kiếm…", "Đóng tìm kiếm"),
  th: search("ค้นหาในเว็บไซต์", "ค้นหาหัวข้อ บทความ หรือตลาด…", "ไม่พบผลการค้นหา ลองค้นหาด้วยคำว่าอัตราแลกเปลี่ยน Elite หลักสูตร หรือชื่อสินทรัพย์", "ป้อนอย่างน้อย 2 อักขระ", "กำลังค้นหา…", "ปิดการค้นหา"),
  tl: search("Maghanap sa website", "Maghanap ng paksa, artikulo o pamilihan…", "Walang resulta. Subukang hanapin ang palitan ng pera, Elite, pagsasanay o ang pangalan ng isang asset.", "Maglagay ng hindi bababa sa 2 karakter", "Naghahanap…", "Isara ang paghahanap"),
  zh: search("站内搜索", "搜索主题、文章或市场…", "未找到结果。试试外汇、Elite、培训或资产名称。", "请输入至少 2 个字符", "正在搜索…", "关闭搜索"),
  ja: search("サイト内検索", "テーマ、記事、市場を検索…", "結果が見つかりませんでした。外国為替、Elite、研修、資産名などで検索してください。", "2文字以上入力してください", "検索中…", "検索を閉じる"),
  ko: search("사이트 검색", "주제, 글 또는 시장 검색…", "검색 결과가 없습니다. 외환, Elite, 교육 또는 자산 이름을 검색해 보세요.", "2자 이상 입력하세요", "검색 중…", "검색 닫기"),
  pl: search("Szukaj w witrynie", "Szukaj tematów, artykułów lub rynków…", "Brak wyników. Spróbuj wyszukać waluty, Elite, szkolenia lub nazwę aktywa.", "Wpisz co najmniej 2 znaki", "Wyszukiwanie…", "Zamknij wyszukiwanie"),
  uk: search("Пошук на сайті", "Шукайте теми, статті або ринки…", "Нічого не знайдено. Спробуйте назву активу або запит про Форекс, Elite чи навчання.", "Введіть щонайменше 2 символи", "Пошук…", "Закрити пошук"),
  ms: search("Cari di laman web", "Cari topik, artikel atau pasaran…", "Tiada hasil. Cuba Forex, Elite, latihan atau nama aset.", "Masukkan sekurang-kurangnya 2 aksara", "Sedang mencari…", "Tutup carian"),
  he: search("חיפוש באתר", "חיפוש נושאים, מאמרים או שווקים…", "לא נמצאו תוצאות. נסו לחפש מט״ח, Elite, הכשרה או שם של נכס.", "הזינו לפחות 2 תווים", "מתבצע חיפוש…", "סגירת החיפוש"),
} satisfies Record<SupportedLocale, ReturnType<typeof search>>;

export function getSiteSearchCopy(locale: string) {
  return siteSearchCopy[isSupportedLocale(locale) ? locale : "en"];
}
