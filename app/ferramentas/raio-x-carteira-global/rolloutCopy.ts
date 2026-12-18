type Locale = "uk" | "ms";
const translations = {
  uk: {
    general: [
      "Освітній інструмент", "Аналіз глобального портфеля", "Дізнайтеся, куди вкладено ваші гроші, які ринки переважають у портфелі й де зосереджені ваші активи.",
      "Додайте інвестиції за класом активів, країною, валютою, типом активу й установою. Графіки покажуть концентрацію, диверсифікацію, ризик зберігання та розподіл у світі.",
      "Як користуватися інструментом", "Не потрібно бути фахівцем. Укажіть, скільки маєте в кожному типі інвестицій. Інструмент упорядкує дані й покаже розподіл.",
      "Якщо більшість коштів зосереджено на одному ринку, в одній країні, валюті чи установі, портфель може бути концентрованим. Розподіл між активами, країнами, валютами й установами дає ширший погляд на капітал.",
      "Заповніть дані портфеля", "Додайте суми за класами активів. Що точніші дані, то краще видно концентрацію, зберігання та диверсифікацію.",
      "Інвестована сума", "Валюта", "Основна країна", "Тип або основний актив", "Примітка (необов’язково)", "Наприклад: глобальний ETF, резерв на нові можливості, довгострокова позиція…",
      "Результати аналізу портфеля", "З’ясуйте, де портфель найбільше зосереджений, яка частка припадає на міжнародні активи та як Varejo Investidor оцінює диверсифікацію.",
      "Загальний капітал портфеля", "Найбільша частка за класом активів", "Найбільша частка за країною", "Найбільша частка за валютою", "Найбільша частка за типом активу", "Міжнародна частка", "Частка в сильних валютах", "Частка ризикових активів", "Рівень диверсифікації", "Класифікація Varejo Investidor",
      "Візуальний огляд портфеля", "Графіки показують розподіл капіталу. Вони допомагають помітити концентрацію, яка зазвичай не впадає в око.", "Розподіл за класом активів", "Розподіл за країною", "Розподіл за валютою", "Розподіл за типом активу",
      "Світова карта портфеля", "Складові портфеля", "Карта глобального розподілу", "Подивіться, як активи розподілені за регіонами. Оцініть, наскільки портфель залежить від однієї країни.",
      "Погляд Formiga, Lobo й Harpia", "Класифікація враховує концентрацію, сильні валюти, міжнародну експозицію та розподіл між активами. Вона характеризує структуру портфеля, а не його дохідність.",
      "Поточний профіль портфеля", "Інструмент оцінює, що переважає в портфелі: ліквідність, зростання, захист чи глобальна експозиція.",
      "Попередження про концентрацію", "Освітні рекомендації", "Краще зрозумійте структуру свого капіталу.", "Скористайтеся аналізом, щоб краще зрозуміти портфель. Освітні матеріали й огляди світових ринків доступні в каналі Formiga.",
      "Відкрити канал Formiga", "Переглянути послуги", "Освітній інструмент. Не є рекомендацією купувати, продавати чи змінювати розподіл активів. Результати повністю залежать від внесених вами даних і допомагають зрозуміти структуру, диверсифікацію та ризики портфеля.",
      "Недостатньо даних", "Концентрація", "Захищений капітал", "Глобальний погляд", "Щомісячний перегляд", "Залежність від місцевого ринку",
    ],
    cards: ["Загальний капітал","Клас активів","Країна","Валюта","Тип або актив","Диверсифікація"],
    cardDescriptions: ["Сума всіх ваших інвестицій.","Показує, чи вкладено кошти в інструменти з фіксованим доходом, акції, ETF, криптоактиви, Форекс, фонди нерухомості чи інші ринки.","Показує, від яких економік залежить ваш капітал.","Показує, чи залежить портфель лише від місцевої валюти, чи має міжнародну експозицію.","Показує, чи зосереджено капітал в одному типі активів, наприклад у Bitcoin, казначейських облігаціях США, глобальних ETF чи іноземних акціях.","Показує, чи залежить портфель від кількох активів, чи розподілений ширше."],
    levelDescriptions: ["Портфель досі концентрований і сильно залежить від місцевої валюти або кількох класів активів.","Портфель у процесі змін: помірна диверсифікація і певна міжнародна експозиція.","Збалансованіший портфель із сильними валютами, різними класами активів та ширшим міжнародним охопленням."],
    assets: [["Інструменти з фіксованим доходом","Державні папери, CDB, облігації, казначейські папери США та інші місцеві або міжнародні інструменти з фіксованим доходом."],["Фонди нерухомості","Бразильські FII, REIT та інші активи нерухомості."],["Акції","Компанії, акції яких котируються на біржі."],["ETF","Біржові фонди на індекси, галузі, країни чи стратегії."],["Криптоактиви","Bitcoin, Ethereum, стейблкоїни та інші криптоактиви."],["Форекс","Капітал для угод або експозиції до світових валют."],["Сировинні товари","Золото, нафта, срібло, мідь, сільськогосподарські товари й інші природні ресурси."],["Готівка та резерв","Доступні гроші, негайна ліквідність чи резерв на непередбачені витрати."],["Інше","Решта інвестицій, які не належать до перелічених категорій."]],
    custody: ["Банки","Брокери","Міжнародні брокери","Криптобіржі","Форекс-брокери","Самостійне зберігання","Інше"],
    regions: ["Північна Америка","Латинська Америка","Європа","Близький Схід","Азія","Глобально"],
    global: "Глобальні або міжнародні активи",
  },
  ms: {
    general: [
      "Alat pendidikan", "Analisis portfolio global", "Ketahui tempat wang anda dilaburkan, pasaran yang mendominasi portfolio dan cara kekayaan anda diagihkan di seluruh dunia.",
      "Masukkan pelaburan mengikut kelas aset, negara, mata wang, jenis aset dan institusi. Alat menukarkan maklumat kepada carta untuk menunjukkan tumpuan, kepelbagaian, risiko penjagaan aset dan kedudukan global.",
      "Cara menggunakan alat ini", "Anda tidak perlu menjadi pakar. Masukkan jumlah bagi setiap jenis pelaburan. Alat menyusun data dan memaparkan agihannya.",
      "Jika kebanyakan wang berada dalam satu pasaran, negara, mata wang atau institusi, portfolio mungkin terlalu tertumpu. Agihan antara aset, negara, mata wang dan penyedia penjagaan memberi gambaran yang lebih luas.",
      "Masukkan butiran portfolio", "Tambahkan nilai bagi setiap kelas aset. Data yang lebih tepat menghasilkan gambaran yang lebih baik tentang tumpuan, penjagaan aset dan kepelbagaian.",
      "Jumlah dilaburkan", "Mata wang", "Negara utama", "Jenis atau aset utama", "Catatan pilihan", "Contoh: ETF global, tunai untuk peluang baharu, kedudukan jangka panjang…",
      "Hasil analisis portfolio", "Lihat tumpuan portfolio, bahagian pendedahan antarabangsa dan cara Varejo Investidor mengelaskan kepelbagaian anda.",
      "Jumlah modal portfolio", "Tumpuan terbesar mengikut kelas aset", "Tumpuan terbesar mengikut negara", "Tumpuan terbesar mengikut mata wang", "Tumpuan terbesar mengikut jenis aset", "Bahagian antarabangsa", "Bahagian dalam mata wang kukuh", "Bahagian aset berisiko", "Tahap kepelbagaian", "Pengelasan Varejo Investidor",
      "Paparan portfolio", "Carta menunjukkan cara modal anda diagihkan. Gunakannya untuk mengenal pasti tumpuan yang mungkin terlepas pandang.", "Agihan mengikut kelas aset", "Agihan mengikut negara", "Agihan mengikut mata wang", "Agihan mengikut jenis atau aset",
      "Peta dunia portfolio", "Tonggak portfolio", "Paparan peta global", "Lihat agihan portfolio mengikut rantau. Semak sejauh mana portfolio anda bergantung pada satu negara.",
      "Perspektif Formiga, Lobo dan Harpia", "Pengelasan mengambil kira tumpuan, mata wang kukuh, pendedahan antarabangsa dan agihan aset. Ia menilai struktur kekayaan, bukan prestasi.",
      "Profil portfolio semasa", "Alat menganggar ciri yang paling ketara dalam portfolio, sama ada kecairan, pertumbuhan, perlindungan atau pendedahan global.",
      "Amaran tumpuan", "Cadangan pendidikan", "Kenali struktur kekayaan anda dengan lebih jelas.", "Gunakan analisis ini untuk memahami portfolio. Saluran Formiga menyediakan analisis ekonomi, kandungan pendidikan dan perkembangan pasaran global.",
      "Buka saluran Formiga", "Terokai perkhidmatan", "Alat pendidikan. Analisis ini bukan saranan untuk membeli, menjual atau mengimbang semula portfolio. Hasil bergantung sepenuhnya pada input anda dan membantu anda memahami struktur, kepelbagaian dan risiko portfolio.",
      "Data tidak mencukupi", "Tumpuan", "Kekayaan terlindung", "Pandangan global", "Semakan bulanan", "Kebergantungan pada pasaran tempatan",
    ],
    cards: ["Jumlah modal","Kelas aset","Negara","Mata wang","Jenis atau aset","Kepelbagaian"],
    cardDescriptions: ["Jumlah semua pelaburan anda.","Menunjukkan sama ada dana anda berada dalam pendapatan tetap, saham, ETF, aset kripto, Forex, dana hartanah atau pasaran lain.","Menunjukkan ekonomi tempat kekayaan anda terdedah.","Menunjukkan sama ada portfolio bergantung pada mata wang tempatan sahaja atau turut mempunyai pendedahan antarabangsa.","Menunjukkan sama ada modal tertumpu pada satu jenis aset, seperti Bitcoin, sekuriti Perbendaharaan AS, ETF global atau saham antarabangsa.","Menunjukkan sama ada portfolio bergantung pada beberapa aset atau diagihkan dengan lebih meluas."],
    levelDescriptions: ["Portfolio masih tertumpu, dengan kebergantungan tinggi pada mata wang tempatan atau beberapa kelas aset.","Portfolio dalam peralihan, dengan kepelbagaian sederhana dan sedikit pendedahan antarabangsa.","Portfolio lebih seimbang dengan mata wang kukuh, pelbagai aset dan jangkauan antarabangsa yang lebih luas."],
    assets: [["Pendapatan tetap","Sekuriti kerajaan, CDB, bon, sekuriti Perbendaharaan AS dan instrumen pendapatan tetap tempatan atau antarabangsa."],["Dana hartanah","FII Brazil, REIT dan aset berkaitan hartanah."],["Saham","Syarikat tersenarai di bursa saham."],["ETF","Dana dagangan bursa yang mewakili indeks, sektor, negara atau strategi."],["Aset kripto","Bitcoin, Ethereum, syiling stabil dan aset kripto lain."],["Forex","Modal untuk dagangan atau pendedahan kepada mata wang global."],["Komoditi","Emas, minyak, perak, tembaga, hasil pertanian dan aset berkaitan sumber asli."],["Tunai dan rizab","Tunai tersedia, kecairan segera atau dana kecemasan."],["Lain-lain","Pelaburan lain yang tidak termasuk dalam kategori di atas."]],
    custody: ["Bank","Broker","Broker antarabangsa","Bursa kripto","Broker Forex","Penjagaan sendiri","Lain-lain"],
    regions: ["Amerika Utara","Amerika Latin","Eropah","Timur Tengah","Asia","Global"],
    global: "Global atau antarabangsa",
  },
};

