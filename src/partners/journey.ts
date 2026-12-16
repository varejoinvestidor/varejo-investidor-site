import type { CommercialCopy } from "./commercial";
import { applyFlat } from "./applyFlat";
import { localePack } from "./packs";

export type JourneyCopy = {
  motto: string;
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  sub: string;
  stages: {
    title: string;
    lead: string;
    dutiesTitle: string;
    duties: string[];
    benefitsTitle: string;
    benefits: string[];
    note: string;
  }[];
  visualEyebrow: string;
  visualTitle: string;
  visualText: string;
  layers: CommercialCopy["layers"];
  evolutionTitle: string;
  evolution: string[];
  evolutionNote: string;
  meritTitle: string;
  pillars: string[];
};

const pt: JourneyCopy = {
  motto: "Entre como afiliado. Evolua como líder. Construa como sócio.",
  eyebrow: "Jornada",
  title: "Uma jornada. Três etapas. Crescimento por mérito.",
  text: "No Partnership Varejo Investidor, todos começam como afiliados. A evolução acontece por resultados, consistência, liderança, contribuição estratégica e aprovação da direção. Não há inscrição direta para líder ou sócio.",
  cta: "Comece sua jornada no Partnership.",
  sub: "Todos começam como afiliados. O crescimento é construído com resultados, mérito e contribuição.",
  stages: [
    {
      title: "Afiliado",
      lead: "O ponto de partida. Todos os participantes começam aqui.",
      dutiesTitle: "Responsabilidades",
      duties: [
        "Divulgar produtos e serviços.",
        "Desenvolver relacionamentos comerciais.",
        "Atrair clientes.",
        "Gerar vendas por meio de links individuais.",
        "Participar das campanhas.",
        "Construir histórico de desempenho.",
      ],
      benefitsTitle: "Benefícios",
      benefits: [
        "Comissão sobre vendas válidas.",
        "Acesso a materiais comerciais.",
        "Participação em campanhas.",
        "Programa Varejo Partners Rewards.",
        "Possibilidade de evolução profissional.",
      ],
      note: "O ingresso no Partnership acontece como afiliado.",
    },
    {
      title: "Líder",
      lead: "Afiliados com resultados consistentes, capacidade de liderança e contribuição para o crescimento podem ser convidados a assumir uma operação.",
      dutiesTitle: "Responsabilidades",
      duties: [
        "Desenvolver equipes.",
        "Coordenar afiliados.",
        "Organizar operações por idioma ou país.",
        "Desenvolver campanhas.",
        "Expandir mercados.",
        "Acompanhar resultados.",
        "Contribuir para o crescimento institucional.",
      ],
      benefitsTitle: "Benefícios",
      benefits: [
        "Remuneração de liderança conforme contrato.",
        "Possibilidade de coordenar equipes.",
        "Participação em projetos de expansão.",
        "Maior responsabilidade operacional.",
        "Reconhecimento dentro do ecossistema.",
      ],
      note: "A promoção depende de avaliação e aprovação da direção. Não há candidatura direta.",
    },
    {
      title: "Sócio estratégico",
      lead: "Líderes com contribuição excepcional, visão empresarial e capacidade de construção de longo prazo podem ser convidados pela direção a discutir ingresso na sociedade.",
      dutiesTitle: "Possibilidades, conforme negociação e formalização",
      duties: [
        "Participação societária: ingresso no quadro societário mediante quotas ou ações, conforme a estrutura jurídica adotada.",
        "Participação econômica: percentual na receita bruta ou em outra base definida em contrato.",
        "Participação nas decisões: direitos de voto e decisões estratégicas, conforme o acordo de sócios.",
        "Direção empresarial: responsabilidades executivas mediante nomeação e aprovação formal.",
      ],
      benefitsTitle: "O que esta etapa não promete",
      benefits: [
        "Não há percentual, valuation ou direito societário publicado nesta página.",
        "Não há participação automática na diretoria, na receita ou nas decisões.",
        "A seleção é interna. Não existe candidatura direta à sociedade.",
      ],
      note: "É uma mudança de posição: de participante da operação para potencial integrante da estrutura societária e de governança.",
    },
  ],
  visualEyebrow: "Sua jornada de crescimento",
  visualTitle: "Três plataformas. Uma subida.",
  visualText: "Cada etapa aumenta responsabilidade, participação e envolvimento na companhia. A passagem de uma plataforma à seguinte é um convite, não um formulário.",
  layers: [
    {
      kicker: "Etapa 01",
      title: "Afiliado",
      text: "O ingresso. Divulgação, relacionamento, vendas pelo link individual e histórico de desempenho.",
      points: ["Produtos e serviços", "Clientes", "Links individuais", "Campanhas", "Rewards"],
    },
    {
      kicker: "Etapa 02",
      title: "Líder",
      text: "Convite para desenvolver equipes, idiomas, países e campanhas, com remuneração definida em contrato.",
      points: ["Equipes", "Idiomas e países", "Operações", "Expansão", "Aprovação da direção"],
    },
    {
      kicker: "Etapa 03",
      title: "Sócio estratégico",
      text: "Convite para discutir sociedade, participação econômica, decisões e direção. Tudo depende de negociação e formalização.",
      points: ["Sociedade", "Base econômica contratual", "Decisões", "Nomeação formal"],
    },
  ],
  evolutionTitle: "Como funciona a evolução",
  evolution: [
    "Todos ingressam como afiliados.",
    "Os resultados são acompanhados continuamente.",
    "Quem demonstra capacidade de liderança pode ser convidado a assumir equipes e mercados.",
    "Líderes com contribuição excepcional podem ser selecionados pela direção para uma oportunidade de participação societária.",
    "A eventual entrada na sociedade depende de negociação, aprovação e formalização jurídica.",
  ],
  evolutionNote: "A progressão não é automática nem garantida.",
  meritTitle: "Critérios de meritocracia",
  pillars: [
    "Resultados comerciais.",
    "Consistência e retenção.",
    "Capacidade de liderança.",
    "Integridade e conformidade.",
    "Contribuição estratégica e visão de longo prazo.",
  ],
};

