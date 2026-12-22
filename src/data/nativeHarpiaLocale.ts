type Stage = readonly [title: string, description: string];
type HarpiaLocaleCopy = {
  title: string;
  primaryCta: string;
  viewEducation: string;
  otherLevels: string;
  levelFormiga: string;
  labels: { realityAction: string; realityProgress: string; realityLink: string; wealthArchitecture: string; layersTitle: string };
  principles: { conceptTitle: string; philosophyParagraphs: string[]; coreMessage: string; evolutionText: string };
  stages: readonly [Stage, Stage, Stage, Stage, Stage];
  reality: { kicker: string; title: string; intro: string; cases: {title:string; challenge:string; action:string}[]; progress: string };
  architecture: { kicker: string; title: string; intro: string; layers: {title:string; body:string}[]; speedTitle:string; speed:string; incomeTitle:string; incomeFlow:string[]; note:string };
  editorial: { headline: string; intro: string; outcomes: readonly [string,string,string,string,string]; caseTitle: string; caseIntro: string; caseSteps: readonly [Stage,Stage,Stage]; caseNote: string; explore: string };
};

/** Harpia-only additions. Commercial destinations are decided by the existing route, not by translation coverage. */
const harpiaLocales = {
  fr: {
    title: "Niveau Harpie",
    primaryCta: "Découvrir les services",
    viewEducation: "Voir le cursus complet",
    otherLevels: "Explorer les autres niveaux",
    levelFormiga: "Niveau Fourmi",
    labels: { realityAction: "Que faire en pratique ?", realityProgress: "Comment mesurer les progrès ?", realityLink: "Le niveau en pratique", wealthArchitecture: "Structure du patrimoine", layersTitle: "Les piliers de la structure" },
    principles: {
      conceptTitle: "Que représente la Harpie ?",
      philosophyParagraphs: [
        "La Harpie observe les pays, les institutions, les entreprises et les investisseurs comme les parties d’un même système. Les taux, les devises et la géopolitique modifient la circulation des capitaux.",
        "L’objectif n’est pas de prévoir chaque événement. Il s’agit de construire une organisation patrimoniale qui résiste à plusieurs scénarios, protège les actifs et ne dépend pas d’une seule personne.",
      ],
      coreMessage: "Au-delà du prix, demandez qui fixe les règles, comment circulent les capitaux et ce qui permet au patrimoine de durer.",
      evolutionText: "Reliez macroéconomie mondiale, protection du capital et planification familiale à long terme.",
    },
    stages: [
      ["Macroéconomie mondiale", "Institutions, géopolitique, taux, devises et flux internationaux de capitaux."],
      ["Protection du capital", "Préservation du patrimoine, diversification et allocation stratégique."],
      ["Organisation familiale", "Transmission, patrimoine intergénérationnel et planification à long terme."],
      ["Déploiement à l’international", "Principales devises, actifs mondiaux, comptes internationaux et protection."],
      ["Gouvernance patrimoniale", "Préservation du capital, responsabilités et décisions au-delà des fluctuations de marché."],
    ],
    reality: {
      kicker:"La Harpie dans la vie réelle", title:"Qui décide quand le patrimoine est mis à l’épreuve ?",
      intro:"Un patrimoine peut grossir tout en dépendant d’un seul bien, d’une seule devise ou d’une seule personne. Apprenez à repérer ces dépendances avant qu’elles ne se transforment en urgences.",
      cases:[
        {title:"Posséder des actifs et avoir besoin de liquidités",challenge:"Un bien immobilier représente une grande partie du patrimoine familial. Une dépense importante arrive à échéance dans 30 jours, alors que le bien peut mettre des mois à se vendre.",action:"Listez les montants dus, leurs échéances et les fonds disponibles à temps. Identifiez le manque éventuel sans compter sur une vente encore incertaine."},
        {title:"Percevoir des revenus dans une devise et payer dans une autre",challenge:"La famille perçoit ses revenus en réaux brésiliens, mais règle en euros la scolarité d’un enfant à l’étranger. Le coût en réaux peut grimper même si l’école ne change pas ses tarifs.",action:"Notez les revenus et les paiements par devise et par date. Comparez deux scénarios de change pour isoler la part du coût qui dépend du taux."},
        {title:"Assurer la continuité en cas d’absence",challenge:"La personne qui s’occupe du patrimoine n’est plus disponible. Les proches connaissent l’existence des actifs, mais ignorent où sont les documents et qui a accès aux comptes.",action:"Tenez un inventaire sécurisé des actifs, des dépositaires, des documents et des contacts. Indiquez les droits d’accès et les vérifications nécessaires, sans y consigner de mots de passe."},
        {title:"Déléguer sans perdre la maîtrise des décisions",challenge:"La famille se fait accompagner, mais ne sait pas quels actes le prestataire peut exécuter seul, ni qui contrôle les opérations.",action:"Distinguez proposition, approbation, exécution et contrôle. Consignez les décisions qui exigent un accord préalable et la procédure de signalement des exceptions."},
      ],
      progress:"Le progrès se mesure à la capacité de la famille à expliquer ses dépendances, à savoir qui décide et à faire vivre son plan en l’absence d’une personne clé.",
    },
    architecture: {
      kicker:"Structure du patrimoine · Harpie",title:"Un patrimoine qui ne dépend pas d’une seule personne",
      intro:"Combinez participations dans des entreprises, portefeuille financier et actifs détenus dans plusieurs devises ou pays. Organisez revenus, liquidités et contrôle selon des règles qui restent utilisables sans la présence du fondateur.",
      layers:[
        {title:"Cartographier la propriété",body:"Distinguez la détention directe de celle via une société ou une holding. Notez qui contrôle les actifs, où ils sont conservés et d’où proviennent les flux."},
        {title:"Planifier la liquidité par devise",body:"Rapprochez les dettes et les dépenses de l’argent disponible dans la même devise. Une valorisation élevée ne règle pas une facture urgente si la vente prend du temps."},
        {title:"Fixer les règles de décision",body:"Décrivez qui propose, valide et exécute, y compris en période de crise. Suivez les concentrations, les contreparties et les risques liés."},
        {title:"Préparer la continuité",body:"Tenez l’inventaire à jour et organisez l’accès des personnes autorisées. Examinez la transmission avec des professionnels qualifiés dans les juridictions concernées."},
      ],
      speedTitle:"Le bon rythme : disponibilité et patience",speed:"Vérifiez régulièrement les liquidités et l’exposition au change. Réexaminez la structure au moins une fois par an et lors d’un changement important dans la famille, l’entreprise ou le pays de résidence.",
      incomeTitle:"Des flux financiers au service du patrimoine",incomeFlow:["Distributions de bénéfices et revenus du portefeuille","Liquidités pour les dépenses et les engagements","Réinvestissement et diversification","Gouvernance et continuité"],
      note:"À visée pédagogique. Ce contenu ne remplace pas un avis juridique, fiscal ou patrimonial adapté à votre situation.",
    },
    editorial: {
      headline:"Structurez votre patrimoine pour les prochaines décennies.",
      intro:"Reliez les taux, les devises et la géopolitique aux décisions d’allocation, de protection et de transmission du patrimoine familial.",
      outcomes:["Suivez l’effet d’une décision monétaire sur le change et le coût du capital.","Répartissez liquidité, revenu, croissance et protection selon les objectifs et les échéances.","Identifiez qui décide, qui accède aux documents et comment le plan se poursuit.","Comparez la juridiction, la conservation des actifs et le risque de change avant de choisir un véhicule international.","Établissez des règles de suivi et de rééquilibrage plutôt que de réagir à chaque actualité."],
      caseTitle:"Le patrimoine augmente. Les liquidités suivent-elles ?",
      caseIntro:"Famille fictive : 1 million de dollars américains d’actifs bruts, dont 650 000 en immobilier, 250 000 dans son entreprise et 100 000 en placements liquides.",
      caseSteps:[
        ["Mesurez la concentration","L’immobilier représente à lui seul 65 % du total. Avec l’entreprise, 90 % du patrimoine se trouve dans des actifs longs à vendre."],
        ["Testez les liquidités disponibles","Si 60 000 dollars sont nécessaires dans l’année, il reste 40 000 dollars liquides avant impôts, dettes et imprévus."],
        ["Distinguez les horizons","Avant d’élargir l’exposition internationale, comparez les scénarios de trésorerie, les objectifs par devise et la capacité à conserver les actifs sans vente forcée."],
      ],
      caseNote:"Exemple pédagogique, sans recommandation d’allocation, de structure juridique ou de traitement fiscal.",
      explore:"Le parcours appliqué à un cas concret",
    },
  },
  de: {
    title: "Harpy-Stufe",
    primaryCta:"Dienstleistungen ansehen", viewEducation:"Gesamten Lehrplan ansehen", otherLevels:"Weitere Stufen entdecken", levelFormiga:"Ameisen-Stufe",
    labels:{realityAction:"Was lässt sich konkret tun?",realityProgress:"Woran erkennt man Fortschritt?",realityLink:"Die Stufe in der Praxis",wealthArchitecture:"Vermögensstruktur",layersTitle:"Bausteine der Struktur"},
    principles:{
      conceptTitle:"Wofür steht die Harpyie?",
      philosophyParagraphs:["Die Harpyie betrachtet Staaten, Institutionen, Unternehmen und Anleger als Teile eines Systems. Zinsen, Währungen und Geopolitik beeinflussen Kapitalströme auf unterschiedlichen Wegen.","Es geht nicht darum, jedes Ereignis vorherzusehen. Entscheidend ist eine Vermögensstruktur, die in verschiedenen Szenarien funktioniert, die Vermögenswerte schützt und nicht von einer Person abhängt."],
      coreMessage:"Schauen Sie über den Preis hinaus: Wer setzt die Regeln, wie fließt das Kapital und was sichert Kontinuität?",
      evolutionText:"Verbinden Sie globale Makroökonomie, Kapitalschutz und langfristige Familienplanung.",
    },
    stages:[
      ["Globale Makroökonomie","Institutionen, Geopolitik, Zinsen, Währungen und grenzüberschreitende Kapitalströme."],
      ["Kapitalschutz","Vermögenserhalt, Diversifizierung und strategische Vermögensaufteilung."],
      ["Nachfolge und Familienvermögen","Vermögensübertragung zwischen Generationen und langfristige Planung."],
      ["Internationale Aufstellung","Wichtige Währungen, globale Vermögenswerte, internationale Konten und Absicherung."],
      ["Vermögensgovernance","Kapitalerhalt, klare Verantwortlichkeiten und Entscheidungen über den Markt hinaus."],
    ],
    reality:{
      kicker:"Die Harpy-Stufe im Alltag", title:"Wer entscheidet, wenn das Vermögen unter Druck gerät?",
      intro:"Vermögen kann wachsen und dennoch von einer Immobilie, einer Währung oder einer Person abhängen. Auf dieser Stufe lernen Sie, solche Abhängigkeiten frühzeitig zu erkennen.",
      cases:[
        {title:"Vermögen haben, aber liquide Mittel brauchen",challenge:"Ein großer Teil des Familienvermögens steckt in einer Immobilie. Eine hohe Rechnung ist binnen 30 Tagen fällig, der Verkauf kann aber Monate dauern.",action:"Listen Sie Beträge, Fälligkeiten und bis dahin verfügbare Mittel auf. Ermitteln Sie die Lücke, ohne einen noch ungewissen Verkauf einzuplanen."},
        {title:"In einer Währung verdienen und in einer anderen zahlen",challenge:"Die Einnahmen fließen in brasilianischen Real, das Schulgeld für ein Kind im Ausland wird jedoch in Euro fällig. Die Kosten in Real können auch ohne Gebührenerhöhung steigen.",action:"Ordnen Sie Einnahmen und Zahlungen nach Währung und Datum. Vergleichen Sie zwei Wechselkursszenarien, um den sicheren vom kursabhängigen Betrag zu trennen."},
        {title:"Den Plan beim Ausfall einer Person fortführen",challenge:"Die zuständige Person ist nicht verfügbar. Die Familie weiß, dass die Vermögenswerte existieren, kennt aber weder den Ablageort der Unterlagen noch die Zugangsrechte.",action:"Führen Sie ein geschütztes Verzeichnis von Vermögenswerten, Verwahrstellen, Unterlagen und Kontakten. Notieren Sie Berechtigungen und offene Prüfungen, aber keine Passwörter."},
        {title:"Delegieren, ohne Entscheidungen aus der Hand zu geben",challenge:"Die Familie holt externe Hilfe, lässt aber offen, welche Entscheidungen der Dienstleister selbst ausführen darf und wer sie überprüft.",action:"Trennen Sie Vorschlag, Genehmigung, Ausführung und Kontrolle. Halten Sie fest, was vorab genehmigt werden muss und wie Ausnahmen zu melden sind."},
      ],
      progress:"Ein Fortschritt ist erkennbar, wenn die Familie ihre Abhängigkeiten erklären, Zuständigkeiten benennen und den Plan auch ohne eine Schlüsselperson fortsetzen kann.",
    },
    architecture:{
      kicker:"Vermögensstruktur · Harpy",title:"Ein Vermögen, das nicht von einer Person abhängt",
      intro:"Bringen Sie Unternehmensbeteiligungen, Finanzportfolio und Vermögenswerte in verschiedenen Währungen und Ländern zusammen. Regeln für Einkommen, Liquidität und Kontrolle müssen auch ohne den Gründer anwendbar sein.",
      layers:[
        {title:"Eigentum zuordnen",body:"Trennen Sie direkten Besitz von Beteiligungen über Unternehmen oder eine Holding. Halten Sie fest, wer Vermögenswerte kontrolliert, wo sie verwahrt werden und woher die Mittel stammen."},
        {title:"Liquidität je Währung planen",body:"Stellen Sie Ausgaben und Verbindlichkeiten den Mitteln in derselben Währung gegenüber. Ein hoher Papierwert begleicht keine fällige Rechnung, wenn der Verkauf Zeit braucht."},
        {title:"Entscheidungsregeln vereinbaren",body:"Legen Sie fest, wer vorschlägt, genehmigt und ausführt, auch in Krisen. Beobachten Sie Konzentrationen, Gegenparteien und damit verbundene Risiken."},
        {title:"Kontinuität vorbereiten",body:"Aktualisieren Sie das Verzeichnis und organisieren Sie den Zugang für Berechtigte. Prüfen Sie die Nachfolge mit qualifizierten Fachleuten für die jeweiligen Rechtsordnungen."},
      ],
      speedTitle:"Das passende Tempo: vorbereitet sein und langfristig planen",speed:"Prüfen Sie regelmäßig Liquidität und Währungsrisiko. Überprüfen Sie die Struktur mindestens jährlich sowie bei größeren Änderungen in der Familie, im Unternehmen oder beim Wohnsitz.",
      incomeTitle:"Wie Geldflüsse das Vermögen tragen",incomeFlow:["Gewinnausschüttungen und laufende Erträge","Mittel für Ausgaben und Verpflichtungen","Wiederanlage und Diversifizierung","Governance und Nachfolge"],
      note:"Dieses Lehrmaterial ersetzt keine auf Ihre Lage zugeschnittene Rechts-, Steuer- oder Vermögensberatung.",
    },
    editorial:{
      headline:"Planen Sie Ihr Vermögen für Jahrzehnte.",
      intro:"Verbinden Sie Zinsen, Währungen und Geopolitik mit Entscheidungen über Aufteilung, Schutz und Fortführung des Familienvermögens.",
      outcomes:["Verfolgen Sie, wie eine geldpolitische Entscheidung Wechselkurse und Kapitalkosten beeinflusst.","Ordnen Sie Liquidität, Erträge, Wachstum und Schutz den jeweiligen Zielen und Zeithorizonten zu.","Klären Sie, wer entscheidet, wer Unterlagen einsehen darf und wie der Plan weitergeführt wird.","Vergleichen Sie Rechtsordnung, Verwahrung und Währungsrisiko vor der Wahl eines globalen Anlagevehikels.","Vereinbaren Sie Regeln zur Überprüfung und Neugewichtung, statt auf jede Schlagzeile zu reagieren."],
      caseTitle:"Das Vermögen wächst. Reichen die liquiden Mittel?",
      caseIntro:"Fiktive Familie: 1 Million US-Dollar Bruttovermögen, davon 650.000 in Immobilien, 250.000 im eigenen Unternehmen und 100.000 in liquiden Anlagen.",
      caseSteps:[
        ["Konzentration berechnen","Die Immobilie allein macht 65 % aus. Zusammen mit dem Unternehmen sind 90 % des Vermögens nur mit längerer Vorlaufzeit zu verkaufen."],
        ["Kassenbestand unter Belastung prüfen","Werden im nächsten Jahr 60.000 US-Dollar benötigt, bleiben vor Steuern, Schulden und unerwarteten Ausgaben 40.000 US-Dollar liquide."],
        ["Nach Zeithorizont planen","Vergleichen Sie vor einer globalen Erweiterung die Liquiditätsszenarien, die Ziele je Währung und die Möglichkeit, die Anlagen ohne Zwangsverkauf zu halten."],
      ],
      caseNote:"Lehrbeispiel, keine Empfehlung für eine Vermögensaufteilung, Rechtsstruktur oder steuerliche Behandlung.",
      explore:"Den Lernpfad in der Praxis anwenden",
    },
  },
  it: {
    title:"Livello Harpia",
    primaryCta:"Scopri i servizi", viewEducation:"Consulta il programma completo", otherLevels:"Esplora gli altri livelli", levelFormiga:"Livello Formica",
    labels:{realityAction:"Cosa fare in pratica",realityProgress:"Come riconoscere i progressi",realityLink:"Il livello nella pratica",wealthArchitecture:"Struttura del patrimonio",layersTitle:"I pilastri della struttura"},
    principles:{
      conceptTitle:"Che cosa rappresenta Harpia?",
      philosophyParagraphs:["Harpia osserva paesi, istituzioni, imprese e investitori come parti dello stesso sistema. Tassi, valute e geopolitica influenzano i flussi di capitale in modi diversi.","Lo scopo non è prevedere ogni evento, ma costruire una struttura patrimoniale che funzioni in scenari diversi, protegga gli attivi e non dipenda da una sola persona."],
      coreMessage:"Guarda oltre il prezzo: chi stabilisce le regole, come si muove il capitale e che cosa garantisce continuità?",
      evolutionText:"Metti in relazione macroeconomia globale, protezione del capitale e pianificazione familiare di lungo periodo.",
    },
    stages:[
      ["Macroeconomia globale","Istituzioni, geopolitica, tassi d’interesse, valute e flussi internazionali di capitale."],
      ["Protezione del capitale","Conservazione del patrimonio, diversificazione e allocazione strategica."],
      ["Organizzazione familiare","Successione, patrimonio tra generazioni e pianificazione di lungo termine."],
      ["Sviluppo internazionale","Valute principali, attivi globali, conti internazionali e protezione."],
      ["Governo del patrimonio","Conservazione del capitale, responsabilità e decisioni che vanno oltre le oscillazioni di mercato."],
    ],
    reality:{
      kicker:"Harpia nella vita reale", title:"Chi decide quando il patrimonio è messo alla prova?",
      intro:"Un patrimonio può crescere e restare legato a un solo bene, a una sola valuta o a una sola persona. Harpia insegna a riconoscere queste dipendenze prima che diventino un’urgenza.",
      cases:[
        {title:"Possedere beni ma aver bisogno di liquidità",challenge:"Una famiglia concentra buona parte del patrimonio in un immobile. Una spesa importante scade tra 30 giorni, mentre la vendita potrebbe richiedere mesi.",action:"Elenca importi da pagare, scadenze e risorse disponibili in tempo. Individua l’eventuale mancanza senza contare su una vendita ancora incerta."},
        {title:"Incassare in una valuta e pagare in un’altra",challenge:"Le entrate arrivano in reais brasiliani, ma la retta scolastica di un figlio all’estero è in euro. Il costo in reais può salire senza aumenti della retta.",action:"Ordina entrate e pagamenti per valuta e data. Confronta due scenari di cambio per distinguere il costo già noto dalla parte che dipende dalla quotazione."},
        {title:"Assicurare continuità quando qualcuno si assenta",challenge:"La persona che segue il patrimonio non è disponibile. Gli altri familiari sanno che gli attivi esistono, ma ignorano dove sono i documenti e chi può accedere ai conti.",action:"Prepara un inventario protetto di attivi, custodi, documenti e contatti. Annota le autorizzazioni e le verifiche aperte, senza inserirvi password."},
        {title:"Delegare senza rinunciare alla decisione",challenge:"La famiglia si rivolge a un collaboratore esterno, ma non è chiaro quali decisioni possa eseguire da solo né chi controlli il lavoro svolto.",action:"Distingui chi propone, chi approva, chi esegue e chi verifica. Registra le decisioni che richiedono un’approvazione preventiva e come segnalare le eccezioni."},
      ],
      progress:"La famiglia progredisce quando sa spiegare le proprie dipendenze, individuare chi decide e portare avanti il piano senza appoggiarsi a una persona sola.",
    },
    architecture:{
      kicker:"Struttura del patrimonio · Harpia",title:"Un patrimonio che non dipende da una sola persona",
      intro:"Collega partecipazioni in imprese, portafoglio finanziario e attivi in valute e paesi diversi. Organizza reddito, liquidità e controllo con regole che funzionino anche in assenza del fondatore.",
      layers:[
        {title:"Mappare la proprietà",body:"Distingui ciò che possiedi direttamente da ciò che detieni tramite società o holding. Registra chi controlla gli attivi, dove sono custoditi e da dove arrivano i flussi."},
        {title:"Pianificare la liquidità per valuta",body:"Confronta debiti e spese con il denaro disponibile nella stessa valuta. Un alto valore sulla carta non paga una fattura urgente se vendere richiede tempo."},
        {title:"Stabilire le regole decisionali",body:"Indica chi propone, approva ed esegue, anche durante una crisi. Tieni sotto controllo concentrazioni, controparti e rischi collegati."},
        {title:"Preparare la continuità",body:"Mantieni aggiornato l’inventario e organizza l’accesso ai documenti per gli autorizzati. Valuta il passaggio generazionale con professionisti qualificati nelle giurisdizioni interessate."},
      ],
      speedTitle:"Il ritmo giusto: prontezza e pazienza",speed:"Verifica regolarmente liquidità ed esposizione valutaria. Rivedi la struttura almeno una volta l’anno e quando cambia in modo significativo la famiglia, l’impresa o il paese di residenza.",
      incomeTitle:"Come i flussi sostengono il patrimonio",incomeFlow:["Distribuzione degli utili e redditi degli attivi","Liquidità per spese e obblighi","Reinvestimento e diversificazione","Governance e passaggio generazionale"],
      note:"Contenuto didattico. Non sostituisce una consulenza legale, fiscale o patrimoniale adatta alla tua situazione.",
    },
    editorial:{
      headline:"Struttura il tuo patrimonio per i prossimi decenni.",
      intro:"Collega tassi, valute e geopolitica alle decisioni di allocazione, protezione e continuità del patrimonio familiare.",
      outcomes:["Segui gli effetti di una decisione monetaria sul cambio e sul costo del capitale.","Distingui liquidità, reddito, crescita e protezione secondo obiettivi e scadenze.","Mappa chi decide, chi accede ai documenti e come mantenere la continuità.","Confronta giurisdizione, custodia e rischio valutario prima di scegliere un veicolo globale.","Stabilisci regole di revisione e ribilanciamento invece di reagire a ogni notizia."],
      caseTitle:"Il patrimonio cresce, ma la liquidità tiene il passo?",
      caseIntro:"Famiglia immaginaria: 1 milione di dollari statunitensi di patrimonio lordo, con 650.000 in immobili, 250.000 nell’impresa di famiglia e 100.000 in investimenti liquidi.",
      caseSteps:[
        ["Misura la concentrazione","I soli immobili valgono il 65%. Insieme all’impresa formano il 90% del patrimonio, in attivi che richiedono più tempo per essere venduti."],
        ["Metti alla prova la liquidità","Se nei prossimi dodici mesi servono 60.000 dollari, ne restano 40.000 liquidi prima di imposte, debiti e spese impreviste."],
        ["Pianifica per orizzonte","Prima di aumentare l’esposizione globale, confronta gli scenari di cassa, gli obiettivi per valuta e la possibilità di detenere i beni senza vendite forzate."],
      ],
      caseNote:"Esempio didattico, non una raccomandazione di allocazione, struttura giuridica o trattamento fiscale.",
      explore:"Il percorso applicato a un caso pratico",
    },
  },
} satisfies Record<"fr" | "de" | "it", HarpiaLocaleCopy>;

export function getNativeHarpiaLocale(locale: string): HarpiaLocaleCopy | null {
  return locale === "fr" || locale === "de" || locale === "it" ? harpiaLocales[locale] : null;
}