export function portfolioRolloutCopy(locale: Locale) {
  const item = translations[locale];
  const pick = <K extends string>(keys: K[], values: string[]) => Object.fromEntries(keys.map((k,i) => [k, values[i]])) as Record<K,string>;
  const cardKeys = ["capital","assetClass","country","currency","sector","diversification"] as const;
  return {
    copy: {
      ...pick(["eyebrow","title","subtitle","intro","howTitle","howTextA","howTextB","formTitle","formText","valueInvested","investedCurrency","mainCountry","mainSector","optionalNote","optionalPlaceholder","resultsTitle","resultsText","totalCapital","topAsset","topCountry","topCurrency","topSector","internationalShare","strongCurrencyShare","riskAssetsShare","diversificationLevel","varejoClassification","chartsTitle","chartsText","byAsset","byCountry","byCurrency","bySector","globalMap","pillars","mapTitle","mapText","levelsTitle","levelsText","behaviorTitle","behaviorText","alertsTitle","recommendationsTitle","ctaTitle","ctaText","formigaButton","servicesButton","disclaimer","noData","concentrationLabel","protectedCapital","globalVision","monthlyReview","localDependency"], item.general),
      cards: pick([...cardKeys],item.cards), cardDescriptions: pick([...cardKeys],item.cardDescriptions),
      levelNames: {formiga:"Formiga",lobo:"Lobo",harpia:"Harpia"},
      levelDescriptions: pick(["formiga","lobo","harpia"],item.levelDescriptions),
    },
    assets: item.assets, global: item.global,
    custodyCategoryLabels: pick(["bank","broker","internationalBroker","exchange","forexBroker","selfCustody","other"],item.custody),
    regionNames: pick(["northAmerica","latinAmerica","europe","middleEast","asia","global"],item.regions),
  };
}