const en: JourneyCopy = {
  motto: "Enter as an affiliate. Grow as a leader. Build as a partner.",
  eyebrow: "Path",
  title: "One path. Three stages. Growth by merit.",
  text: "In Varejo Investidor Partnership, everyone starts as an affiliate. Progress depends on results, consistency, leadership, strategic contribution and approval by leadership. There is no direct application to become a leader or a partner.",
  cta: "Start your Partnership path.",
  sub: "Everyone starts as an affiliate. Growth is built with results, merit and contribution.",
  stages: [
    {
      title: "Affiliate",
      lead: "The starting point. Every participant begins here.",
      dutiesTitle: "Responsibilities",
      duties: [
        "Promote products and services.",
        "Build commercial relationships.",
        "Attract clients.",
        "Generate sales through individual links.",
        "Join campaigns.",
        "Build a performance record.",
      ],
      benefitsTitle: "Benefits",
      benefits: [
        "Commission on valid sales.",
        "Access to commercial materials.",
        "Participation in campaigns.",
        "Varejo Partners Rewards.",
        "A path for professional growth.",
      ],
      note: "Entry into Partnership is as an affiliate.",
    },
    {
      title: "Leader",
      lead: "Affiliates with consistent results, leadership capacity and a contribution to growth may be invited to run an operation.",
      dutiesTitle: "Responsibilities",
      duties: [
        "Develop teams.",
        "Coordinate affiliates.",
        "Organize operations by language or country.",
        "Develop campaigns.",
        "Expand markets.",
        "Follow results.",
        "Contribute to institutional growth.",
      ],
      benefitsTitle: "Benefits",
      benefits: [
        "Leadership compensation under contract.",
        "The chance to coordinate teams.",
        "Participation in expansion projects.",
        "Greater operational responsibility.",
        "Recognition inside the ecosystem.",
      ],
      note: "Promotion depends on review and approval. There is no direct application.",
    },
    {
      title: "Strategic partner",
      lead: "Leaders with exceptional contribution, business vision and long-term building capacity may be invited to discuss joining the company.",
      dutiesTitle: "Possibilities, subject to negotiation and formal documents",
      duties: [
        "Equity participation: joining the ownership structure through quotas or shares, under the legal form adopted.",
        "Economic participation: a percentage of gross revenue or another base defined in contract.",
        "Decision rights: voting and strategic decisions, under the shareholders agreement.",
        "Executive roles: appointment to management, subject to formal approval.",
      ],
      benefitsTitle: "What this stage does not promise",
      benefits: [
        "No percentage, valuation or ownership right is published on this page.",
        "No automatic seat on the board, share of revenue or decision right.",
        "Selection is internal. There is no direct application to ownership.",
      ],
      note: "This is a change of position: from an operator to a potential member of the ownership and governance structure.",
    },
  ],
  visualEyebrow: "Your growth path",
  visualTitle: "Three platforms. One ascent.",
  visualText: "Each stage raises responsibility, participation and involvement in the company. Moving up is an invitation, not a form.",
  layers: [
    {
      kicker: "Stage 01",
      title: "Affiliate",
      text: "Entry. Promotion, relationships, sales through an individual link and a performance record.",
      points: ["Products and services", "Clients", "Individual links", "Campaigns", "Rewards"],
    },
    {
      kicker: "Stage 02",
      title: "Leader",
      text: "An invitation to develop teams, languages, countries and campaigns, with compensation set in contract.",
      points: ["Teams", "Languages and countries", "Operations", "Expansion", "Leadership approval"],
    },
    {
      kicker: "Stage 03",
      title: "Strategic partner",
      text: "An invitation to discuss ownership, economic participation, decisions and management. Everything depends on negotiation and formal documents.",
      points: ["Ownership", "Contractual economic base", "Decisions", "Formal appointment"],
    },
  ],
  evolutionTitle: "How progress works",
  evolution: [
    "Everyone enters as an affiliate.",
    "Results are followed continuously.",
    "People who show leadership capacity may be invited to take teams and markets.",
    "Leaders with exceptional contribution may be selected for an ownership conversation.",
    "Any entry into ownership depends on negotiation, approval and legal formalization.",
  ],
  evolutionNote: "Progress is neither automatic nor guaranteed.",
  meritTitle: "Merit criteria",
  pillars: [
    "Commercial results.",
    "Consistency and retention.",
    "Leadership capacity.",
    "Integrity and compliance.",
    "Strategic contribution and long-term vision.",
  ],
};

