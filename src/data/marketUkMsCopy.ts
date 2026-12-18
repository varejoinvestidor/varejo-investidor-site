import type { MarketSlug } from "./marketContent";

export const nativeMarketSlugs = ["forex", "acoes", "cripto", "etfs", "ouro", "petroleo", "commodities", "fundos-imobiliarios"] as const satisfies readonly MarketSlug[];
export type NativeMarketSlug = typeof nativeMarketSlugs[number];
export type NativeMarketLocale = "uk" | "ms";

type MarketGuide = {
  subtitle: string;
  definition: string;
  mechanism: string;
  risks: string[];
  levels: [string, string, string];
  faq: [string, string][];
};

export function isNativeMarketLocale(locale: string): locale is NativeMarketLocale {
  return locale === "uk" || locale === "ms";
}
export function isNativeMarketSlug(slug: MarketSlug): slug is NativeMarketSlug {
  return (nativeMarketSlugs as readonly MarketSlug[]).includes(slug);
}

export const marketGuideUi = {
  uk: {
    library: "Бібліотека ринків", select: "Оберіть ринок", what: "Що це за ринок", how: "Як він працює", risks: "На які ризики зважати",
    levels: "Як цей ринок вивчають на різних рівнях", faq: "Поширені запитання", further: "Продовжити навчання",
    articles: "Статті", educational: "Огляд для навчання, а не торговий сигнал.",
  },
  ms: {
    library: "Panduan pasaran", select: "Pilih pasaran", what: "Apakah pasaran ini?", how: "Bagaimanakah pasaran ini berfungsi?", risks: "Risiko yang perlu diperhatikan",
    levels: "Cara mengkaji pasaran ini pada setiap tahap", faq: "Soalan lazim", further: "Teruskan pembelajaran",
    articles: "Artikel", educational: "Panduan pembelajaran, bukan isyarat dagangan.",
  },
} satisfies Record<NativeMarketLocale, Record<string, string>>;