export const portfolioLabels: Record<Locale, Record<string,string>> = {
  uk: {
    "Debêntures":"Корпоративні облігації", "Bonds":"Облігації", "Treasuries":"Казначейські папери США", "Renda fixa internacional":"Міжнародні інструменти з фіксованим доходом", "Caixa remunerado":"Грошовий залишок із відсотками", "Outro":"Інше",
    "FIIs de tijolo":"Бразильські FII з фізичними об’єктами", "FIIs de papel":"Бразильські FII з борговими паперами", "FIIs híbridos":"Гібридні бразильські FII", "Fundos imobiliários internacionais":"Міжнародні фонди нерухомості",
    "Tecnologia":"Технології","Bancos":"Банки","Energia":"Енергетика","Petróleo e gás":"Нафта й газ","Mineração":"Видобуток","Saúde":"Охорона здоров’я","Consumo":"Споживчий сектор","Indústria":"Промисловість","Infraestrutura":"Інфраструктура","Agronegócio":"Агробізнес","Dividendos":"Дивіденди","Small caps":"Мала капіталізація","Blue chips":"Провідні компанії","Ações internacionais":"Міжнародні акції",
    "Mercados emergentes":"Ринки, що розвиваються","ETFs de dividendos":"Дивідендні ETF","ETFs de tecnologia":"Технологічні ETF","ETFs de renda fixa":"ETF з фіксованим доходом","ETFs de commodities":"Сировинні ETF","ETFs de cripto":"Крипто-ETF","ETFs globais":"Глобальні ETF",
    "Stablecoins":"Стейблкоїни","Memecoins":"Мемкоїни","Tokens de exchange":"Токени бірж","Criptoativos diversificados":"Диверсифіковані криптоактиви","Índices":"Індекси","Conta operacional Forex":"Торговий рахунок Форекс",
    "Ouro":"Золото","Prata":"Срібло","Petróleo":"Нафта","Gás natural":"Природний газ","Cobre":"Мідь","Minério de ferro":"Залізна руда","Soja":"Соя","Milho":"Кукурудза","Café":"Кава","Trigo":"Пшениця","Algodão":"Бавовна","Commodities agrícolas":"Сільськогосподарські товари","Commodities metálicas":"Метали","Commodities energéticas":"Енергетичні товари",
    "Conta corrente":"Поточний рахунок","Conta remunerada":"Рахунок із відсотками","Poupança":"Ощадний рахунок","Fundo DI":"Бразильський фонд DI","Stablecoin":"Стейблкоїн","Dólar em conta":"Доларовий рахунок","Reserva em espécie":"Готівковий резерв",
    "Previdência privada":"Приватне пенсійне забезпечення","Empresa própria":"Власний бізнес","Imóveis físicos":"Фізична нерухомість","Terrenos":"Земельні ділянки","Participações privadas":"Частки в приватних компаніях","Startups":"Стартапи","Consórcio":"Бразильська програма групового фінансування (consórcio)","Seguro com reserva":"Страхування з накопиченням",
    "Banco":"Банк","Corretora":"Брокер","Plataforma internacional":"Міжнародна платформа","Corretora brasileira":"Бразильський брокер","Corretora americana":"Американський брокер","Corretora internacional":"Міжнародний брокер","Carteira própria":"Власний гаманець","Cold wallet":"Холодний гаманець","Corretora Forex":"Форекс-брокер","Corretora de futuros":"Ф’ючерсний брокер","Carteira digital":"Цифровий гаманець","Conta internacional":"Міжнародний рахунок","Exchange":"Криптобіржа","Empresa":"Компанія","Imóvel próprio":"Власна нерухомість","Contrato privado":"Приватний договір",
    "Base para o diagnóstico":"База для аналізу","Moeda de referência":"Валюта звітності","País de referência para a exposição internacional":"Базова країна для розрахунку міжнародної експозиції",
    "Informe cada valor na moeda original. Para calcular o total e a concentração em uma única moeda, use taxas do mesmo dia. As taxas são inseridas manualmente e não são cotações em tempo real.":"Укажіть кожну суму в її первісній валюті. Для розрахунку підсумку й концентрації в одній валюті використовуйте курси за одну дату. Курси вводяться вручну, це не поточні котирування.",
    "Os valores e câmbios carregados no exemplo são ilustrativos. Revise as taxas antes de usar seus próprios dados.":"Суми й курси у зразку ілюстративні. Перевірте курси перед підстановкою власних даних.",
    "Complete as taxas positivas para liberar o total e a análise.":"Для підсумку й аналізу введіть додатні обмінні курси.",
    "Capital total preenchido":"Загальний внесений капітал","Classes preenchidas":"Заповнені класи","Países diferentes":"Різні країни","Moedas diferentes":"Різні валюти","Instituições diferentes":"Різні установи","Valor total":"Загальна сума","Ex.: 1.000,00":"Напр.: 1 000,00","Onde está investido":"Де зберігаються активи",
    "Maior concentração por instituição":"Найбільша частка за установою","Percentual em bancos":"Частка в банках","Percentual em corretoras":"Частка у брокерів","Percentual em exchanges":"Частка на біржах","Percentual em corretoras Forex":"Частка у Форекс-брокерів","Percentual em carteira própria":"Частка на самостійному зберіганні",
    "Distribuição por local de custódia":"Розподіл за місцем зберігання","Mostra onde a carteira está guardada · diversificação em ativos não elimina concentração institucional.":"Показує, де зберігаються активи. Диверсифікація активів не усуває концентрації в окремій установі.",
    "· sua classificação":"· ваш рівень","Recomendado":"Рекомендовано","Nenhum alerta forte de concentração foi identificado com os valores preenchidos.":"За внесеними даними значної концентрації не виявлено.",
  },
  ms: {
    "Debêntures":"Debentur", "Bonds":"Bon", "Treasuries":"Sekuriti Perbendaharaan AS", "Renda fixa internacional":"Pendapatan tetap antarabangsa", "Caixa remunerado":"Baki tunai berfaedah", "Outro":"Lain-lain",
    "FIIs de tijolo":"FII Brazil yang memegang hartanah fizikal", "FIIs de papel":"FII Brazil yang memegang sekuriti hutang", "FIIs híbridos":"FII hibrid Brazil", "Fundos imobiliários internacionais":"Dana hartanah antarabangsa",
    "Tecnologia":"Teknologi","Bancos":"Bank","Energia":"Tenaga","Petróleo e gás":"Minyak dan gas","Mineração":"Perlombongan","Saúde":"Penjagaan kesihatan","Consumo":"Sektor pengguna","Indústria":"Industri","Infraestrutura":"Infrastruktur","Agronegócio":"Agriperniagaan","Dividendos":"Dividen","Small caps":"Permodalan kecil","Blue chips":"Saham mewah","Ações internacionais":"Saham antarabangsa",
    "Mercados emergentes":"Pasaran sedang pesat membangun","ETFs de dividendos":"ETF dividen","ETFs de tecnologia":"ETF teknologi","ETFs de renda fixa":"ETF pendapatan tetap","ETFs de commodities":"ETF komoditi","ETFs de cripto":"ETF kripto","ETFs globais":"ETF global",
    "Stablecoins":"Syiling stabil","Memecoins":"Syiling meme","Tokens de exchange":"Token bursa","Criptoativos diversificados":"Aset kripto terpelbagai","Índices":"Indeks","Conta operacional Forex":"Akaun dagangan Forex",
    "Ouro":"Emas","Prata":"Perak","Petróleo":"Minyak mentah","Gás natural":"Gas asli","Cobre":"Tembaga","Minério de ferro":"Bijih besi","Soja":"Kacang soya","Milho":"Jagung","Café":"Kopi","Trigo":"Gandum","Algodão":"Kapas","Commodities agrícolas":"Komoditi pertanian","Commodities metálicas":"Komoditi logam","Commodities energéticas":"Komoditi tenaga",
    "Conta corrente":"Akaun semasa","Conta remunerada":"Akaun berfaedah","Poupança":"Akaun simpanan","Fundo DI":"Dana DI Brazil","Stablecoin":"Syiling stabil","Dólar em conta":"Akaun dalam dolar","Reserva em espécie":"Rizab tunai fizikal",
    "Previdência privada":"Skim persaraan swasta","Empresa própria":"Perniagaan sendiri","Imóveis físicos":"Hartanah fizikal","Terrenos":"Tanah","Participações privadas":"Pegangan ekuiti swasta","Startups":"Syarikat pemula","Consórcio":"Pembiayaan berkumpulan Brazil (consórcio)","Seguro com reserva":"Insurans dengan simpanan",
    "Banco":"Bank","Corretora":"Broker","Plataforma internacional":"Platform antarabangsa","Corretora brasileira":"Broker Brazil","Corretora americana":"Broker Amerika Syarikat","Corretora internacional":"Broker antarabangsa","Carteira própria":"Dompet sendiri","Cold wallet":"Dompet luar talian","Corretora Forex":"Broker Forex","Corretora de futuros":"Broker niaga hadapan","Carteira digital":"Dompet digital","Conta internacional":"Akaun antarabangsa","Exchange":"Bursa kripto","Empresa":"Syarikat","Imóvel próprio":"Hartanah sendiri","Contrato privado":"Kontrak swasta",
    "Base para o diagnóstico":"Asas analisis","Moeda de referência":"Mata wang pelaporan","País de referência para a exposição internacional":"Negara rujukan untuk mengira pendedahan antarabangsa",
    "Informe cada valor na moeda original. Para calcular o total e a concentração em uma única moeda, use taxas do mesmo dia. As taxas são inseridas manualmente e não são cotações em tempo real.":"Masukkan setiap amaun dalam mata wang asalnya. Gunakan kadar pada tarikh yang sama untuk mengira jumlah dan bahagian dalam satu mata wang pelaporan. Kadar dimasukkan secara manual, bukan sebut harga masa nyata.",
    "Os valores e câmbios carregados no exemplo são ilustrativos. Revise as taxas antes de usar seus próprios dados.":"Amaun dan kadar pertukaran yang dimuatkan dalam contoh hanya untuk ilustrasi. Semak kadar sebelum menggunakan data anda sendiri.",
    "Complete as taxas positivas para liberar o total e a análise.":"Masukkan kadar pertukaran positif untuk mengira jumlah dan hasil analisis.",
    "Capital total preenchido":"Jumlah modal dimasukkan","Classes preenchidas":"Kelas yang diisi","Países diferentes":"Bilangan negara berbeza","Moedas diferentes":"Bilangan mata wang berbeza","Instituições diferentes":"Bilangan institusi berbeza","Valor total":"Jumlah nilai","Ex.: 1.000,00":"Contoh: 1,000.00","Onde está investido":"Tempat aset disimpan",
    "Maior concentração por instituição":"Tumpuan terbesar mengikut institusi","Percentual em bancos":"Bahagian di bank","Percentual em corretoras":"Bahagian di broker","Percentual em exchanges":"Bahagian di bursa kripto","Percentual em corretoras Forex":"Bahagian di broker Forex","Percentual em carteira própria":"Bahagian dalam penjagaan sendiri",
    "Distribuição por local de custódia":"Agihan mengikut tempat penjagaan aset","Mostra onde a carteira está guardada · diversificação em ativos não elimina concentração institucional.":"Menunjukkan tempat aset disimpan. Kepelbagaian aset tidak menghapuskan tumpuan pada satu institusi.",
    "· sua classificação":"· tahap anda","Recomendado":"Disyorkan","Nenhum alerta forte de concentração foi identificado com os valores preenchidos.":"Tiada tumpuan ketara dikesan berdasarkan nilai yang dimasukkan.",
  }
};