const es: JourneyCopy = {
  ...en,
  motto: "Entre como afiliado. Evolucione como líder. Construya como socio.",
  eyebrow: "Recorrido",
  title: "Un recorrido. Tres etapas. Crecimiento por mérito.",
  text: "En Varejo Investidor Partnership, todos empiezan como afiliados. La evolución depende de resultados, consistencia, liderazgo, contribución estratégica y aprobación de la dirección. No hay inscripción directa para líder o socio.",
  cta: "Comience su recorrido en Partnership.",
  sub: "Todos empiezan como afiliados. El crecimiento se construye con resultados, mérito y contribución.",
  stages: [
    {
      title: "Afiliado",
      lead: "El punto de partida. Todos los participantes empiezan aquí.",
      dutiesTitle: "Responsabilidades",
      duties: [
        "Divulgar productos y servicios.",
        "Desarrollar relaciones comerciales.",
        "Atraer clientes.",
        "Generar ventas con enlaces individuales.",
        "Participar en campañas.",
        "Construir historial de desempeño.",
      ],
      benefitsTitle: "Beneficios",
      benefits: [
        "Comisión sobre ventas válidas.",
        "Acceso a materiales comerciales.",
        "Participación en campañas.",
        "Programa Varejo Partners Rewards.",
        "Posibilidad de evolución profesional.",
      ],
      note: "El ingreso al Partnership es como afiliado.",
    },
    {
      title: "Líder",
      lead: "Afiliados con resultados consistentes, capacidad de liderazgo y contribución al crecimiento pueden ser invitados a asumir una operación.",
      dutiesTitle: "Responsabilidades",
      duties: [
        "Desarrollar equipos.",
        "Coordinar afiliados.",
        "Organizar operaciones por idioma o país.",
        "Desarrollar campañas.",
        "Expandir mercados.",
        "Acompañar resultados.",
        "Contribuir al crecimiento institucional.",
      ],
      benefitsTitle: "Beneficios",
      benefits: [
        "Remuneración de liderazgo según contrato.",
        "Posibilidad de coordinar equipos.",
        "Participación en proyectos de expansión.",
        "Mayor responsabilidad operativa.",
        "Reconocimiento dentro del ecosistema.",
      ],
      note: "La promoción depende de evaluación y aprobación. No hay candidatura directa.",
    },
    {
      title: "Socio estratégico",
      lead: "Los líderes con contribución excepcional, visión empresarial y capacidad de construcción a largo plazo pueden ser invitados a conversar sobre el ingreso a la sociedad.",
      dutiesTitle: "Posibilidades, según negociación y formalización",
      duties: [
        "Participación societaria: ingreso al cuadro societario mediante cuotas o acciones, según la estructura jurídica.",
        "Participación económica: porcentaje sobre la facturación bruta u otra base definida en contrato.",
        "Participación en decisiones: voto y decisiones estratégicas, según el acuerdo de socios.",
        "Dirección empresarial: responsabilidades ejecutivas mediante nombramiento y aprobación formal.",
      ],
      benefitsTitle: "Lo que esta etapa no promete",
      benefits: [
        "No hay porcentaje, valuación ni derecho societario publicado en esta página.",
        "No hay participación automática en la dirección, en los ingresos ni en las decisiones.",
        "La selección es interna. No existe candidatura directa a la sociedad.",
      ],
      note: "Es un cambio de posición: de participante de la operación a potencial integrante de la estructura societaria y de gobernanza.",
    },
  ],
  visualEyebrow: "Su recorrido de crecimiento",
  visualTitle: "Tres plataformas. Una subida.",
  visualText: "Cada etapa aumenta responsabilidad, participación e involucramiento en la compañía. El paso es una invitación, no un formulario.",
  layers: [
    {
      kicker: "Etapa 01",
      title: "Afiliado",
      text: "El ingreso. Divulgación, relación, ventas por enlace individual e historial de desempeño.",
      points: ["Productos y servicios", "Clientes", "Enlaces individuales", "Campañas", "Rewards"],
    },
    {
      kicker: "Etapa 02",
      title: "Líder",
      text: "Invitación para desarrollar equipos, idiomas, países y campañas, con remuneración definida en contrato.",
      points: ["Equipos", "Idiomas y países", "Operaciones", "Expansión", "Aprobación de la dirección"],
    },
    {
      kicker: "Etapa 03",
      title: "Socio estratégico",
      text: "Invitación para conversar sobre sociedad, participación económica, decisiones y dirección. Todo depende de negociación y formalización.",
      points: ["Sociedad", "Base económica contractual", "Decisiones", "Nombramiento formal"],
    },
  ],
  evolutionTitle: "Cómo funciona la evolución",
  evolution: [
    "Todos ingresan como afiliados.",
    "Los resultados se acompañan de forma continua.",
    "Quien demuestra capacidad de liderazgo puede ser invitado a asumir equipos y mercados.",
    "Líderes con contribución excepcional pueden ser seleccionados para una oportunidad de participación societaria.",
    "La eventual entrada a la sociedad depende de negociación, aprobación y formalización jurídica.",
  ],
  evolutionNote: "La progresión no es automática ni está garantizada.",
  meritTitle: "Criterios de meritocracia",
  pillars: [
    "Resultados comerciales.",
    "Consistencia y retención.",
    "Capacidad de liderazgo.",
    "Integridad y conformidad.",
    "Contribución estratégica y visión de largo plazo.",
  ],
};

export function journeyCopyFor(locale: string): JourneyCopy {
  if (locale === "pt") return pt;
  if (locale === "es") return es;
  const pack = localePack(locale);
  if (!pack) return en;
  return applyFlat(en, pack, "journey");
}
