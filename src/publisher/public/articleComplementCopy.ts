import type { SupportedLocale } from "../../i18n/locales";

type Layer = readonly [title: string, question: string, action: string];
export type ComplementCopy = {
  mfoTitle: string; mfoKicker: string; mfoIntro: string; mfoCaption: string; mfoNoJs: string; question: string; action: string;
  layers: readonly [Layer, Layer, Layer, Layer, Layer, Layer, Layer];
  fxTitle: string; fxKicker: string; fxIntro: string; mock: string; assetInput: string; currencyInput: string;
  bounds: string; asset: string; currency: string; return: string; chart: string; rates: string; badInput: string;
  opening: string; ending: string; costs: string; reset: string; noJs: string;
};

// New languages must provide the complete dictionary. Do not fall back to another language in a published article.
export const complementCopy: Partial<Record<SupportedLocale, ComplementCopy>> = {
  "pt": {
    "mfoTitle": "Sete camadas de um Multi Family Office",
    "question": "Pergunta",
    "action": "Ação",
    "layers": [
      [
        "Mapeamento patrimonial",
        "O que a família tem, deve e pode usar agora?",
        "Registrar ativos, dívidas e prazos em um inventário."
      ],
      [
        "Alocação de ativos",
        "Que objetivo cada investimento atende?",
        "Separar os recursos para despesas próximas dos objetivos de longo prazo."
      ],
      [
        "Gestão de riscos",
        "O que aconteceria se a empresa parasse de distribuir lucros?",
        "Simular seis meses sem dividendos e rever o caixa necessário."
      ],
      [
        "Governança",
        "Quem decide e quem revisa as decisões?",
        "Definir responsáveis e registrar critérios de aprovação."
      ],
      [
        "Inteligência e coordenação",
        "Os especialistas usam as mesmas informações?",
        "Unificar os relatórios e combinar uma revisão trimestral."
      ],
      [
        "Sucessão e educação",
        "A próxima geração conseguiria administrar o que receberá?",
        "Montar uma trilha de aprendizagem e simular uma decisão."
      ],
      [
        "Legado",
        "O que a família quer preservar além do dinheiro?",
        "Documentar valores e prioridades para orientar o próximo conselho."
      ]
    ],
    "fxTitle": "Quanto do retorno chega à sua moeda?",
    "mock": "Exemplo fictício, sem custos",
    "assetInput": "Retorno do ativo na moeda de referência (%)",
    "currencyInput": "Variação da moeda de referência frente à sua (%)",
    "bounds": "Use taxas de −100% a 300%. Valor negativo indica queda frente à sua moeda.",
    "asset": "Ativo",
    "currency": "Moeda",
    "return": "Retorno na sua moeda",
    "chart": "O centro representa zero. As três barras usam a mesma escala neste cenário.",
    "mfoKicker": "Patrimônio · Exemplo fictício",
    "mfoIntro": "Uma família empresária tem imóveis, investimentos e participação na empresa. Abra cada camada, da base ao topo, para ver o que ela investigaria antes de tomar decisões.",
    "mfoCaption": "O desenho indica a camada aberta na lista.",
    "mfoNoJs": "Sem JavaScript, a ilustração fica estática. As sete camadas continuam disponíveis na lista.",
    "fxKicker": "Índia",
    "fxIntro": "Imagine um ativo indiano. O preço sobe na moeda de referência, mas essa moeda perde valor frente à sua. Para combinar os efeitos, multiplique os fatores: somar as taxas daria outra resposta.",
    "rates": "Taxas hipotéticas",
    "badInput": "Preencha as duas taxas com valores entre −100% e 300%.",
    "opening": "Valor inicial na sua moeda",
    "ending": "Valor final na sua moeda",
    "costs": "Sem taxas, impostos ou spread.",
    "reset": "Restaurar exemplo",
    "noJs": "Sem JavaScript, este bloco mostra o cenário inicial."
  },
  "en": {
    "mfoTitle": "Seven layers of a Multi Family Office",
    "question": "Question",
    "action": "Action",
    "layers": [
      [
        "Asset and liability inventory",
        "What does the family own, owe, and have available now?",
        "List assets, debts, and due dates in one inventory."
      ],
      [
        "Asset allocation",
        "What goal does each investment serve?",
        "Separate near-term spending money from long-term funds."
      ],
      [
        "Risk management",
        "What if the business stopped paying dividends?",
        "Model six months without dividends and revisit cash needs."
      ],
      [
        "Governance",
        "Who decides and who reviews those decisions?",
        "Assign responsibilities and document approval criteria."
      ],
      [
        "Information and coordination",
        "Are advisers working from the same information?",
        "Consolidate reporting and set a quarterly review."
      ],
      [
        "Succession and education",
        "Could the next generation manage what it inherits?",
        "Make a learning plan and practice one decision."
      ],
      [
        "Legacy",
        "What does the family want to preserve beyond money?",
        "Write down the values and priorities that should guide the next council."
      ]
    ],
    "fxTitle": "How much of the return reaches your currency?",
    "mock": "Illustrative example, excluding costs",
    "assetInput": "Asset return in the reference currency (%)",
    "currencyInput": "Change in the reference currency against yours (%)",
    "bounds": "Enter rates from −100% to 300%. A negative value means the reference currency weakened against yours.",
    "asset": "Asset",
    "currency": "Currency",
    "return": "Return in your currency",
    "chart": "The midpoint represents zero. All three bars use the same scale.",
    "mfoKicker": "Wealth · Fictional example",
    "mfoIntro": "A business-owning family holds property, investments and a stake in its company. Open each layer, from the foundation up, to see what the family would check before making decisions.",
    "mfoCaption": "The stack highlights the layer open in the list.",
    "mfoNoJs": "Without JavaScript the illustration is static; the list still explains all seven layers.",
    "fxKicker": "India",
    "fxIntro": "Imagine an Indian asset whose price rises in the reference currency while that currency weakens against yours. Multiply the two factors to combine them; adding the rates would give a different answer.",
    "rates": "Hypothetical rates",
    "badInput": "Enter both rates between −100% and 300%.",
    "opening": "Starting value in your currency",
    "ending": "Ending value in your currency",
    "costs": "Excludes fees, taxes and spreads.",
    "reset": "Reset example",
    "noJs": "Without JavaScript, this panel shows the original example."
  },
  "fr": {
    "mfoTitle": "Les sept niveaux d’un Multi Family Office",
    "question": "Question",
    "action": "Action",
    "layers": [
      [
        "Cartographie patrimoniale",
        "Que possède et doit la famille, et de quoi dispose-t-elle immédiatement ?",
        "Inventorier les actifs, les dettes et leurs échéances."
      ],
      [
        "Allocation d’actifs",
        "À quel objectif répond chaque placement ?",
        "Séparer les dépenses à venir des objectifs de long terme."
      ],
      [
        "Gestion des risques",
        "Et si l’entreprise cessait de verser des dividendes ?",
        "Simuler six mois sans dividendes et réévaluer les besoins de trésorerie."
      ],
      [
        "Gouvernance",
        "Qui prend les décisions et qui les contrôle ?",
        "Définir les responsabilités et les critères d’approbation."
      ],
      [
        "Information et coordination",
        "Les spécialistes travaillent-ils avec les mêmes informations ?",
        "Regrouper les rapports et fixer une revue trimestrielle."
      ],
      [
        "Succession et éducation",
        "La génération suivante saurait-elle gérer ce qu’elle recevra ?",
        "Établir un plan de formation et simuler une décision."
      ],
      [
        "Héritage",
        "Que veut transmettre la famille au-delà de l’argent ?",
        "Consigner les valeurs et les priorités qui guideront le prochain conseil."
      ]
    ],
    "fxTitle": "Quel rendement obtient-on dans sa propre devise ?",
    "mock": "Exemple fictif, hors frais",
    "assetInput": "Rendement de l’actif dans sa devise de référence (%)",
    "currencyInput": "Variation de la devise de référence par rapport à la vôtre (%)",
    "bounds": "Saisissez des taux entre −100 % et 300 %. Une valeur négative indique que la devise de référence a reculé face à la vôtre.",
    "asset": "Actif",
    "currency": "Devise",
    "return": "Rendement dans votre devise",
    "chart": "Le centre représente zéro. Les trois barres utilisent la même échelle.",
    "mfoKicker": "Patrimoine · Exemple fictif",
    "mfoIntro": "Une famille d’entrepreneurs détient des biens immobiliers, des placements et une participation dans son entreprise. Ouvrez chaque niveau, de la base au sommet, pour voir ce qu’elle vérifierait avant de prendre une décision.",
    "mfoCaption": "La pile met en évidence le niveau ouvert dans la liste.",
    "mfoNoJs": "Sans JavaScript, l’illustration reste fixe. La liste décrit toujours les sept niveaux.",
    "fxKicker": "Inde",
    "fxIntro": "Imaginez un actif indien dont le prix augmente dans sa devise de référence, alors que cette devise recule par rapport à la vôtre. Multipliez les deux facteurs : additionner les taux donnerait un autre résultat.",
    "rates": "Taux hypothétiques",
    "badInput": "Saisissez les deux taux, compris entre −100 % et 300 %.",
    "opening": "Valeur de départ dans votre devise",
    "ending": "Valeur finale dans votre devise",
    "costs": "Hors frais, impôts et écart de change.",
    "reset": "Réinitialiser l’exemple",
    "noJs": "Sans JavaScript, ce bloc affiche le scénario initial."
  }
};
