type Copy = {
  kicker: string; title: string; intro: string; explore: string; platforms: string; flow: string;
  steps: readonly (readonly [string, string])[];
  catalog: string; check: string; open: string;
  cards: readonly (readonly [string, string, string, string])[];
  faqTitle: string; faq: readonly (readonly [string, string])[];
  events: string; eventsText: string;
};

export const toolsDirectoryCopy: Record<"pt" | "en" | "es" | "uk" | "ms", Copy> = {
  pt: {
    kicker: "Varejo Investidor · Central de ferramentas",
    title: "O que você quer calcular ou analisar?",
    intro: "Simule uma operação, confira a agenda do mercado, projete aportes ou descubra onde sua carteira está concentrada.",
    explore: "Explorar ferramentas", platforms: "Comparar plataformas", flow: "Antes de tomar uma decisão",
    steps: [
      ["Defina o objetivo", "Operar, acompanhar o mercado ou planejar o patrimônio exigem dados diferentes."],
      ["Simule com seus números", "Altere uma premissa por vez para entender o que mais pesa no resultado."],
      ["Valide antes de agir", "Confira a unidade, o horário de referência e as condições da corretora quando aplicável."],
    ],
    catalog: "Ferramentas por objetivo", check: "Antes de usar:", open: "Abrir",
    cards: [
      ["Operações · Forex", "Calculadora Forex", "Use quando precisar reunir valor por pip, risco, lote, conversões e metas em uma mesma análise.", "Confira o par, a moeda da conta e o tamanho do contrato."],
      ["Mercado · Agenda", "Calendário econômico", "Identifique divulgações que podem mexer com as moedas e ativos que você acompanha.", "Verifique o fuso do calendário e confirme o horário na fonte da divulgação."],
      ["Patrimônio · Planejamento", "Calculadora de juros compostos", "Projete o efeito dos aportes, do prazo, do retorno estimado e da inflação sobre o patrimônio.", "Teste taxas diferentes e separe valores nominais de poder de compra."],
      ["Patrimônio · Diagnóstico", "Raio-X da Carteira Global", "Mapeie a concentração da sua carteira por moeda, mercado e classe de ativo.", "Use valores da mesma data e não confunda moeda de negociação com exposição econômica."],
      ["Análise técnica · Indicadores", "Guia Ichimoku", "Entenda a nuvem, o Chikou e a leitura do Varejo Investidor com exemplos e cenários 3D.", "A cor da nuvem contextualiza a leitura, mas não é uma ordem."],
      ["Mercados · Países", "Painel Global", "Explore países no mapa, compare indicadores econômicos e fiscais e confira as fontes.", "A data de consulta não substitui o ano de referência de cada série."],
    ],
    faqTitle: "Dúvidas de uso",
    faq: [
      ["O resultado da simulação é garantido?", "Não. A ferramenta mostra o efeito das premissas escolhidas. Custos, oscilações no câmbio e condições de mercado podem mudar o resultado real."],
      ["Qual é a diferença entre ferramenta e plataforma?", "A ferramenta ajuda a calcular, simular ou organizar informações. Uma plataforma pode servir para analisar gráficos ou executar ordens, dependendo da corretora e da integração."],
    ],
    events: "Eventos presenciais", eventsText: "Consulte a página de eventos do Varejo Investidor para ver a programação disponível.",
  },
  en: {
    kicker: "Varejo Investidor · Investor tools",
    title: "What do you want to calculate or analyze?",
    intro: "Model a trade, check the economic calendar, project contributions, or see where your portfolio is concentrated.",
    explore: "Explore tools", platforms: "Compare platforms", flow: "Before making a decision",
    steps: [
      ["Set a goal", "Trading, market monitoring and wealth planning require different inputs."],
      ["Model your numbers", "Change one assumption at a time to see what drives the result."],
      ["Verify before acting", "Check units, timestamps and broker terms where applicable."],
    ],
    catalog: "Tools by objective", check: "Before using:", open: "Open",
    cards: [
      ["Trading · Forex", "Forex calculator", "Estimate pip value, position size, risk, conversions and targets.", "Check the pair, account currency and contract size."],
      ["Markets · Calendar", "Economic calendar", "Find releases that may affect the markets you follow.", "Check the time zone and confirm the release time at the source."],
      ["Wealth · Planning", "Compound interest calculator", "Project the effect of contributions, time, assumed returns and inflation.", "Try multiple rates and distinguish nominal values from purchasing power."],
      ["Wealth · Portfolio review", "Global Portfolio X-Ray", "Review portfolio concentration by currency, market and asset class.", "Use a single valuation date and distinguish trading currency from economic exposure."],
      ["Technical analysis · Indicators", "Ichimoku guide", "Explore the cloud, Chikou and Varejo Investidor’s reading conventions with 3D scenarios and examples.", "A cloud color describes context; it is not an order."],
      ["Markets · Countries", "Global Dashboard", "Explore countries, compare economic and fiscal indicators and inspect sources.", "The data check date is distinct from the observation period."],
    ],
    faqTitle: "Usage questions",
    faq: [
      ["Are simulated results guaranteed?", "No. They reflect the assumptions you enter. Costs, exchange rates and market conditions can change the real outcome."],
      ["How do tools differ from platforms?", "Tools help you calculate, model and organize data. Platforms may support chart analysis or order execution depending on the broker and integration."],
    ],
    events: "In-person events", eventsText: "See the Varejo Investidor events page for available sessions.",
  },
  es: {
    kicker: "Varejo Investidor · Herramientas",
    title: "¿Qué quieres calcular o analizar?",
    intro: "Simula una operación, consulta el calendario económico, proyecta aportes o identifica la concentración de tu cartera.",
    explore: "Explorar herramientas", platforms: "Comparar plataformas", flow: "Antes de tomar una decisión",
    steps: [
      ["Define el objetivo", "Operar, seguir el mercado y planificar tu patrimonio requieren datos diferentes."],
      ["Simula con tus datos", "Cambia un supuesto a la vez para entender qué impulsa el resultado."],
      ["Verifica antes de actuar", "Comprueba unidades, horarios y condiciones del bróker cuando corresponda."],
    ],
    catalog: "Herramientas por objetivo", check: "Antes de usarla:", open: "Abrir",
    cards: [
      ["Operaciones · Forex", "Calculadora Forex", "Estima el valor por pip, el riesgo, el lote, las conversiones y los objetivos.", "Confirma el par, la moneda de la cuenta y el tamaño del contrato."],
      ["Mercados · Agenda", "Calendario económico", "Encuentra publicaciones relevantes para los mercados que sigues.", "Comprueba el huso horario y confirma la hora con la fuente."],
      ["Patrimonio · Planificación", "Calculadora de interés compuesto", "Proyecta el efecto de los aportes, el plazo, el rendimiento supuesto y la inflación.", "Prueba distintas tasas y separa el valor nominal del poder adquisitivo."],
      ["Patrimonio · Diagnóstico", "Radiografía de la cartera global", "Analiza la concentración por moneda, mercado y clase de activo.", "Usa la misma fecha de valoración y distingue moneda de negociación de exposición económica."],
      ["Análisis técnico · Indicadores", "Guía Ichimoku", "Conoce la nube, el Chikou y la lectura de Varejo Investidor con ejemplos y escenarios 3D.", "El color de la nube indica contexto, no una orden."],
      ["Mercados · Países", "Panel Global", "Explora países, compara indicadores económicos y fiscales y consulta las fuentes.", "La fecha de consulta no sustituye al período de referencia."],
    ],
    faqTitle: "Preguntas de uso",
    faq: [
      ["¿Está garantizado el resultado de una simulación?", "No. Depende de los supuestos introducidos. Los costos, las divisas y las condiciones del mercado pueden cambiar el resultado real."],
      ["¿En qué se diferencian las herramientas de las plataformas?", "Las herramientas ayudan a calcular, simular y organizar datos. Las plataformas pueden servir para analizar gráficos o ejecutar órdenes según el bróker y la integración."],
    ],
    events: "Eventos presenciales", eventsText: "Consulta la página de eventos de Varejo Investidor para ver las sesiones disponibles.",
  },
  uk: {
    kicker: "Varejo Investidor · Інструменти інвестора",
    title: "Що ви хочете розрахувати чи проаналізувати?",
    intro: "Змоделюйте угоду, перевірте економічний календар, спроєктуйте внески або з’ясуйте, де зосереджені активи вашого портфеля.",
    explore: "Переглянути інструменти", platforms: "Порівняти платформи", flow: "Перш ніж ухвалити рішення",
    steps: [
      ["Визначте мету", "Для торгівлі, спостереження за ринком і фінансового планування потрібні різні дані."],
      ["Спробуйте на власних цифрах", "Змінюйте по одному припущенню, щоб зрозуміти, що найбільше впливає на результат."],
      ["Перевірте перед дією", "Звірте одиниці виміру, час і, за потреби, умови брокера."],
    ],
    catalog: "Інструменти за метою", check: "Перед використанням:", open: "Відкрити",
    cards: [
      ["Торгівля · Форекс", "Калькулятор Форекс", "Оцініть вартість пункту, розмір позиції, ризик, конвертацію і цільові показники.", "Звірте валютну пару, валюту рахунку та розмір контракту."],
      ["Ринки · Календар", "Економічний календар", "Знайдіть публікації, які можуть вплинути на ринки, за якими ви стежите.", "Перевірте часовий пояс і підтвердьте час у джерелі."],
      ["Капітал · Планування", "Калькулятор складних відсотків", "Оцініть вплив внесків, строку, очікуваної дохідності та інфляції.", "Перевірте різні ставки й розрізняйте номінальні суми та купівельну спроможність."],
      ["Капітал · Аналіз портфеля", "Аналіз глобального портфеля", "Оцініть концентрацію портфеля за валютою, ринком і класом активів.", "Візьміть оцінки на одну дату й розрізняйте валюту торгівлі та економічну експозицію."],
      ["Технічний аналіз · Індикатори", "Посібник з Ішимоку", "Досліджуйте хмару, Чікоу та підхід Varejo Investidor на прикладах і в 3D-сценаріях.", "Колір хмари показує контекст, а не сигнал до угоди."],
      ["Ринки · Країни", "Глобальна панель", "Досліджуйте країни, порівнюйте економічні й бюджетні показники та перевіряйте джерела.", "Дата перевірки даних відрізняється від періоду спостереження."],
    ],
    faqTitle: "Запитання щодо використання",
    faq: [
      ["Чи гарантований результат симуляції?", "Ні. Результат відображає ваші припущення. Витрати, валютні курси й ринкові умови можуть змінити фактичний результат."],
      ["Чим інструмент відрізняється від платформи?", "Інструмент допомагає розраховувати, моделювати й упорядковувати дані. Платформа може підтримувати аналіз графіків і виконання заявок залежно від брокера та інтеграції."],
    ],
    events: "Очні заходи", eventsText: "Доступні заходи дивіться на сторінці подій Varejo Investidor.",
  },
  ms: {
    kicker: "Varejo Investidor · Hab alat pelabur",
    title: "Apakah yang ingin anda kira atau analisis?",
    intro: "Simulasikan dagangan, semak kalendar ekonomi, unjur caruman atau kenal pasti tumpuan dalam portfolio anda.",
    explore: "Terokai alat", platforms: "Bandingkan platform", flow: "Sebelum membuat keputusan",
    steps: [
      ["Tetapkan matlamat", "Dagangan, pemantauan pasaran dan perancangan kekayaan memerlukan data yang berbeza."],
      ["Buat simulasi dengan angka sendiri", "Ubah satu andaian pada satu masa untuk melihat faktor yang paling mempengaruhi hasil."],
      ["Semak sebelum bertindak", "Semak unit, masa rujukan dan syarat broker jika berkenaan."],
    ],
    catalog: "Alat mengikut matlamat", check: "Sebelum menggunakan alat:", open: "Buka",
    cards: [
      ["Dagangan · Forex", "Kalkulator Forex", "Anggar nilai pip, saiz kedudukan, risiko, penukaran dan sasaran.", "Semak pasangan mata wang, mata wang akaun dan saiz kontrak."],
      ["Pasaran · Kalendar", "Kalendar ekonomi", "Kenal pasti pengumuman yang mungkin mempengaruhi pasaran yang anda ikuti.", "Semak zon waktu dan sahkan masa pengumuman dengan sumber asal."],
      ["Kekayaan · Perancangan", "Kalkulator faedah kompaun", "Unjur kesan caruman, tempoh, anggaran pulangan dan inflasi terhadap kekayaan anda.", "Cuba beberapa kadar dan bezakan nilai nominal daripada kuasa beli."],
      ["Kekayaan · Semakan portfolio", "Analisis portfolio global", "Semak tumpuan dalam portfolio mengikut mata wang, pasaran dan kelas aset.", "Gunakan satu tarikh penilaian dan bezakan mata wang dagangan daripada pendedahan ekonomi."],
      ["Analisis teknikal · Penunjuk", "Panduan Ichimoku", "Terokai awan, Chikou dan kaedah bacaan Varejo Investidor melalui contoh dan senario 3D.", "Warna awan menerangkan keadaan pasaran, bukan arahan untuk berdagang."],
      ["Pasaran · Negara", "Papan pemuka global", "Terokai negara, bandingkan penunjuk ekonomi dan fiskal, dan semak sumbernya.", "Tarikh semakan data tidak sama dengan tempoh rujukan."],
    ],
    faqTitle: "Soalan tentang penggunaan",
    faq: [
      ["Adakah hasil simulasi terjamin?", "Tidak. Hasilnya mencerminkan andaian yang anda masukkan. Kos, kadar pertukaran dan keadaan pasaran boleh mengubah hasil sebenar."],
      ["Apakah beza antara alat dengan platform?", "Alat membantu anda mengira, membuat simulasi dan menyusun data. Platform boleh menyokong analisis carta atau pelaksanaan pesanan, bergantung pada broker dan penyepaduan."],
    ],
    events: "Acara bersemuka", eventsText: "Lihat jadual yang tersedia pada halaman acara Varejo Investidor.",
  },
};
