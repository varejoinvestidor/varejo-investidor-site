import { fiiMarketScenes } from "./fiiMarketScenes";
import type { EtfScene } from "./etfSceneCopy";
import type { NativeMarketLocale } from "./marketUkMsCopy";

const fiiSceneStrings = {
  "uk": [
    [
      [
        "Від договору до надходження коштів",
        "Передбачена договором оренда у бразильському FII і фактично отримані кошти — не одне й те саме."
      ],
      [
        "Договір",
        "Що передбачено договором?",
        "Сума, індексація, пільговий період і строк показують, коли й скільки фонд очікує отримати.",
        "Оренда",
        "Сума й дата платежу",
        "Індексація",
        "Індекс і періодичність",
        "Пільговий період",
        "Строк без оплати"
      ],
      [
        "Грошовий потік",
        "Скільки надійшло фактично?",
        "Прострочення затримує надходження. Витрати й роботи споживають кошти, тож валова оренда не дорівнює виплаті.",
        "Надходження",
        "Фактично сплачена оренда",
        "Вибуття",
        "Витрати й роботи",
        "Розподіл",
        "Не дорівнює валовій оренді"
      ]
    ],
    [
      [
        "Як вакантність впливає на регулярний дохід",
        "Умовний приклад: п’ять приміщень, кожне приносить R$ 20 тис. за місяць, якщо орендоване; без прострочень і витрат."
      ],
      [
        "Повна зайнятість",
        "R$ 100 тис. на місяць",
        "П’ять орендованих приміщень дають R$ 100 тис. валового доходу на місяць.",
        "Орендовані приміщення",
        "5 із 5",
        "Вільні приміщення",
        "0 із 5",
        "Валовий дохід",
        "R$ 100 тис."
      ],
      [
        "Одне вільне приміщення",
        "R$ 80 тис. на місяць",
        "Через однакову оренду валовий дохід знижується на 20%. Розподіл не обов’язково зменшиться на ту саму частку.",
        "Орендовані приміщення",
        "4 із 5",
        "Вільні приміщення",
        "1 із 5",
        "Валовий дохід",
        "R$ 80 тис."
      ]
    ],
    [
      [
        "Нерухомість і вимоги за боргом: звідки дохід?",
        "Оренда й нерухомий кредит можуть давати регулярні надходження, але мають різні ризики."
      ],
      [
        "Нерухомість",
        "Дохід залежить від оренди",
        "Якість майна та договорів впливає на здатність утримувати орендарів і погоджувати орендну плату.",
        "Типовий дохід",
        "Орендна плата",
        "Операційний ризик",
        "Вакантність і роботи",
        "Договір",
        "Поновлення й індексація"
      ],
      [
        "Вимоги за боргом",
        "Дохід залежить від платежів",
        "Перевірте, хто боржник, як індексується борг і за яких умов можна звернути стягнення на заставу.",
        "Типовий дохід",
        "Відсотки за паперами",
        "Кредитний ризик",
        "Прострочення чи несплата",
        "Індекс",
        "Чутливість до ставок чи інфляції"
      ]
    ],
    [
      [
        "Де зосереджений ризик?",
        "Зіставте залежність від кількох платників зі строками поновлення договорів або погашень і можливістю покрити непередбачені витрати."
      ],
      [
        "Концентрація",
        "Чи кілька платників визначають грошовий потік?",
        "Різні об’єкти можуть залежати від одного орендаря, а різні папери — від однієї групи боржників.",
        "Платники",
        "Частка найбільших груп",
        "Нерухомість",
        "Вага за регіоном або сегментом",
        "Кредит",
        "Експозиція до групи боржників"
      ],
      [
        "Строки",
        "Чи строки збігаються?",
        "Поновлення в один період посилює ризик вакантності; одночасне погашення паперів концентрує потребу в реінвестуванні.",
        "Оренда",
        "Календар поновлень",
        "Кредит",
        "Амортизація та погашення",
        "Реінвестування",
        "Умови можуть змінитися"
      ],
      [
        "Стрес",
        "Яка подія тисне на грошовий потік?",
        "Окремо змоделюйте вибуття великого орендаря, прострочення платежу й надзвичайну витрату.",
        "Зайнятість",
        "Вихід найбільшого орендаря",
        "Кредит",
        "Прострочення найбільшого боржника",
        "Кошти",
        "Непередбачені роботи"
      ]
    ]
  ],
  "ms": [
    [
      [
        "Daripada kontrak kepada aliran tunai",
        "Sewa yang dijadualkan dalam kontrak FII hartanah tidak sama dengan wang yang diterima dana."
      ],
      [
        "Kontrak",
        "Apakah yang dijadualkan?",
        "Jumlah, pelarasan, tempoh tanpa sewa dan tempoh kontrak menentukan jangkaan kutipan dana.",
        "Sewa",
        "Jumlah dan tarikh bayaran",
        "Pelarasan",
        "Indeks dan kekerapan",
        "Tempoh tanpa sewa",
        "Tempoh tanpa kutipan"
      ],
      [
        "Aliran tunai",
        "Apakah yang benar-benar diterima?",
        "Tunggakan boleh melambatkan kutipan. Kos dan kerja pembaikan menggunakan wang tunai, jadi sewa kasar tidak sama dengan agihan.",
        "Kutipan",
        "Sewa yang benar-benar dibayar",
        "Aliran keluar",
        "Perbelanjaan dan kerja pembaikan",
        "Agihan",
        "Tidak sama dengan sewa kasar"
      ]
    ],
    [
      [
        "Kesan kekosongan pada pendapatan berulang",
        "Contoh rekaan: lima unit, setiap satu disewa pada R$ 20 ribu sebulan apabila berpenghuni, tanpa tunggakan atau perbelanjaan."
      ],
      [
        "Semua unit disewa",
        "R$ 100 ribu sebulan",
        "Lima unit yang disewa menjana hasil kasar bulanan R$ 100 ribu.",
        "Unit disewa",
        "5 daripada 5",
        "Unit kosong",
        "0 daripada 5",
        "Hasil kasar",
        "R$ 100 ribu"
      ],
      [
        "Satu unit kosong",
        "R$ 80 ribu sebulan",
        "Oleh sebab semua kadar sewa sama, hasil kasar turun 20%. Agihan tidak semestinya jatuh pada kadar yang sama.",
        "Unit disewa",
        "4 daripada 5",
        "Unit kosong",
        "1 daripada 5",
        "Hasil kasar",
        "R$ 80 ribu"
      ]
    ],
    [
      [
        "Hartanah dan penghutang: dari manakah hasil datang?",
        "Sewa dan kredit hartanah boleh menjana hasil berulang tetapi terdedah kepada risiko berlainan."
      ],
      [
        "Hartanah",
        "Hasil bergantung pada penyewaan",
        "Kualiti hartanah dan kontrak mempengaruhi keupayaan mengekalkan penyewa dan merundingkan sewa.",
        "Hasil lazim",
        "Sewa",
        "Risiko operasi",
        "Kekosongan dan kerja pembaikan",
        "Kontrak",
        "Pembaharuan dan pelarasan"
      ],
      [
        "Penghutang",
        "Hasil bergantung pada bayaran",
        "Semak peminjam, cara hutang dilaraskan dan keadaan yang membolehkan cagaran dikuatkuasakan.",
        "Hasil lazim",
        "Faedah sekuriti",
        "Risiko kredit",
        "Tunggakan atau ingkar",
        "Indeks rujukan",
        "Sensitiviti kepada kadar faedah atau inflasi"
      ]
    ],
    [
      [
        "Di manakah risiko tertumpu?",
        "Padankan kebergantungan pada beberapa pembayar dengan tarikh pembaharuan atau kematangan serta keupayaan menangani kejadian luar jangka."
      ],
      [
        "Kepekatan",
        "Adakah beberapa pembayar menentukan aliran tunai?",
        "Hartanah berlainan boleh bergantung pada penyewa yang sama, manakala sekuriti berbeza boleh bergantung pada kumpulan peminjam yang sama.",
        "Pembayar",
        "Wajaran kumpulan terbesar",
        "Hartanah",
        "Wajaran mengikut rantau atau sektor",
        "Kredit",
        "Pendedahan mengikut kumpulan peminjam"
      ],
      [
        "Tempoh",
        "Adakah beberapa tarikh matang jatuh serentak?",
        "Pembaharuan serentak boleh meningkatkan risiko kekosongan; kematangan sekuriti yang serentak boleh menumpukan keperluan pelaburan semula.",
        "Sewaan",
        "Jadual pembaharuan",
        "Kredit",
        "Bayaran balik pokok dan tarikh matang",
        "Pelaburan semula",
        "Syarat mungkin berubah"
      ],
      [
        "Tekanan",
        "Kejadian manakah menekan aliran tunai?",
        "Uji secara berasingan kehilangan penyewa utama, tunggakan bayaran dan perbelanjaan luar jangka.",
        "Penghunian",
        "Penyewa terbesar keluar",
        "Kredit",
        "Peminjam terbesar lewat membayar",
        "Tunai",
        "Kerja pembaikan tidak dirancang"
      ]
    ]
  ]
} as const;