export const portfolioDynamic = {
  uk: {
    form: { expand:"Розгорнути всі класи активів", demo:"Завантажити навчальний приклад", clear:"Очистити портфель", progress:"Повнота аналізу", saved:"Ваші дані зберігаються в цьому браузері." },
    runtime: {
      behavior: {growth:"Портфель орієнтований на зростання й допускає вищу мінливість.",global:"Портфель зосереджений на глобальному захисті та сильних валютах.",singleCurrency:"Портфель досі сильно залежить від однієї валюти.",balanced:"Збалансоване поєднання ліквідності, зростання й міжнародної експозиції."},
      alerts: {asset60:"Щонайменше 60% портфеля зосереджено в одному класі активів.",country70:"Географічна експозиція дуже зосереджена в одній країні.",currency75:"Портфель сильно залежить від однієї валюти.",risk60:"Ризикові активи становлять щонайменше 60% зазначеного капіталу.",intlLow:"Міжнародна частка поки невелика для глобального підходу до капіталу.",custody80:"Значна концентрація в одній установі.",exchange70:"Висока залежність від криптобірж.",bank70:"Висока залежність від місцевої фінансової системи.",selfCustody:"Виявлено частку активів на самостійному зберіганні."},
      recommendations: {diversify:"Вивчіть інші класи активів, перш ніж прагнути більшої дохідності.",international:"Розгляньте міжнародну експозицію, щоб зменшити залежність від одного економічного середовища.",strongCurrency:"Сильні валюти можуть допомогти захистити капітал, якщо місцева валюта слабшає.",riskHigh:"Більша частка готівки або інструментів з фіксованим доходом може знизити емоційне навантаження в періоди нестабільності.",good:"Портфель уже має широкий розподіл. Регулярно переглядайте структуру й коригуйте її відповідно до своїх цілей."},
      pillars: {liquidity:"Ліквідність",income:"Дохід",growth:"Зростання",protection:"Захист",globalExposure:"Глобальна експозиція",risk:"Ризик",diversification:"Диверсифікація"},
    },
  },
  ms: {
    form: { expand:"Kembangkan semua kelas aset", demo:"Muatkan contoh pembelajaran", clear:"Kosongkan portfolio", progress:"Kelengkapan analisis", saved:"Nilai yang anda masukkan disimpan dalam pelayar ini." },
    runtime: {
      behavior: {growth:"Portfolio mengutamakan pertumbuhan dan menerima turun naik yang lebih tinggi.",global:"Portfolio mengutamakan perlindungan global dan mata wang kukuh.",singleCurrency:"Portfolio masih banyak bergantung pada satu mata wang.",balanced:"Gabungan kecairan, pertumbuhan dan pendedahan antarabangsa yang seimbang."},
      alerts: {asset60:"Sekurang-kurangnya 60% portfolio tertumpu pada satu kelas aset.",country70:"Pendedahan geografi sangat tertumpu di satu negara.",currency75:"Portfolio banyak bergantung pada satu mata wang.",risk60:"Aset berisiko mewakili sekurang-kurangnya 60% modal yang dimasukkan.",intlLow:"Pendedahan antarabangsa masih rendah bagi pendekatan kekayaan global.",custody80:"Tumpuan tinggi pada satu institusi.",exchange70:"Kebergantungan tinggi pada bursa kripto.",bank70:"Kebergantungan tinggi pada sistem kewangan tempatan.",selfCustody:"Pendedahan kepada penjagaan sendiri dikesan."},
      recommendations: {diversify:"Pelajari lebih banyak kelas aset sebelum mengejar pulangan yang lebih tinggi.",international:"Pertimbangkan untuk mengkaji pendedahan antarabangsa bagi mengurangkan pergantungan pada persekitaran ekonomi yang sama.",strongCurrency:"Mata wang kukuh boleh membantu melindungi kekayaan apabila mata wang tempatan lemah.",riskHigh:"Peruntukan tunai atau pendapatan tetap yang lebih besar boleh mengurangkan tekanan emosi ketika pasaran tidak menentu.",good:"Portfolio sudah mempunyai agihan yang meluas. Semak struktur secara berkala dan sesuaikannya dengan matlamat anda."},
      pillars: {liquidity:"Kecairan",income:"Pendapatan",growth:"Pertumbuhan",protection:"Perlindungan",globalExposure:"Pendedahan global",risk:"Risiko",diversification:"Kepelbagaian"},
    },
  },
} as const;
