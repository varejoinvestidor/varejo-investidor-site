import type { CommodityReadingContent } from "./commodityReadingCases";
import type { NativeMarketLocale, NativeMarketSlug } from "./marketUkMsCopy";

type Reading = Omit<CommodityReadingContent,"eyebrow"|"monitorTitle"|"disclaimer">;

const cases = {
  "uk": {
    "commodities": {
      "title": "Спотова ціна не дорівнює дохідності стратегії",
      "caseTitle": "Як може впасти ф’ючерс за сталої спотової ціни?",
      "scenario": "Припустімо, спотова ціна сировини — US$ 100, а ф’ючерс коштує US$ 105. Розгляньмо довгу позицію за цим контрактом. На момент завершення контракту спотова ціна лишається US$ 100, і ціна ф’ючерсу наближається до цього рівня.",
      "takeaway": "Контракт подешевшав на US$ 5 за одиницю, або на 4,76% від початкового котирування, хоча спотова ціна не змінилася. Це не дохідність на внесену маржу й не дохідність фонду, яка залежить від заміни контрактів, забезпечення й витрат.",
      "monitor": [
        {
          "title": "Ф’ючерсна крива",
          "detail": "Порівняйте ціни за різними строками та зміну розривів між ними."
        },
        {
          "title": "Фізична пропозиція й запаси",
          "detail": "Зіставте запаси, сезонність і транспортні обмеження, щоб зрозуміти різницю між поточною й майбутньою поставкою."
        },
        {
          "title": "Інструмент і заміна контракту",
          "detail": "Перевірте, який контракт відстежує продукт, коли його замінює та які витрати відокремлюють його від спотової ціни."
        }
      ]
    },
    "ouro": {
      "title": "Зростання золота в доларах може обернутися падінням у реалах",
      "caseTitle": "Золото в доларах +5%, долар у реалах −5%",
      "scenario": "Припустімо, ціна золота зростає з US$ 2.000 до US$ 2.100 за тройську унцію, а долар падає з R$ 5,00 до R$ 4,75. Без валютного хеджу ціна в перерахунку знижується з R$ 10.000 до R$ 9.975 за унцію до витрат.",
      "takeaway": "У доларах золото зросло на 5%, а в бразильських реалах знизилося на 0,25%. Зміни перемножуються: 1,05 × 0,95 = 0,9975. Реальна дохідність може пояснити ціну в доларах, але не усуває валютного ефекту й сама не визначає напрямку ціни.",
      "monitor": [
        {
          "title": "Реальна дохідність у США",
          "detail": "Стежте за індексованими на інфляцію облігаціями: зростання їхньої дохідності підвищує альтернативну вартість активу без купона."
        },
        {
          "title": "USD/BRL і хеджування",
          "detail": "Відокремте рух металу від руху долара та перевірте, чи продукт зменшує частину валютної експозиції."
        },
        {
          "title": "Покупці та їхні мотиви",
          "detail": "Потоки фондів, закупівлі центробанків і попит на захист можуть діяти всупереч впливу ставок."
        }
      ]
    },
    "petroleo": {
      "title": "Неочікувані запаси не визначають напрямку ціни",
      "caseTitle": "Очікували зростання на 2 мільйони, отримали зниження на 1 мільйон",
      "scenario": "В умовному тижневому звіті очікували збільшення запасів сирої нафти США на 2 мільйони барелів. Запаси зменшилися на 1 мільйон, тобто на 3 мільйони барелів нижче за очікування. Водночас запаси бензину за тим самим звітом зросли.",
      "takeaway": "Неочікувана зміна запасів нафти не доводить пришвидшення кінцевого споживання. Можливі більш активна переробка або нижчий імпорт, а накопичення бензину потребує перевірки. Ціна все одно може знижуватися, якщо інші дані послаблять гіпотезу про попит або якщо зміна вже частково врахована.",
      "monitor": [
        {
          "title": "Склад звіту",
          "detail": "Зіставляйте запаси нафти, бензину й дистилятів із переробкою, імпортом та експортом."
        },
        {
          "title": "Очікування, сезонність і тренд",
          "detail": "Порівняйте показник з очікуваннями й попередніми тижнями. Одне спостереження не доводить структурної зміни."
        },
        {
          "title": "Brent, WTI і крива",
          "detail": "Перевіряйте обидва орієнтири й близькі та віддалені місяці поставки. Регіональний шок може позначитися на них по-різному."
        }
      ]
    },
    "etfs": {
      "title": "Два ETF можуть приховувати однакову концентрацію",
      "caseTitle": "Яка частка портфеля залежить від однієї компанії?",
      "scenario": "Уявіть портфель: 60% в ETF A, 40% в ETF B. Одна компанія становить 25% ETF A і 15% ETF B. Непряма експозиція дорівнює 15 відсотковим пунктам через ETF A (60% × 25%) і 6 через ETF B (40% × 15%).",
      "takeaway": "Сумарно 21% портфеля припадає на одну компанію. Різні назви фондів і різні індекси не виключають спільних позицій. Це оцінка за вагами умовного прикладу.",
      "monitor": [
        {
          "title": "Базові активи",
          "detail": "Порівняйте склад обох фондів на одну дату та підсумуйте внесок компанії з урахуванням часток фондів у портфелі."
        },
        {
          "title": "Сектор, країна й валюта",
          "detail": "Навіть різні компанії можуть мати спільні галузеві, географічні чи валютні ризики."
        },
        {
          "title": "Методика й перегляд індексу",
          "detail": "Перевірте критерії відбору, зважування і графік перегляду. Перетин може змінюватися."
        }
      ]
    },
    "fundos-imobiliarios": {
      "title": "Минуломісячна виплата не є гарантією",
      "caseTitle": "Порожній об’єкт змінив результат фонду",
      "scenario": "Умовний бразильський FII має 100 тис. паїв, отримує R$ 100 тис. оренди на місяць і витрачає R$ 30 тис. регулярно. Спрощений результат — R$ 70 тис., або R$ 0,70 за пай. Якщо після виходу орендаря виручка падає до R$ 80 тис., а витрати не змінюються, результат — R$ 50 тис., або R$ 0,50 за пай.",
      "takeaway": "Орендна виручка знизилася на 20%, але результат на пай — приблизно на 28,6%, бо витрати незмінні. Модель показує спрощений регулярний результат, а не розподіл: інші надходження, витрати та їхні строки можуть змінити суму розподілу.",
      "monitor": [
        {
          "title": "Вакантність і орендарі",
          "detail": "Перевірте незайняту площу, недоотриману виручку й залежність від найбільших орендарів."
        },
        {
          "title": "Регулярні та разові доходи",
          "detail": "Перед оцінкою високої виплати відокремте звичайну оренду від разових доходів, наприклад від продажу нерухомості."
        },
        {
          "title": "Ризики фонду",
          "detail": "У майновому фонді дивіться на договори, витрати й борг; у кредитному — концентрацію за боржниками, прострочення й забезпечення."
        }
      ]
    }
  },
  "ms": {
    "commodities": {
      "title": "Harga lani tidak sama dengan pulangan strategi",
      "caseTitle": "Bagaimanakah niaga hadapan boleh jatuh apabila harga lani kekal?",
      "scenario": "Bayangkan harga lani komoditi US$ 100 dan kontrak niaga hadapan US$ 105. Pertimbangkan kedudukan belian dalam kontrak itu. Pada tarikh matang, harga lani masih US$ 100 dan harga niaga hadapan menyamai aras tersebut.",
      "takeaway": "Kontrak turun US$ 5 seunit, atau 4,76% daripada sebut harga asal, walaupun harga lani tidak berubah. Angka itu bukan pulangan atas margin yang dicagarkan atau pulangan dana, yang bergantung pada cara kontrak diganti, cagaran dan kos.",
      "monitor": [
        {
          "title": "Keluk niaga hadapan",
          "detail": "Bandingkan harga mengikut tarikh matang dan perubahan jurang antara tempoh tersebut."
        },
        {
          "title": "Bekalan fizikal dan inventori",
          "detail": "Semak inventori, pola bermusim dan had pengangkutan untuk memahami perbezaan harga penghantaran segera dan akan datang."
        },
        {
          "title": "Instrumen dan penggantian kontrak",
          "detail": "Semak kontrak yang dijejaki, tarikh penggantian dan kos yang membezakan harga produk daripada harga lani."
        }
      ]
    },
    "ouro": {
      "title": "Kenaikan emas dalam dolar boleh menjadi kerugian dalam real",
      "caseTitle": "Emas dalam dolar +5%, dolar dalam real −5%",
      "scenario": "Bayangkan emas naik daripada US$ 2.000 kepada US$ 2.100 bagi setiap auns troy, sementara dolar susut daripada R$ 5,00 kepada R$ 4,75. Tanpa lindung nilai mata wang, harga bertukar daripada R$ 10.000 kepada R$ 9.975 bagi setiap auns sebelum kos.",
      "takeaway": "Emas naik 5% dalam dolar tetapi susut 0,25% dalam real Brazil. Perubahan berganda: 1,05 × 0,95 = 0,9975. Kadar faedah sebenar boleh membantu menjelaskan harga dolar, tetapi tidak membuang kesan pertukaran atau menentukan arah emas dengan sendirinya.",
      "monitor": [
        {
          "title": "Hasil sebenar AS",
          "detail": "Pantau hasil sekuriti berindeks inflasi. Hasil yang meningkat boleh menambah kos lepas memegang aset tanpa kupon."
        },
        {
          "title": "USD/BRL dan lindung nilai",
          "detail": "Asingkan perubahan harga emas daripada perubahan dolar dan semak sama ada produk melindung nilai sebahagian pendedahan."
        },
        {
          "title": "Siapa membeli dan mengapa",
          "detail": "Aliran dana, pembelian bank pusat dan permintaan aset perlindungan boleh bertentangan dengan kesan kadar faedah."
        }
      ]
    },
    "petroleo": {
      "title": "Kejutan inventori tidak menentukan arah harga",
      "caseTitle": "Inventori dijangka naik 2 juta, tetapi susut 1 juta",
      "scenario": "Dalam laporan mingguan rekaan, inventori minyak mentah AS dijangka naik 2 juta tong tetapi turun 1 juta. Angka itu 3 juta tong di bawah jangkaan. Dalam laporan yang sama, inventori petrol naik.",
      "takeaway": "Kejutan inventori minyak mentah tidak membuktikan penggunaan akhir meningkat. Penapisan mungkin bertambah atau import menyusut, manakala pertambahan petrol perlu disiasat. Harga masih boleh turun jika data lain menunjukkan permintaan lemah atau kejutan itu sudah sebahagiannya tercermin dalam harga.",
      "monitor": [
        {
          "title": "Pecahan laporan",
          "detail": "Bandingkan inventori minyak, petrol dan sulingan dengan aktiviti kilang penapisan serta aliran import dan eksport."
        },
        {
          "title": "Jangkaan, musim dan trend",
          "detail": "Bandingkan dengan jangkaan dan minggu sebelumnya. Satu bacaan tidak menunjukkan perubahan struktur."
        },
        {
          "title": "Brent, WTI dan keluk",
          "detail": "Semak kedua-dua penanda aras serta kontrak dekat dan jauh. Gangguan wilayah tidak semestinya mengubah semuanya dengan cara sama."
        }
      ]
    },
    "etfs": {
      "title": "Dua ETF boleh menyembunyikan kepekatan yang sama",
      "caseTitle": "Berapa bahagian portfolio terdedah kepada satu syarikat?",
      "scenario": "Andaikan 60% portfolio di ETF A dan 40% di ETF B. Syarikat yang sama mewakili 25% ETF A dan 15% ETF B. Pendedahan tidak langsung ialah 15 mata peratusan melalui ETF A (60% × 25%) dan 6 melalui ETF B (40% × 15%).",
      "takeaway": "Jumlahnya 21% portfolio pada satu syarikat. Nama dana atau indeks yang berbeza boleh mengandungi pegangan yang sama. Kiraan ini menggunakan wajaran dalam contoh rekaan.",
      "monitor": [
        {
          "title": "Pegangan sebenar",
          "detail": "Bandingkan pegangan kedua-dua dana pada tarikh yang sama dan jumlahkan sumbangan syarikat berdasarkan wajaran setiap ETF."
        },
        {
          "title": "Sektor, negara dan mata wang",
          "detail": "Walaupun syarikat berbeza, dana boleh berkongsi risiko sektor, geografi atau pertukaran."
        },
        {
          "title": "Kaedah indeks dan pengimbangan semula",
          "detail": "Semak cara syarikat dipilih dan diberi wajaran serta jadual semakan. Pertindihan boleh berubah."
        }
      ]
    },
    "fundos-imobiliarios": {
      "title": "Agihan bulan lepas bukan jaminan",
      "caseTitle": "Kekosongan hartanah mengubah hasil dana",
      "scenario": "FII Brazil rekaan mempunyai 100 ribu unit, mengutip sewa R$ 100 ribu sebulan dan menanggung perbelanjaan berulang R$ 30 ribu. Hasil bulanan ringkas ialah R$ 70 ribu, atau R$ 0,70 seunit. Jika penyewa keluar dan sewa turun kepada R$ 80 ribu sementara kos kekal, hasil menjadi R$ 50 ribu, atau R$ 0,50 seunit.",
      "takeaway": "Hasil sewa turun 20%, tetapi hasil seunit turun kira-kira 28,6% kerana perbelanjaan tidak berubah. Contoh mengira hasil berulang ringkas, bukan nilai agihan. Kutipan lain, perbelanjaan dan masa penerimaan tunai boleh mengubah agihan.",
      "monitor": [
        {
          "title": "Kekosongan dan penyewa",
          "detail": "Semak ruang kosong, hasil yang hilang dan kebergantungan pada penyewa terbesar."
        },
        {
          "title": "Hasil berulang dan sekali sahaja",
          "detail": "Asingkan sewa biasa daripada hasil luar biasa seperti jualan hartanah sebelum mentafsirkan agihan tinggi."
        },
        {
          "title": "Risiko dana",
          "detail": "Untuk dana hartanah, semak kontrak, perbelanjaan dan hutang. Untuk dana kredit, semak kepekatan peminjam, tunggakan dan cagaran."
        }
      ]
    }
  }
} satisfies Record<NativeMarketLocale, Partial<Record<NativeMarketSlug, Reading>>>;
const labels = {
  uk: { eyebrow: "Навчальний приклад", monitorTitle: "За чим стежити", disclaimer: "Умовні числа для навчання, а не котирування, прогнози чи рекомендації." },
  ms: { eyebrow: "Contoh pengiraan", monitorTitle: "Perkara yang perlu dipantau", disclaimer: "Angka rekaan untuk pembelajaran, bukan sebut harga, ramalan atau cadangan pelaburan." },
};
export function getLocalMarketReading(locale: NativeMarketLocale, slug: NativeMarketSlug): CommodityReadingContent | null {
  const entry = (cases[locale] as Partial<Record<NativeMarketSlug,Reading>>)[slug];
  return entry ? { ...labels[locale], ...entry } : null;
}