export const marketGuides = {
  uk: {
    "fundos-imobiliarios": {
      subtitle: "Бразильські фонди нерухомості (FII): паї, орендна виручка й кредитний ризик.",
      definition: "Fundo de Investimento Imobiliário (FII) — бразильський інвестиційний фонд. Пай дає участь у портфелі, а не право власності на конкретну будівлю. Бразильський FII не слід автоматично прирівнювати до REIT або до місцевого фонду іншої країни.",
      mechanism: "Фонди можуть володіти нерухомістю, інструментами кредитування нерухомості (зокрема CRI) або паями інших фондів. На первинному ринку гроші від підписки на нові паї надходять до фонду; на вторинному ринку покупець платить попередньому власникові. Прибуток, грошові надходження й сума розподілу — різні показники.",
      risks: ["Незайняті площі та залежність від орендарів", "Кредитний ризик позичальників і ліквідність", "Зміна процентних ставок і ціни паю"],
      levels: ["Прочитати політику фонду та визначити, звідки він отримує дохід.", "Порівняти регулярні надходження й разові виплати за однаковий період.", "Перевірити концентрацію в орендарях, боржниках, сегментах і валютах."],
      faq: [["Чи гарантує FII щомісячний дохід?", "Ні. Виплати залежать від результатів, витрат, умов портфеля й правил фонду."], ["Чи можна переносити бразильські правила FII на інші ринки?", "Ні. Перед порівнянням перевірте юрисдикцію, правову форму й документацію продукту."]],
    },
    forex: {
      subtitle: "Валютні пари, торгові сесії та ризик зміни обмінного курсу.",
      definition: "На ринку Forex одну валюту обмінюють на іншу. Курс EUR/USD показує, скільки доларів США коштує один євро. Це співвідношення двох валют, а не самостійна ціна однієї з них.",
      mechanism: "Інтенсивність торгів змінюється протягом азійської, європейської й американської сесій. На курс і умови виконання угод можуть впливати різниця ставок, макроекономічні дані та доступна ліквідність. Спотовий обмін і похідний контракт на ту саму пару мають різні умови.",
      risks: ["Спред і прослизання", "Кредитне плече", "Різна ліквідність протягом доби"],
      levels: ["Навчитися читати базову валюту та валюту котирування.", "Порівняти спред і умови виконання в різні сесії.", "Зіставити валютну експозицію з валютою майбутніх витрат."],
      faq: [["Чим валютна пара відрізняється від окремої валюти?", "Пара показує ціну однієї валюти в іншій. Курс може змінитися через рух будь-якої з двох валют."], ["Чи сталий спред?", "Ні. Він залежить від ліквідності, часу та умов конкретного способу торгівлі."]],
    },
    acoes: {
      subtitle: "Частка в компанії, оцінка бізнесу та концентрація ризику.",
      definition: "Акція засвідчує частку в компанії. Потенційний дохід може складатися зі зміни ринкової ціни та дивідендів, якщо компанія їх оголошує.",
      mechanism: "На біржі ціна складається зі зустрічних заявок учасників. Фінансові результати й очікування можуть її змінювати, але навіть зростання виручки не гарантує зростання акції. Важливо враховувати маржу, борг і вже закладені в ціну очікування.",
      risks: ["Концентрація в одній компанії", "Нестабільні прибутки та дивіденди", "Низька ліквідність і валютний ризик"],
      levels: ["Відрізнити право на частку в бізнесі від гарантованого доходу.", "Порівняти результати компанії з очікуваннями та її оцінкою.", "Перевірити спільні ризики між бізнесами в портфелі."],
      faq: [["Чи обов’язково компанія виплачує дивіденди?", "Ні. Компанія може скерувати прибуток на інші цілі або зменшити виплати."], ["Чому ціна акції може впасти після хорошого звіту?", "Результат може бути кращим за попередній, але слабшим, ніж очікував ринок."]],
    },
    cripto: {
      subtitle: "Цифрові активи, блокчейн, ліквідність і зберігання.",
      definition: "Криптоактиви охоплюють цифрові активи з різним призначенням. Їхні правила, ризики та права власника залежать від конкретного активу й способу зберігання.",
      mechanism: "Ціни на окремих майданчиках можуть відрізнятися. Доступність торгів цілодобово не означає постійну ліквідність. Спред, комісії, стан мережі й спосіб зберігання впливають на фактичні витрати й можливість виведення.",
      risks: ["Волатильність і тонкий ринок", "Ризик платформи або втрати ключів", "Комісії мережі та ризик протоколу"],
      levels: ["Відрізнити мережу, сам актив і торговельний майданчик.", "Порівняти ліквідність та умови виконання на різних майданчиках.", "Оцінити, хто зберігає активи та що станеться, якщо доступ зникне."],
      faq: [["Чи означає цілодобова торгівля, що можна завжди вийти за бажаною ціною?", "Ні. Кількість зустрічних заявок змінюється, а розмір угоди може вплинути на ціну виконання."], ["Чи всі криптоактиви працюють як Bitcoin?", "Ні. Механізми, права та призначення різняться."]],
    },
    etfs: {
      subtitle: "Біржові фонди, склад портфеля та витрати на володіння.",
      definition: "ETF — фонд, паї якого торгуються на біржі. Деякі фонди відстежують індекс, інші застосовують активну стратегію. Назва фонду не показує всі його позиції та ризики.",
      mechanism: "Біржова ціна паю може відхилятися від вартості чистих активів на пай. Для оцінки фонду варто порівняти базові активи, повні витрати, спред і різницю дохідності з еталоном за однаковий період та в одній валюті.",
      risks: ["Перетин активів між фондами", "Різниця між біржовою ціною та ВЧА", "Витрати й валютна експозиція"],
      levels: ["З’ясувати, що саме входить до кошика фонду.", "Порівняти спред і різницю з еталоном за зіставними даними.", "Перевірити, чи кілька фондів справді розподіляють, а не дублюють ризик."],
      faq: [["Чи кожен ETF добре диверсифікований?", "Ні. Фонд може концентруватися в одній країні, галузі або кількох найбільших компаніях."], ["Чи валюта торгівлі показує увесь валютний ризик?", "Ні. Важливі також базові активи, їхні ринки та політика валютного хеджування."]],
    },
    ouro: {
      subtitle: "Золото як актив: валюта котирування, реальні ставки та форми володіння.",
      definition: "Золото — дорогоцінний метал. Міжнародні ціни часто виражають у доларах США за тройську унцію. Фізичне золото, біржовий фонд і похідний контракт створюють різні зобов’язання й витрати.",
      mechanism: "Реальні процентні ставки, долар, попит та пропозиція можуть впливати на ціну. Зв’язок між цими чинниками не є сталим. Дохідність у місцевій валюті залежить і від руху ціни золота, і від обмінного курсу.",
      risks: ["Коливання курсу й ціни металу", "Зберігання та витрати", "Умови фонду або контракту"],
      levels: ["Перевірити валюту та одиницю котирування.", "Порівняти зміни золота, долара й ставок за тим самим періодом.", "Розділити ризик металу, валюти та форми володіння."],
      faq: [["Чи захищає золото від будь-якого падіння ринку?", "Ні. Золото також може дешевшати й не гарантує захисту в кожному сценарії."], ["Чи платить саме золото відсотки?", "Фізичне золото саме по собі не приносить відсотків або дивідендів."]],
    },
    petroleo: {
      subtitle: "WTI і Brent, запаси, пропозиція та строки ф’ючерсів.",
      definition: "WTI і Brent — орієнтири цін на нафту. Їхні ціни можуть різнитися через характеристики нафти, місце постачання, транспорт і місцеву пропозицію.",
      mechanism: "Ринок реагує на попит, виробництво, запаси та логістику. Ціна ф’ючерсу залежить від строку контракту. Порівнюйте однаковий орієнтир, одиницю виміру й період; дохідність продукту з перенесенням контрактів може не збігатися зі зміною спотової ціни.",
      risks: ["Різні строки поставки", "Стрибки ціни через перебої", "Витрати й ефекти перенесення контрактів"],
      levels: ["Відрізнити WTI від Brent і перевірити одиницю котирування.", "Порівняти ціни різних строків і стежити за даними про запаси.", "Оцінити вплив ціни енергії на витрати, дохід та інші активи."],
      faq: [["Чи WTI та Brent — одна ціна?", "Ні. Це різні орієнтири; різниця між ними може змінюватися."], ["Чи однакова дохідність спотової нафти та фонду на ф’ючерси?", "Не обов’язково. Витрати, строк контракту та його заміна можуть змінити результат."]],
    },
    commodities: {
      subtitle: "Сировинні товари: енергія, метали, врожай і ланцюги постачання.",
      definition: "До сировинних товарів належать енергоносії, метали й сільськогосподарська продукція. Для кожного ринку важливі своя одиниця виміру, якість і місце поставки.",
      mechanism: "Ціни можуть реагувати на врожай, виробничі потужності, запаси й транспортування. Кошик кількох товарів зменшує залежність від одного товару, але його склад може залишатися концентрованим, наприклад в енергетиці.",
      risks: ["Сезонність і погодні умови", "Концентрація в одному секторі", "Валютний ефект і строк контракту"],
      levels: ["Групувати товари за призначенням і одиницями виміру.", "Розділити тимчасові перебої й довші зміни попиту.", "Оцінити спільні ризики між сировиною, компаніями та валютами."],
      faq: [["Чи усі сировинні товари рухаються разом?", "Ні. Наприклад, ціни на зерно й природний газ залежать від різних умов."], ["Чи можна порівнювати ціни без зазначення одиниць?", "Ні. Для зіставлення потрібні однакова одиниця, валюта, строк та зрозумілий орієнтир."]],
    },
  },
  ms: {
    "fundos-imobiliarios": {
      subtitle: "Dana hartanah Brazil (FII): unit, hasil sewa dan risiko kredit.",
      definition: "Fundo de Investimento Imobiliário (FII) ialah struktur dana pelaburan Brazil. Pemegang unit menerima pendedahan kepada portfolio, bukan hak milik ke atas bangunan tertentu. FII Brazil tidak semestinya setara dengan REIT atau dana domestik negara lain.",
      mechanism: "Dana boleh memegang hartanah, instrumen pembiayaan hartanah seperti CRI atau unit dana lain. Di pasaran primer, wang langganan bagi unit baharu masuk kepada dana; di pasaran sekunder, pembeli membayar pemegang unit yang menjual. Keuntungan perakaunan, aliran tunai dan agihan ialah ukuran berbeza.",
      risks: ["Kekosongan dan kebergantungan kepada penyewa", "Risiko kredit peminjam dan kecairan", "Perubahan kadar faedah dan harga unit"],
      levels: ["Semak dasar dana dan kenal pasti punca pendapatannya.", "Bandingkan hasil berulang dan agihan sekali sahaja bagi tempoh yang sama.", "Periksa kepekatan pada penyewa, peminjam, jenis aset dan mata wang."],
      faq: [["Adakah FII menjamin pendapatan bulanan?", "Tidak. Agihan bergantung pada prestasi, perbelanjaan, keadaan portfolio dan peraturan dana."], ["Bolehkah peraturan FII Brazil digunakan terus untuk pasaran lain?", "Tidak. Bandingkan bidang kuasa, bentuk undang-undang dan dokumen produk terlebih dahulu."]],
    },
    forex: {
      subtitle: "Pasangan mata wang, sesi dagangan dan risiko kadar pertukaran.",
      definition: "Dalam pasaran forex, satu mata wang ditukar dengan mata wang lain. Kadar EUR/USD menunjukkan berapa dolar AS untuk satu euro. Ia ialah nisbah antara dua mata wang, bukan harga satu mata wang secara berasingan.",
      mechanism: "Aktiviti dagangan berubah antara sesi Asia, Eropah dan Amerika. Perbezaan kadar faedah, data ekonomi dan kecairan boleh mempengaruhi kadar serta pelaksanaan urus niaga. Pertukaran mata wang lani tidak mempunyai syarat yang sama seperti kontrak derivatif atas pasangan yang sama.",
      risks: ["Jurang bida-tawar dan gelinciran harga", "Leveraj", "Kecairan berbeza mengikut sesi"],
      levels: ["Kenal pasti mata wang asas dan mata wang sebut harga.", "Bandingkan jurang harga dan pelaksanaan merentas sesi.", "Padankan pendedahan mata wang dengan mata wang perbelanjaan akan datang."],
      faq: [["Apakah bezanya pasangan mata wang dengan satu mata wang?", "Pasangan menunjukkan harga satu mata wang dalam mata wang lain. Perubahan pada mana-mana mata wang itu boleh menggerakkan kadarnya."], ["Adakah jurang bida-tawar sentiasa sama?", "Tidak. Ia bergantung pada kecairan, masa dan syarat dagangan."]],
    },
    acoes: {
      subtitle: "Pemilikan syarikat, penilaian perniagaan dan kepekatan risiko.",
      definition: "Saham mewakili sebahagian pemilikan syarikat. Pulangan boleh datang daripada perubahan harga pasaran dan dividen, jika syarikat mengisytiharkannya.",
      mechanism: "Harga di bursa terbentuk apabila pesanan pembeli dan penjual bertemu. Keputusan kewangan serta jangkaan pasaran boleh mengubah harga. Namun pertumbuhan hasil tidak menjamin kenaikan saham; margin, hutang dan jangkaan yang sudah tercermin dalam harga juga penting.",
      risks: ["Kepekatan pada satu syarikat", "Keuntungan dan dividen yang berubah-ubah", "Kecairan rendah dan risiko mata wang"],
      levels: ["Bezakan pemilikan syarikat daripada pendapatan terjamin.", "Bandingkan prestasi syarikat dengan jangkaan pasaran dan penilaiannya.", "Kenal pasti risiko bersama antara syarikat dalam portfolio."],
      faq: [["Adakah syarikat wajib membayar dividen?", "Tidak. Syarikat boleh menggunakan keuntungannya untuk tujuan lain atau mengurangkan agihan."], ["Mengapa saham boleh jatuh selepas laporan yang baik?", "Keputusannya mungkin lebih baik daripada tempoh sebelumnya, tetapi masih tidak memenuhi jangkaan pasaran."]],
    },
    cripto: {
      subtitle: "Aset digital, rantaian blok, kecairan dan penjagaan aset.",
      definition: "Aset kripto merangkumi aset digital dengan fungsi berbeza. Peraturan, risiko dan hak pemilik bergantung pada aset serta cara ia disimpan.",
      mechanism: "Harga boleh berbeza antara platform. Dagangan sepanjang masa tidak menjamin kecairan sepanjang masa. Jurang bida-tawar, yuran, keadaan rangkaian dan kaedah penyimpanan boleh mempengaruhi kos sebenar dan keupayaan mengeluarkan aset.",
      risks: ["Turun naik dan pasaran cetek", "Risiko platform atau kehilangan kunci", "Yuran rangkaian dan risiko protokol"],
      levels: ["Bezakan rangkaian, aset dan platform dagangan.", "Bandingkan kecairan dan keadaan pelaksanaan antara platform.", "Semak siapa menjaga aset dan apa yang berlaku jika akses hilang."],
      faq: [["Adakah dagangan 24 jam bermakna saya sentiasa boleh menjual pada harga yang dikehendaki?", "Tidak. Bilangan pesanan di sebelah satu lagi berubah, dan saiz urus niaga boleh mempengaruhi harga akhirnya."], ["Adakah semua aset kripto berfungsi seperti Bitcoin?", "Tidak. Mekanisme, hak pemilik dan kegunaannya boleh berbeza."]],
    },
    etfs: {
      subtitle: "Dana dagangan bursa, komposisi portfolio dan kos pegangan.",
      definition: "ETF ialah dana yang unitnya didagangkan di bursa. Ada dana yang menjejaki indeks, manakala yang lain menggunakan strategi aktif. Nama dana tidak menunjukkan semua pegangan atau risikonya.",
      mechanism: "Harga unit di bursa boleh menyimpang daripada nilai aset bersih seunit. Untuk menilai dana, bandingkan aset pendasar, jumlah kos, jurang bida-tawar dan perbezaan pulangan daripada penanda aras bagi tempoh dan mata wang yang sama.",
      risks: ["Pertindihan aset antara dana", "Perbezaan harga pasaran dengan NAB", "Kos dan pendedahan mata wang"],
      levels: ["Semak kandungan sebenar bakul dana.", "Bandingkan jurang harga dan perbezaan daripada penanda aras menggunakan data setanding.", "Semak sama ada beberapa dana menyebarkan risiko atau sekadar mengulang pendedahan yang sama."],
      faq: [["Adakah setiap ETF dipelbagaikan dengan baik?", "Tidak. Sesetengah dana tertumpu pada satu negara, sektor atau beberapa syarikat terbesar."], ["Adakah mata wang dagangan menunjukkan semua risiko pertukaran?", "Tidak. Aset pendasar, pasarannya dan dasar lindung nilai mata wang juga penting."]],
    },
    ouro: {
      subtitle: "Emas sebagai aset: mata wang sebut harga, kadar sebenar dan bentuk pegangan.",
      definition: "Emas ialah logam berharga. Harga antarabangsa biasanya disebut dalam dolar AS bagi setiap auns troy. Emas fizikal, dana yang didagangkan di bursa dan kontrak derivatif mempunyai kos serta obligasi yang berlainan.",
      mechanism: "Kadar faedah sebenar, dolar, permintaan dan penawaran boleh mempengaruhi harga. Hubungannya tidak tetap. Pulangan dalam mata wang tempatan dipengaruhi oleh harga emas dan juga kadar pertukaran.",
      risks: ["Turun naik mata wang dan harga emas", "Penyimpanan dan kos", "Syarat dana atau kontrak"],
      levels: ["Semak mata wang dan unit sebut harga.", "Bandingkan perubahan emas, dolar dan kadar pada tempoh yang sama.", "Bezakan risiko emas, mata wang dan bentuk pegangan."],
      faq: [["Adakah emas melindungi portfolio setiap kali pasaran jatuh?", "Tidak. Harga emas juga boleh jatuh, dan perlindungan tidak dijamin dalam setiap keadaan."], ["Adakah emas itu sendiri membayar faedah?", "Emas fizikal tidak menghasilkan faedah atau dividen."]],
    },
    petroleo: {
      subtitle: "WTI dan Brent, inventori, bekalan dan tempoh kontrak niaga hadapan.",
      definition: "WTI dan Brent ialah penanda aras harga minyak mentah. Harganya boleh berbeza disebabkan ciri minyak, lokasi penghantaran, pengangkutan dan bekalan setempat.",
      mechanism: "Pasaran bertindak balas terhadap permintaan, pengeluaran, inventori dan logistik. Harga niaga hadapan bergantung pada tempoh kontrak. Bandingkan penanda aras, unit dan tempoh yang sama; pulangan produk yang menggantikan kontrak hampir matang mungkin berbeza daripada perubahan harga lani.",
      risks: ["Tarikh penghantaran yang berbeza", "Lonjakan harga apabila bekalan terganggu", "Kesan dan kos penggantian kontrak"],
      levels: ["Bezakan WTI daripada Brent dan semak unit sebut harga.", "Bandingkan harga pada beberapa tempoh kontrak dan semak data inventori.", "Nilai kesan harga tenaga kepada perbelanjaan, pendapatan dan aset lain."],
      faq: [["Adakah WTI dan Brent menggunakan satu harga?", "Tidak. Ia penanda aras yang berlainan, dan jurang harganya boleh berubah."], ["Adakah pulangan minyak lani sama dengan dana niaga hadapan?", "Tidak semestinya. Kos, tempoh kontrak dan penggantian kontrak boleh mengubah pulangan."]],
    },
    commodities: {
      subtitle: "Komoditi: tenaga, logam, hasil pertanian dan rantaian bekalan.",
      definition: "Komoditi termasuk tenaga, logam dan hasil pertanian. Setiap pasaran mempunyai unit, gred dan lokasi penghantaran tersendiri.",
      mechanism: "Harga boleh berubah mengikut hasil tuaian, kapasiti pengeluaran, inventori dan pengangkutan. Bakul yang mengandungi pelbagai komoditi boleh mengurangkan kebergantungan pada satu produk, tetapi masih boleh tertumpu pada satu sektor, misalnya tenaga.",
      risks: ["Kesan musim dan cuaca", "Kepekatan pada satu sektor", "Kesan mata wang dan tempoh kontrak"],
      levels: ["Kelompokkan produk mengikut kegunaan dan unit ukuran.", "Bezakan gangguan sementara daripada perubahan permintaan yang lebih lama.", "Kenal pasti risiko bersama antara komoditi, syarikat dan mata wang."],
      faq: [["Adakah harga semua komoditi bergerak seiring?", "Tidak. Sebagai contoh, bijirin dan gas asli dipengaruhi oleh keadaan yang berlainan."], ["Bolehkah harga dibandingkan tanpa unit ukuran?", "Tidak. Gunakan unit, mata wang dan tempoh yang setanding serta penanda aras yang jelas."]],
    },
  },
} satisfies Record<NativeMarketLocale, Record<NativeMarketSlug, MarketGuide>>;