export function localFiiScenes(locale: NativeMarketLocale): readonly EtfScene[] {
  return fiiMarketScenes.map((scene,index) => {
    const localized = fiiSceneStrings[locale][index];
    return {
      ...scene,
      title: localized[0][0], summary: localized[0][1],
      states: scene.states.map((state, stateIndex) => {
        const line = localized[stateIndex + 1];
        return {
          ...state,
          label: line[0], headline: line[1], detail: line[2]!,
          items: state.items.map((item,i) => ({
            ...item, label: line[i * 2 + 3]!, value: line[i * 2 + 4]!,
          })),
        };
      }),
    };
  });
}

export const fiiGalleryUkMs = {
  uk: {
    kicker: "Практика", title: "Дослідіть сценарії бразильських FII",
    intro: "Оберіть сценарій, щоб порівняти ситуації в роботі бразильського фонду нерухомості.",
    group: "Оберіть сценарій", labels: ["Договір і гроші", "Вакантність", "Майно та боргові вимоги", "Концентрація ризику"],
    scene: { sceneLabel: "Інтерактивний сценарій", choose: "Оберіть ситуацію", diagram: "Ілюстративна схема" },
  },
  ms: {
    kicker: "Amali", title: "Terokai senario FII Brazil",
    intro: "Pilih senario untuk membandingkan situasi dalam operasi dana hartanah Brazil.",
    group: "Pilih senario", labels: ["Kontrak dan tunai", "Kekosongan", "Hartanah dan penghutang", "Kepekatan risiko"],
    scene: { sceneLabel: "Senario interaktif", choose: "Pilih situasi", diagram: "Rajah ilustrasi" },
  },
} as const;
