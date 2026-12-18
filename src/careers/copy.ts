import { rolloutCareersCopy } from "./rolloutCareersCopy";
import { withEstablishedLocaleCopy, type EstablishedLocale } from "../i18n/locales";
import {
  APPLICATION_STAGES,
  DEPARTMENT_SLUGS,
  EMPLOYMENT_TYPES,
  SENIORITY_LEVELS,
  WORK_MODES,
  type ApplicationStage,
  type DepartmentSlug,
  type EmploymentType,
  type JobStatus,
  type SeniorityLevel,
  type WorkMode,
} from "./catalog";
import { SUPPORTED_LOCALES, type SupportedLocale } from "../i18n/locales";

export type CareersCopy = {
  footer: string;
  eyebrow: string;
  heroTitle: string;
  heroText: string;
  explore: string;
  cultureTitle: string;
  antTitle: string;
  antText: string;
  wolfTitle: string;
  wolfText: string;
  harpyTitle: string;
  harpyText: string;
  jobsTitle: string;
  jobsText: string;
  filters: {
    country: string;
    city: string;
    department: string;
    mode: string;
    type: string;
    seniority: string;
    language: string;
    search: string;
    all: string;
    clear: string;
    suggested: string;
    applySuggestion: string;
  };
  global: string;
  remoteWorld: string;
  allCountries: string;
  cardCta: string;
  published: string;
  emptyTitle: string;
  emptyText: string;
  talentCta: string;
  talentTitle: string;
  talentText: string;
  apply: string;
  share: string;
  copyLink: string;
  copied: string;
  linkedin: string;
  whatsapp: string;
  originalLanguage: string;
  code: string;
  location: string;
  salary: string;
  about: string;
  responsibilities: string;
  requirements: string;
  nice: string;
  languages: string;
  benefits: string;
  stages: string;
  deadline: string;
  noDeadline: string;
  form: {
    name: string;
    email: string;
    phone: string;
    country: string;
    city: string;
    linkedin: string;
    portfolio: string;
    languages: string;
    addLanguage: string;
    experience: string;
    salary: string;
    currency: string;
    availability: string;
    presentation: string;
    resume: string;
    resumeHint: string;
    privacy: string;
    submit: string;
    sending: string;
    protocol: string;
    success: string;
    talentConsent: string;
    talentSubmit: string;
    required: string;
    optional: string;
  };
  errors: {
    required: string;
    email: string;
    file: string;
    size: string;
    rate: string;
    duplicate: string;
    closed: string;
    generic: string;
    privacy: string;
    talentConsent: string;
  };
  dept: Record<DepartmentSlug, string>;
  mode: Record<WorkMode, string>;
  type: Record<EmploymentType, string>;
  seniority: Record<SeniorityLevel, string>;
  stage: Record<ApplicationStage, string>;
  proficiency: Record<"basic" | "intermediate" | "advanced" | "native", string>;
  status: Record<JobStatus, string>;
};

const en: CareersCopy = {
  footer: "Careers",
  eyebrow: "Careers",
  heroTitle: "Build the future of global markets with us.",
  heroText:
    "We are building a global financial ecosystem that connects knowledge, technology, markets, and people. Find opportunities to grow with us, wherever you are.",
  explore: "Explore opportunities",
  cultureTitle: "Our culture",
  antTitle: "Ant | Discipline and execution",
  antText: "We value people who understand the importance of consistency, responsibility, and daily building.",
  wolfTitle: "Wolf | Strategy and intelligence",
  wolfText: "We look for professionals who can read scenarios, solve problems, and turn knowledge into results.",
  harpyTitle: "Harpy | Global vision",
  harpyText: "We build for the long term, connecting markets, cultures, technologies, and international opportunities.",
  jobsTitle: "Open opportunities",
  jobsText: "Filter by market, team, and way of working. Every opening published here is a real role.",
  filters: {
    country: "Country",
    city: "City",
    department: "Department",
    mode: "Work mode",
    type: "Contract type",
    seniority: "Seniority",
    language: "Language",
    search: "Keyword",
    all: "All",
    clear: "Clear filters",
    suggested: "Suggested for your region",
    applySuggestion: "Show these roles",
  },
  global: "Global",
  remoteWorld: "International remote",
  allCountries: "All countries",
  cardCta: "View opportunity",
  published: "Published",
  emptyTitle: "There are no open roles right now.",
  emptyText: "The team publishes roles as the structure grows. Leave your profile in the talent pool and we will know who you are when the next opening appears.",
  talentCta: "Join the talent pool",
  talentTitle: "Your next opportunity may be under construction right now.",
  talentText: "Join our global talent pool and let the team know your profile for future opportunities.",
  apply: "Apply",
  share: "Share",
  copyLink: "Copy link",
  copied: "Link copied",
  linkedin: "LinkedIn",
  whatsapp: "WhatsApp",
  originalLanguage: "Shown in the original language",
  code: "Reference",
  location: "Location",
  salary: "Compensation",
  about: "About the opportunity",
  responsibilities: "Responsibilities",
  requirements: "Required",
  nice: "Preferred",
  languages: "Languages",
  benefits: "Benefits",
  stages: "Selection process",
  deadline: "Application deadline",
  noDeadline: "Open until the role is closed",
  form: {
    name: "Full name",
    email: "Email",
    phone: "Phone with country code",
    country: "Country of residence",
    city: "City",
    linkedin: "LinkedIn",
    portfolio: "Portfolio or personal site",
    languages: "Languages and proficiency",
    addLanguage: "Add language",
    experience: "Professional experience",
    salary: "Salary expectation",
    currency: "Currency",
    availability: "Availability to start",
    presentation: "Personal introduction",
    resume: "Resume",
    resumeHint: "PDF, DOC, or DOCX. Up to 10 MB.",
    privacy:
      "I agree to the processing of my personal data for this selection process, including storage of my resume for the retention period defined by Varejo Investidor. I can request access, correction, or deletion.",
    submit: "Submit application",
    sending: "Sending",
    protocol: "Application protocol",
    success: "We received your application.",
    talentConsent: "I agree to store my profile in the talent pool for future roles. This consent is separate from any job application.",
    talentSubmit: "Join the talent pool",
    required: "Required",
    optional: "Optional",
  },
  errors: {
    required: "Fill in the required fields.",
    email: "Enter a valid email.",
    file: "Send a PDF, DOC, or DOCX resume.",
    size: "The file exceeds 10 MB.",
    rate: "Too many attempts. Wait a minute.",
    duplicate: "You already applied for this role.",
    closed: "This role is not accepting applications.",
    generic: "We could not save your application. Try again.",
    privacy: "Accept the privacy notice to continue.",
    talentConsent: "Confirm the talent pool consent.",
  },
  dept: {
    "business-development": "Business development",
    sales: "Commercial and sales",
    marketing: "Marketing and communication",
    technology: "Technology and development",
    "market-analysis": "Market analysis",
    "financial-education": "Financial education",
    "customer-support": "Customer support",
    operations: "Operations",
    finance: "Finance",
    people: "People",
    compliance: "Compliance and legal",
    partnerships: "Strategic partnerships",
    "international-expansion": "International expansion",
    "design-content": "Design and content production",
  },
  mode: {
    onsite: "On-site",
    hybrid: "Hybrid",
    remote: "Remote",
    remote_international: "International remote",
  },
  type: {
    full_time: "Full-time",
    part_time: "Part-time",
    contractor: "Contractor",
    internship: "Internship",
    freelance: "Freelance",
    temporary: "Temporary",
  },
  seniority: {
    intern: "Intern",
    junior: "Junior",
    mid: "Mid-level",
    senior: "Senior",
    specialist: "Specialist",
    coordinator: "Coordinator",
    manager: "Manager",
    director: "Director",
    executive: "Executive",
  },
  stage: {
    received: "Application received",
    screening: "Screening",
    analysis: "Under review",
    shortlisted: "Shortlisted",
    interview_initial: "First interview",
    interview_technical: "Technical interview",
    final_review: "Final review",
    offer: "Offer sent",
    hired: "Hired",
    rejected: "Not selected",
    talent_pool: "Talent pool",
  },
  proficiency: { basic: "Basic", intermediate: "Intermediate", advanced: "Advanced", native: "Native" },
  status: {
    draft: "Draft",
    scheduled: "Scheduled",
    published: "Published",
    paused: "Paused",
    closed: "Closed",
    archived: "Archived",
  },
};

const pt: CareersCopy = {
  ...en,
  footer: "Trabalhe Conosco",
  eyebrow: "Carreiras",
  heroTitle: "Construa o futuro dos mercados globais conosco.",
  heroText:
    "Estamos construindo um ecossistema financeiro global que conecta conhecimento, tecnologia, mercados e pessoas. Encontre oportunidades para crescer conosco, independentemente de onde você esteja.",
  explore: "Explorar oportunidades",
  cultureTitle: "Nossa cultura",
  antTitle: "Formiga | Disciplina e execução",
  antText: "Valorizamos pessoas que compreendem a importância da consistência, da responsabilidade e da construção diária.",
  wolfTitle: "Lobo | Estratégia e inteligência",
  wolfText: "Buscamos profissionais capazes de interpretar cenários, solucionar problemas e transformar conhecimento em resultados.",
  harpyTitle: "Harpia | Visão global",
  harpyText: "Construímos pensando no longo prazo, conectando mercados, culturas, tecnologias e oportunidades internacionais.",
  jobsTitle: "Oportunidades disponíveis",
  jobsText: "Filtre por mercado, equipe e forma de trabalho. Cada vaga publicada aqui é uma oportunidade real.",
  filters: {
    country: "País",
    city: "Cidade",
    department: "Departamento",
    mode: "Modalidade de trabalho",
    type: "Tipo de contratação",
    seniority: "Senioridade",
    language: "Idioma",
    search: "Pesquisa por palavra-chave",
    all: "Todos",
    clear: "Limpar seleção",
    suggested: "Sugerido para a sua região",
    applySuggestion: "Ver estas vagas",
  },
  global: "Global",
  remoteWorld: "Remoto internacional",
  allCountries: "Todos os países",
  cardCta: "Ver oportunidade",
  published: "Publicação",
  emptyTitle: "Não há oportunidades abertas no momento.",
  emptyText:
    "A equipe publica vagas conforme a estrutura cresce. Deixe seu perfil no banco de talentos para que possamos conhecer você quando a próxima abertura existir.",
  talentCta: "Entrar no banco de talentos",
  talentTitle: "Sua próxima oportunidade pode estar sendo construída agora.",
  talentText: "Faça parte do nosso banco global de talentos e permita que nossa equipe conheça seu perfil para futuras oportunidades.",
  apply: "Candidatar-se",
  share: "Compartilhar",
  copyLink: "Copiar link",
  copied: "Link copiado",
  linkedin: "LinkedIn",
  whatsapp: "WhatsApp",
  originalLanguage: "Exibido no idioma original",
  code: "Código",
  location: "Localização",
  salary: "Faixa salarial",
  about: "Sobre a oportunidade",
  responsibilities: "Responsabilidades",
  requirements: "Requisitos obrigatórios",
  nice: "Requisitos desejáveis",
  languages: "Idiomas exigidos",
  benefits: "Benefícios",
  stages: "Etapas do processo seletivo",
  deadline: "Prazo para candidatura",
  noDeadline: "Aberta até o encerramento da vaga",
  form: {
    name: "Nome completo",
    email: "E-mail",
    phone: "Telefone com código internacional",
    country: "País de residência",
    city: "Cidade",
    linkedin: "LinkedIn",
    portfolio: "Portfólio ou site pessoal",
    languages: "Idiomas e níveis de proficiência",
    addLanguage: "Adicionar idioma",
    experience: "Experiência profissional",
    salary: "Pretensão salarial",
    currency: "Moeda",
    availability: "Disponibilidade para início",
    presentation: "Apresentação pessoal",
    resume: "Currículo",
    resumeHint: "PDF, DOC ou DOCX, até 10 MB.",
    privacy:
      "Autorizo o tratamento dos meus dados pessoais para este processo seletivo, inclusive o armazenamento do currículo pelo prazo de retenção definido pelo Varejo Investidor. Posso solicitar acesso, correção ou exclusão.",
    submit: "Enviar candidatura",
    sending: "Enviando",
    protocol: "Protocolo da candidatura",
    success: "Recebemos sua candidatura.",
    talentConsent:
      "Autorizo o armazenamento do meu perfil no banco de talentos para futuras oportunidades. Este consentimento é específico e separado de uma candidatura a vaga.",
    talentSubmit: "Entrar no banco de talentos",
    required: "Obrigatório",
    optional: "Opcional",
  },
  errors: {
    required: "Preencha os campos obrigatórios.",
    email: "Informe um e-mail válido.",
    file: "Envie um currículo em PDF, DOC ou DOCX.",
    size: "O arquivo passa de 10 MB.",
    rate: "Muitas tentativas. Aguarde um minuto.",
    duplicate: "Você já se candidatou a esta vaga.",
    closed: "Esta vaga não está recebendo candidaturas.",
    generic: "Não foi possível salvar sua candidatura. Tente novamente.",
    privacy: "Aceite o aviso de privacidade para continuar.",
    talentConsent: "Confirme o consentimento do banco de talentos.",
  },
  dept: {
    "business-development": "Desenvolvimento de Negócios",
    sales: "Comercial e Vendas",
    marketing: "Marketing e Comunicação",
    technology: "Tecnologia e Desenvolvimento",
    "market-analysis": "Análise de Mercados",
    "financial-education": "Educação Financeira",
    "customer-support": "Atendimento ao Cliente",
    operations: "Operações",
    finance: "Financeiro",
    people: "Recursos Humanos",
    compliance: "Compliance e Jurídico",
    partnerships: "Parcerias Estratégicas",
    "international-expansion": "Expansão Internacional",
    "design-content": "Design e Produção de Conteúdo",
  },
  mode: { onsite: "Presencial", hybrid: "Híbrido", remote: "Remoto", remote_international: "Remoto internacional" },
  type: {
    full_time: "Tempo integral",
    part_time: "Meio período",
    contractor: "Prestador de serviços",
    internship: "Estágio",
    freelance: "Freelancer",
    temporary: "Temporário",
  },
  seniority: {
    intern: "Estagiário",
    junior: "Júnior",
    mid: "Pleno",
    senior: "Sênior",
    specialist: "Especialista",
    coordinator: "Coordenador",
    manager: "Gerente",
    director: "Diretor",
    executive: "Executivo",
  },
  stage: {
    received: "Candidatura recebida",
    screening: "Triagem",
    analysis: "Em análise",
    shortlisted: "Pré-selecionado",
    interview_initial: "Entrevista inicial",
    interview_technical: "Entrevista técnica",
    final_review: "Avaliação final",
    offer: "Proposta enviada",
    hired: "Contratado",
    rejected: "Não selecionado",
    talent_pool: "Banco de talentos",
  },
  proficiency: { basic: "Básico", intermediate: "Intermediário", advanced: "Avançado", native: "Nativo" },
  status: {
    draft: "Rascunho",
    scheduled: "Agendada",
    published: "Publicada",
    paused: "Pausada",
    closed: "Encerrada",
    archived: "Arquivada",
  },
};

function overlay(patch: Partial<CareersCopy> & { dept?: Partial<CareersCopy["dept"]> }): CareersCopy {
  return {
    ...en,
    ...patch,
    filters: { ...en.filters, ...patch.filters },
    form: { ...en.form, ...patch.form },
    errors: { ...en.errors, ...patch.errors },
    dept: { ...en.dept, ...patch.dept },
    mode: { ...en.mode, ...patch.mode },
    type: { ...en.type, ...patch.type },
    seniority: { ...en.seniority, ...patch.seniority },
    stage: { ...en.stage, ...patch.stage },
    proficiency: { ...en.proficiency, ...patch.proficiency },
    status: { ...en.status, ...patch.status },
  };
}

const es = overlay({
  footer: "Trabaja con nosotros",
  eyebrow: "Carreras",
  heroTitle: "Construye el futuro de los mercados globales con nosotros.",
  heroText:
    "Estamos construyendo un ecosistema financiero global que conecta conocimiento, tecnología, mercados y personas. Encuentra oportunidades para crecer con nosotros, estés donde estés.",
  explore: "Explorar oportunidades",
  cultureTitle: "Nuestra cultura",
  antTitle: "Hormiga | Disciplina y ejecución",
  antText: "Valoramos a quienes entienden la importancia de la constancia, la responsabilidad y la construcción diaria.",
  wolfTitle: "Lobo | Estrategia e inteligencia",
  wolfText: "Buscamos profesionales capaces de leer escenarios, resolver problemas y convertir conocimiento en resultados.",
  harpyTitle: "Harpía | Visión global",
  harpyText: "Construimos a largo plazo, conectando mercados, culturas, tecnologías y oportunidades internacionales.",
  jobsTitle: "Oportunidades disponibles",
  jobsText: "Filtra por mercado, equipo y forma de trabajo. Cada vacante publicada es real.",
  filters: {
    country: "País",
    city: "Ciudad",
    department: "Departamento",
    mode: "Modalidad",
    type: "Tipo de contrato",
    seniority: "Seniority",
    language: "Idioma",
    search: "Palabra clave",
    all: "Todos",
    clear: "Limpiar selección",
    suggested: "Sugerido para tu región",
    applySuggestion: "Ver estas vacantes",
  },
  global: "Global",
  remoteWorld: "Remoto internacional",
  allCountries: "Todos los países",
  cardCta: "Ver oportunidad",
  published: "Publicación",
  emptyTitle: "No hay oportunidades abiertas en este momento.",
  emptyText: "El equipo publica vacantes a medida que la estructura crece. Deja tu perfil en el banco de talentos.",
  talentCta: "Entrar al banco de talentos",
  talentTitle: "Tu próxima oportunidad puede estar construyéndose ahora.",
  talentText: "Forma parte de nuestro banco global de talentos y permite que el equipo conozca tu perfil.",
  apply: "Postularme",
  copyLink: "Copiar enlace",
  copied: "Enlace copiado",
  originalLanguage: "Mostrado en el idioma original",
  code: "Código",
  location: "Ubicación",
  salary: "Rango salarial",
  about: "Sobre la oportunidad",
  responsibilities: "Responsabilidades",
  requirements: "Requisitos obligatorios",
  nice: "Requisitos deseables",
  languages: "Idiomas exigidos",
  benefits: "Beneficios",
  stages: "Etapas del proceso",
  deadline: "Plazo de postulación",
  noDeadline: "Abierta hasta el cierre de la vacante",
  form: {
    ...en.form,
    name: "Nombre completo",
    email: "Correo",
    phone: "Teléfono con código internacional",
    country: "País de residencia",
    city: "Ciudad",
    portfolio: "Portafolio o sitio personal",
    languages: "Idiomas y nivel",
    addLanguage: "Agregar idioma",
    experience: "Experiencia profesional",
    salary: "Expectativa salarial",
    currency: "Moneda",
    availability: "Disponibilidad de inicio",
    presentation: "Presentación personal",
    resume: "Currículum",
    resumeHint: "PDF, DOC o DOCX, hasta 10 MB.",
    privacy:
      "Autorizo el tratamiento de mis datos personales para este proceso de selección, incluido el almacenamiento del currículum durante el plazo de retención definido por Varejo Investidor. Puedo solicitar acceso, corrección o eliminación.",
    submit: "Enviar postulación",
    sending: "Enviando",
    protocol: "Protocolo de postulación",
    success: "Recibimos tu postulación.",
    talentConsent: "Autorizo guardar mi perfil en el banco de talentos para futuras oportunidades. Este consentimiento es independiente de una postulación.",
    talentSubmit: "Entrar al banco de talentos",
    required: "Obligatorio",
    optional: "Opcional",
  },
  errors: {
    required: "Completa los campos obligatorios.",
    email: "Introduce un correo válido.",
    file: "Envía un currículum en PDF, DOC o DOCX.",
    size: "El archivo supera 10 MB.",
    rate: "Demasiados intentos. Espera un minuto.",
    duplicate: "Ya te postulaste a esta vacante.",
    closed: "Esta vacante no recibe postulaciones.",
    generic: "No pudimos guardar tu postulación. Inténtalo de nuevo.",
    privacy: "Acepta el aviso de privacidad para continuar.",
    talentConsent: "Confirma el consentimiento del banco de talentos.",
  },
  dept: {
    "business-development": "Desarrollo de negocios",
    sales: "Comercial y ventas",
    marketing: "Marketing y comunicación",
    technology: "Tecnología y desarrollo",
    "market-analysis": "Análisis de mercados",
    "financial-education": "Educación financiera",
    "customer-support": "Atención al cliente",
    operations: "Operaciones",
    finance: "Finanzas",
    people: "Recursos humanos",
    compliance: "Cumplimiento y legal",
    partnerships: "Alianzas estratégicas",
    "international-expansion": "Expansión internacional",
    "design-content": "Diseño y producción de contenido",
  },
  mode: { onsite: "Presencial", hybrid: "Híbrido", remote: "Remoto", remote_international: "Remoto internacional" },
  type: {
    full_time: "Tiempo completo",
    part_time: "Medio tiempo",
    contractor: "Prestador de servicios",
    internship: "Pasantía",
    freelance: "Freelance",
    temporary: "Temporal",
  },
  seniority: {
    intern: "Pasante",
    junior: "Junior",
    mid: "Semi senior",
    senior: "Senior",
    specialist: "Especialista",
    coordinator: "Coordinador",
    manager: "Gerente",
    director: "Director",
    executive: "Ejecutivo",
  },
});

const fr = overlay({
  footer: "Nous rejoindre",
  eyebrow: "Carrières",
  heroTitle: "Construisez avec nous l'avenir des marchés mondiaux.",
  heroText:
    "Nous bâtissons un écosystème financier mondial qui relie le savoir, la technologie, les marchés et les personnes. Trouvez des opportunités pour grandir avec nous, où que vous soyez.",
  explore: "Explorer les opportunités",
  cultureTitle: "Notre culture",
  antTitle: "Fourmi | Discipline et exécution",
  antText: "Nous valorisons celles et ceux qui comprennent la constance, la responsabilité et la construction quotidienne.",
  wolfTitle: "Loup | Stratégie et intelligence",
  wolfText: "Nous cherchons des professionnels capables de lire les scénarios, résoudre des problèmes et transformer le savoir en résultats.",
  harpyTitle: "Harpie | Vision globale",
  harpyText: "Nous construisons sur le long terme, en reliant marchés, cultures, technologies et opportunités internationales.",
  jobsTitle: "Opportunités ouvertes",
  emptyTitle: "Aucune opportunité ouverte pour le moment.",
  emptyText: "L'équipe publie des postes au fur et à mesure. Laissez votre profil dans le vivier de talents.",
  talentTitle: "Votre prochaine opportunité est peut-être en construction.",
  talentText: "Rejoignez notre vivier mondial de talents et laissez l'équipe connaître votre profil.",
  apply: "Postuler",
  copyLink: "Copier le lien",
  copied: "Lien copié",
  originalLanguage: "Affiché dans la langue d'origine",
  cardCta: "Voir l'opportunité",
  form: {
    ...en.form,
    name: "Nom complet",
    phone: "Téléphone avec indicatif",
    country: "Pays de résidence",
    city: "Ville",
    resume: "CV",
    resumeHint: "PDF, DOC ou DOCX, 10 Mo maximum.",
    privacy:
      "J'autorise le traitement de mes données personnelles pour ce recrutement, y compris la conservation de mon CV pendant la durée définie par Varejo Investidor. Je peux demander l'accès, la rectification ou l'effacement.",
    submit: "Envoyer la candidature",
    success: "Nous avons reçu votre candidature.",
    talentConsent: "J'accepte que mon profil soit conservé dans le vivier de talents. Ce consentement est distinct d'une candidature.",
    talentSubmit: "Rejoindre le vivier",
  },
  errors: {
    required: "Remplissez les champs obligatoires.",
    email: "Indiquez un e-mail valide.",
    file: "Envoyez un CV PDF, DOC ou DOCX.",
    size: "Le fichier dépasse 10 Mo.",
    rate: "Trop de tentatives. Patientez une minute.",
    duplicate: "Vous avez déjà postulé à ce poste.",
    closed: "Ce poste n'accepte plus de candidatures.",
    generic: "Impossible d'enregistrer la candidature.",
    privacy: "Acceptez l'avis de confidentialité.",
    talentConsent: "Confirmez le consentement du vivier.",
  },
  mode: { onsite: "Sur site", hybrid: "Hybride", remote: "À distance", remote_international: "À distance international" },
});

const de = overlay({
  footer: "Karriere",
  eyebrow: "Karriere",
  heroTitle: "Gestalten Sie mit uns die Zukunft der globalen Märkte.",
  heroText:
    "Wir bauen ein globales Finanzökosystem, das Wissen, Technologie, Märkte und Menschen verbindet. Finden Sie Möglichkeiten, mit uns zu wachsen, egal wo Sie sind.",
  explore: "Chancen entdecken",
  cultureTitle: "Unsere Kultur",
  antTitle: "Ameise | Disziplin und Umsetzung",
  antText: "Wir schätzen Menschen, die Konsequenz, Verantwortung und tägliches Bauen verstehen.",
  wolfTitle: "Wolf | Strategie und Intelligenz",
  wolfText: "Wir suchen Fachleute, die Szenarien lesen, Probleme lösen und Wissen in Ergebnisse verwandeln.",
  harpyTitle: "Harpyie | Globale Sicht",
  harpyText: "Wir bauen langfristig und verbinden Märkte, Kulturen, Technologien und internationale Chancen.",
  jobsTitle: "Offene Stellen",
  emptyTitle: "Derzeit sind keine Stellen offen.",
  emptyText: "Das Team veröffentlicht Rollen, sobald die Struktur wächst. Hinterlegen Sie Ihr Profil im Talentpool.",
  talentTitle: "Ihre nächste Chance entsteht vielleicht gerade.",
  talentText: "Werden Sie Teil unseres globalen Talentpools.",
  apply: "Bewerben",
  cardCta: "Stelle ansehen",
  copyLink: "Link kopieren",
  copied: "Link kopiert",
  originalLanguage: "In der Originalsprache angezeigt",
  form: {
    ...en.form,
    name: "Vollständiger Name",
    phone: "Telefon mit Ländervorwahl",
    country: "Wohnsitzland",
    city: "Stadt",
    resume: "Lebenslauf",
    resumeHint: "PDF, DOC oder DOCX, bis 10 MB.",
    privacy:
      "Ich willige in die Verarbeitung meiner personenbezogenen Daten für dieses Auswahlverfahren ein, einschließlich der Speicherung des Lebenslaufs für die von Varejo Investidor festgelegte Frist. Ich kann Auskunft, Berichtigung oder Löschung verlangen.",
    submit: "Bewerbung senden",
    success: "Wir haben Ihre Bewerbung erhalten.",
    talentConsent: "Ich willige in die Speicherung meines Profils im Talentpool ein. Diese Einwilligung ist von einer Bewerbung getrennt.",
    talentSubmit: "Talentpool beitreten",
  },
  errors: {
    required: "Füllen Sie die Pflichtfelder aus.",
    email: "Geben Sie eine gültige E-Mail an.",
    file: "Senden Sie einen Lebenslauf als PDF, DOC oder DOCX.",
    size: "Die Datei ist größer als 10 MB.",
    rate: "Zu viele Versuche. Warten Sie eine Minute.",
    duplicate: "Sie haben sich bereits auf diese Stelle beworben.",
    closed: "Diese Stelle nimmt keine Bewerbungen an.",
    generic: "Die Bewerbung konnte nicht gespeichert werden.",
    privacy: "Akzeptieren Sie den Datenschutzhinweis.",
    talentConsent: "Bestätigen Sie die Talentpool-Einwilligung.",
  },
  mode: { onsite: "Vor Ort", hybrid: "Hybrid", remote: "Remote", remote_international: "International remote" },
});

const it = overlay({
  footer: "Lavora con noi",
  eyebrow: "Carriere",
  heroTitle: "Costruisci con noi il futuro dei mercati globali.",
  heroText:
    "Stiamo costruendo un ecosistema finanziario globale che unisce conoscenza, tecnologia, mercati e persone. Trova opportunità per crescere con noi, ovunque tu sia.",
  explore: "Esplora le opportunità",
  cultureTitle: "La nostra cultura",
  antTitle: "Formica | Disciplina ed esecuzione",
  antText: "Diamo valore a chi comprende costanza, responsabilità e costruzione quotidiana.",
  wolfTitle: "Lupo | Strategia e intelligenza",
  wolfText: "Cerchiamo professionisti capaci di leggere gli scenari, risolvere problemi e trasformare la conoscenza in risultati.",
  harpyTitle: "Arpia | Visione globale",
  harpyText: "Costruiamo nel lungo periodo, collegando mercati, culture, tecnologie e opportunità internazionali.",
  jobsTitle: "Opportunità aperte",
  emptyTitle: "Non ci sono posizioni aperte in questo momento.",
  emptyText: "Il team pubblica i ruoli man mano che la struttura cresce. Lascia il tuo profilo nel bacino di talenti.",
  talentTitle: "La tua prossima opportunità potrebbe essere in costruzione.",
  talentText: "Entra nel nostro bacino globale di talenti.",
  apply: "Candidati",
  cardCta: "Vedi opportunità",
  copyLink: "Copia link",
  copied: "Link copiato",
  originalLanguage: "Mostrato nella lingua originale",
  form: {
    ...en.form,
    name: "Nome completo",
    phone: "Telefono con prefisso internazionale",
    country: "Paese di residenza",
    city: "Città",
    resume: "Curriculum",
    resumeHint: "PDF, DOC o DOCX, fino a 10 MB.",
    privacy:
      "Autorizzo il trattamento dei miei dati personali per questa selezione, incluso il curriculum per il periodo di conservazione definito da Varejo Investidor. Posso chiedere accesso, correzione o cancellazione.",
    submit: "Invia candidatura",
    success: "Abbiamo ricevuto la tua candidatura.",
    talentConsent: "Autorizzo la conservazione del mio profilo nel bacino talenti. Questo consenso è separato da una candidatura.",
    talentSubmit: "Entra nel bacino talenti",
  },
  errors: {
    required: "Compila i campi obbligatori.",
    email: "Inserisci un'e-mail valida.",
    file: "Invia un curriculum PDF, DOC o DOCX.",
    size: "Il file supera 10 MB.",
    rate: "Troppi tentativi. Attendi un minuto.",
    duplicate: "Ti sei già candidato a questo ruolo.",
    closed: "Questo ruolo non accetta candidature.",
    generic: "Non è stato possibile salvare la candidatura.",
    privacy: "Accetta l'informativa privacy.",
    talentConsent: "Conferma il consenso del bacino talenti.",
  },
  mode: { onsite: "In sede", hybrid: "Ibrido", remote: "Remoto", remote_international: "Remoto internazionale" },
});

const ar = overlay({
  footer: "اعمل معنا",
  eyebrow: "الوظائف",
  heroTitle: "ابنِ معنا مستقبل الأسواق العالمية.",
  heroText: "نبني منظومة مالية عالمية تربط المعرفة والتقنية والأسواق والناس. ابحث عن فرصة للنمو معنا أينما كنت.",
  explore: "استكشاف الفرص",
  cultureTitle: "ثقافتنا",
  antTitle: "النملة | الانضباط والتنفيذ",
  antText: "نقدّر من يفهم أهمية الاستمرار والمسؤولية والبناء اليومي.",
  wolfTitle: "الذئب | الاستراتيجية والذكاء",
  wolfText: "نبحث عن محترفين يقرأون المشهد ويحلون المشكلات ويحوّلون المعرفة إلى نتائج.",
  harpyTitle: "الهاربي | الرؤية العالمية",
  harpyText: "نبني للمدى الطويل ونصل الأسواق والثقافات والتقنيات والفرص الدولية.",
  jobsTitle: "الفرص المتاحة",
  emptyTitle: "لا توجد فرص مفتوحة حاليًا.",
  emptyText: "ينشر الفريق الوظائف مع نمو الهيكل. اترك ملفك في بنك المواهب.",
  talentTitle: "فرصتك القادمة قد تكون قيد البناء الآن.",
  talentText: "انضم إلى بنك المواهب العالمي ليتعرّف الفريق على ملفك.",
  apply: "تقديم",
  cardCta: "عرض الفرصة",
  copyLink: "نسخ الرابط",
  copied: "تم نسخ الرابط",
  originalLanguage: "معروض باللغة الأصلية",
  form: {
    ...en.form,
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "الهاتف مع رمز الدولة",
    country: "بلد الإقامة",
    city: "المدينة",
    resume: "السيرة الذاتية",
    resumeHint: "PDF أو DOC أو DOCX حتى 10 ميغابايت.",
    privacy: "أوافق على معالجة بياناتي الشخصية لهذا التوظيف، بما في ذلك حفظ السيرة للمدة التي يحددها فاريجو إنفستيدور. يمكنني طلب الوصول أو التصحيح أو الحذف.",
    submit: "إرسال الطلب",
    success: "استلمنا طلبك.",
    talentConsent: "أوافق على حفظ ملفي في بنك المواهب. هذه الموافقة مستقلة عن أي طلب وظيفة.",
    talentSubmit: "الانضمام إلى بنك المواهب",
  },
  errors: {
    required: "أكمل الحقول الإلزامية.",
    email: "أدخل بريدًا صالحًا.",
    file: "أرسل سيرة بصيغة PDF أو DOC أو DOCX.",
    size: "الملف أكبر من 10 ميغابايت.",
    rate: "محاولات كثيرة. انتظر دقيقة.",
    duplicate: "لقد تقدمت لهذه الوظيفة من قبل.",
    closed: "هذه الوظيفة لا تستقبل طلبات.",
    generic: "تعذر حفظ الطلب.",
    privacy: "اقبل إشعار الخصوصية.",
    talentConsent: "أكد موافقة بنك المواهب.",
  },
  mode: { onsite: "حضوري", hybrid: "هجين", remote: "عن بُعد", remote_international: "عن بُعد دولي" },
});

const fa = overlay({
  footer: "همکاری با ما",
  eyebrow: "فرصت‌های شغلی",
  heroTitle: "آینده بازارهای جهانی را با ما بسازید.",
  heroText: "در حال ساخت یک زیست‌بوم مالی جهانی هستیم که دانش، فناوری، بازارها و انسان‌ها را به هم وصل می‌کند.",
  explore: "مشاهده فرصت‌ها",
  cultureTitle: "فرهنگ ما",
  antTitle: "مورچه | نظم و اجرا",
  antText: "برای استمرار، مسئولیت و ساختن روزانه ارزش قائلیم.",
  wolfTitle: "گرگ | راهبرد و هوش",
  wolfText: "حرفه‌ای‌هایی می‌خواهیم که صحنه را بخوانند، مسئله حل کنند و دانش را به نتیجه تبدیل کنند.",
  harpyTitle: "هارپی | نگاه جهانی",
  harpyText: "برای بلندمدت می‌سازیم و بازارها، فرهنگ‌ها، فناوری‌ها و فرصت‌های بین‌المللی را به هم وصل می‌کنیم.",
  jobsTitle: "فرصت‌های باز",
  emptyTitle: "در حال حاضر موقعیت بازی وجود ندارد.",
  emptyText: "تیم با رشد ساختار موقعیت‌ها را منتشر می‌کند. نمایه خود را در بانک استعداد بگذارید.",
  talentTitle: "فرصت بعدی شما ممکن است همین حالا در حال ساخته شدن باشد.",
  talentText: "به بانک جهانی استعداد بپیوندید.",
  apply: "درخواست",
  cardCta: "مشاهده فرصت",
  copyLink: "کپی پیوند",
  copied: "پیوند کپی شد",
  originalLanguage: "به زبان اصلی نمایش داده می‌شود",
  form: {
    ...en.form,
    name: "نام کامل",
    phone: "تلفن با کد کشور",
    country: "کشور محل سکونت",
    city: "شهر",
    resume: "رزومه",
    resumeHint: "PDF، DOC یا DOCX تا ۱۰ مگابایت.",
    privacy: "با پردازش داده‌های شخصی‌ام برای این استخدام، از جمله نگهداری رزومه در مدت تعیین‌شده، موافقم. می‌توانم دسترسی، اصلاح یا حذف را درخواست کنم.",
    submit: "ارسال درخواست",
    success: "درخواست شما دریافت شد.",
    talentConsent: "با نگهداری نمایه‌ام در بانک استعداد موافقم. این رضایت جدا از درخواست شغل است.",
    talentSubmit: "پیوستن به بانک استعداد",
  },
  errors: {
    required: "فیلدهای الزامی را کامل کنید.",
    email: "ایمیل معتبر وارد کنید.",
    file: "رزومه PDF، DOC یا DOCX بفرستید.",
    size: "حجم فایل بیش از ۱۰ مگابایت است.",
    rate: "تلاش زیاد. یک دقیقه صبر کنید.",
    duplicate: "قبلاً برای این موقعیت درخواست داده‌اید.",
    closed: "این موقعیت درخواست نمی‌پذیرد.",
    generic: "ذخیره درخواست ممکن نشد.",
    privacy: "اطلاعیه حریم خصوصی را بپذیرید.",
    talentConsent: "رضایت بانک استعداد را تأیید کنید.",
  },
  mode: { onsite: "حضوری", hybrid: "ترکیبی", remote: "دورکاری", remote_international: "دورکاری بین‌المللی" },
});

const hi = overlay({
  footer: "हमारे साथ काम करें",
  eyebrow: "करियर",
  heroTitle: "हमारे साथ वैश्विक बाज़ारों का भविष्य बनाएँ।",
  heroText: "हम ज्ञान, तकनीक, बाज़ार और लोगों को जोड़ने वाला वैश्विक वित्तीय इकोसिस्टम बना रहे हैं। आप जहाँ भी हों, हमारे साथ बढ़ने का अवसर खोजें।",
  explore: "अवसर देखें",
  cultureTitle: "हमारी संस्कृति",
  antTitle: "चींटी | अनुशासन और निष्पादन",
  antText: "हम उन लोगों को महत्व देते हैं जो निरंतरता, ज़िम्मेदारी और रोज़ की रचना समझते हैं।",
  wolfTitle: "भेड़िया | रणनीति और बुद्धि",
  wolfText: "हम ऐसे पेशेवर चाहते हैं जो परिदृश्य पढ़ें, समस्याएँ सुलझाएँ और ज्ञान को परिणाम में बदलें।",
  harpyTitle: "हार्पी | वैश्विक दृष्टि",
  harpyText: "हम दीर्घकाल के लिए बनाते हैं और बाज़ारों, संस्कृतियों, तकनीकों और अंतरराष्ट्रीय अवसरों को जोड़ते हैं।",
  jobsTitle: "खुले अवसर",
  emptyTitle: "इस समय कोई खुली भूमिका नहीं है।",
  emptyText: "टीम संरचना बढ़ने के साथ भूमिकाएँ प्रकाशित करती है। अपनी प्रोफ़ाइल टैलेंट पूल में छोड़ें।",
  talentTitle: "आपका अगला अवसर अभी बन रहा हो सकता है।",
  talentText: "हमारे वैश्विक टैलेंट पूल का हिस्सा बनें।",
  apply: "आवेदन करें",
  cardCta: "अवसर देखें",
  copyLink: "लिंक कॉपी करें",
  copied: "लिंक कॉपी हो गया",
  originalLanguage: "मूल भाषा में दिखाया गया",
  form: {
    ...en.form,
    name: "पूरा नाम",
    phone: "देश कोड के साथ फ़ोन",
    country: "निवास का देश",
    city: "शहर",
    resume: "रिज़्यूमे",
    resumeHint: "PDF, DOC या DOCX, अधिकतम 10 MB।",
    privacy: "मैं इस चयन प्रक्रिया के लिए अपने व्यक्तिगत डेटा के उपयोग की सहमति देता हूँ, जिसमें निर्धारित अवधि तक रिज़्यूमे रखना शामिल है। मैं पहुँच, सुधार या हटाने का अनुरोध कर सकता हूँ।",
    submit: "आवेदन भेजें",
    success: "हमें आपका आवेदन मिल गया।",
    talentConsent: "मैं भविष्य के अवसरों के लिए टैलेंट पूल में प्रोफ़ाइल रखने की सहमति देता हूँ। यह सहमति नौकरी आवेदन से अलग है।",
    talentSubmit: "टैलेंट पूल में जुड़ें",
  },
  errors: {
    required: "आवश्यक फ़ील्ड भरें।",
    email: "मान्य ईमेल लिखें।",
    file: "PDF, DOC या DOCX रिज़्यूमे भेजें।",
    size: "फ़ाइल 10 MB से बड़ी है।",
    rate: "बहुत अधिक प्रयास। एक मिनट रुकें।",
    duplicate: "आप इस भूमिका के लिए पहले आवेदन कर चुके हैं।",
    closed: "यह भूमिका आवेदन नहीं ले रही।",
    generic: "आवेदन सहेजा नहीं जा सका।",
    privacy: "गोपनीयता सूचना स्वीकार करें।",
    talentConsent: "टैलेंट पूल की सहमति की पुष्टि करें।",
  },
  mode: { onsite: "कार्यालय", hybrid: "हाइब्रिड", remote: "रिमोट", remote_international: "अंतरराष्ट्रीय रिमोट" },
});

const maps: Record<SupportedLocale, CareersCopy> = withEstablishedLocaleCopy({
  pt,
  en,
  es,
  fr,
  it,
  de,
  ar,
  fa,
  hi,
  ur: overlay({
    footer: "ہمارے ساتھ کام کریں",
    heroTitle: "ہمارے ساتھ عالمی منڈیوں کا مستقبل بنائیں۔",
    heroText: "ہم علم، ٹیکنالوجی، منڈیوں اور لوگوں کو جوڑنے والا عالمی مالیاتی نظام بنا رہے ہیں۔",
    explore: "مواقع دیکھیں",
    cultureTitle: "ہماری ثقافت",
    jobsTitle: "دستیاب مواقع",
    emptyTitle: "اس وقت کوئی کھلی آسامی نہیں۔",
    talentTitle: "آپ کا اگلا موقع ابھی بن رہا ہو سکتا ہے۔",
    apply: "درخواست دیں",
    cardCta: "موقع دیکھیں",
    originalLanguage: "اصل زبان میں دکھایا گیا",
  }),
  bn: overlay({
    footer: "আমাদের সাথে কাজ করুন",
    heroTitle: "আমাদের সাথে বৈশ্বিক বাজারের ভবিষ্যৎ গড়ুন।",
    heroText: "আমরা জ্ঞান, প্রযুক্তি, বাজার ও মানুষকে যুক্ত করে একটি বৈশ্বিক আর্থিক ইকোসিস্টেম তৈরি করছি।",
    explore: "সুযোগ দেখুন",
    cultureTitle: "আমাদের সংস্কৃতি",
    jobsTitle: "খোলা সুযোগ",
    emptyTitle: "এখন কোনো খোলা পদ নেই।",
    talentTitle: "আপনার পরের সুযোগ হয়তো এখনই তৈরি হচ্ছে।",
    apply: "আবেদন করুন",
    cardCta: "সুযোগ দেখুন",
    originalLanguage: "মূল ভাষায় দেখানো হয়েছে",
  }),
  tr: overlay({
    footer: "Bizimle çalışın",
    heroTitle: "Küresel piyasaların geleceğini bizimle kurun.",
    heroText: "Bilgiyi, teknolojiyi, piyasaları ve insanları birleştiren küresel bir finansal ekosistem kuruyoruz.",
    explore: "Fırsatları incele",
    cultureTitle: "Kültürümüz",
    jobsTitle: "Açık fırsatlar",
    emptyTitle: "Şu anda açık rol yok.",
    talentTitle: "Bir sonraki fırsatınız şu anda kuruluyor olabilir.",
    apply: "Başvur",
    cardCta: "Fırsatı gör",
    originalLanguage: "Özgün dilde gösteriliyor",
    mode: { onsite: "Ofiste", hybrid: "Hibrit", remote: "Uzaktan", remote_international: "Uluslararası uzaktan" },
  }),
  ru: overlay({
    footer: "Работа у нас",
    heroTitle: "Стройте с нами будущее глобальных рынков.",
    heroText: "Мы создаём глобальную финансовую экосистему, которая соединяет знания, технологии, рынки и людей.",
    explore: "Смотреть возможности",
    cultureTitle: "Наша культура",
    jobsTitle: "Открытые возможности",
    emptyTitle: "Сейчас нет открытых ролей.",
    talentTitle: "Ваша следующая возможность может создаваться прямо сейчас.",
    apply: "Откликнуться",
    cardCta: "Смотреть роль",
    originalLanguage: "Показано на исходном языке",
    mode: { onsite: "В офисе", hybrid: "Гибрид", remote: "Удалённо", remote_international: "Международная удалёнка" },
  }),
  id: overlay({
    footer: "Bergabung dengan kami",
    heroTitle: "Bangun masa depan pasar global bersama kami.",
    heroText: "Kami membangun ekosistem keuangan global yang menghubungkan pengetahuan, teknologi, pasar, dan manusia.",
    explore: "Jelajahi peluang",
    cultureTitle: "Budaya kami",
    jobsTitle: "Peluang terbuka",
    emptyTitle: "Belum ada lowongan terbuka.",
    talentTitle: "Peluang berikutnya mungkin sedang dibangun sekarang.",
    apply: "Lamar",
    cardCta: "Lihat peluang",
    originalLanguage: "Ditampilkan dalam bahasa asli",
    mode: { onsite: "Di kantor", hybrid: "Hibrida", remote: "Jarak jauh", remote_international: "Jarak jauh internasional" },
  }),
  vi: overlay({
    footer: "Làm việc cùng chúng tôi",
    heroTitle: "Cùng chúng tôi xây tương lai của các thị trường toàn cầu.",
    heroText: "Chúng tôi đang xây một hệ sinh thái tài chính toàn cầu kết nối tri thức, công nghệ, thị trường và con người.",
    explore: "Xem cơ hội",
    cultureTitle: "Văn hóa của chúng tôi",
    jobsTitle: "Cơ hội đang mở",
    emptyTitle: "Hiện chưa có vị trí mở.",
    talentTitle: "Cơ hội tiếp theo của bạn có thể đang được xây dựng.",
    apply: "Ứng tuyển",
    cardCta: "Xem cơ hội",
    originalLanguage: "Hiển thị bằng ngôn ngữ gốc",
  }),
  th: overlay({
    footer: "ร่วมงานกับเรา",
    heroTitle: "สร้างอนาคตของตลาดโลกไปกับเรา",
    heroText: "เรากำลังสร้างระบบนิเวศทางการเงินระดับโลกที่เชื่อมความรู้ เทคโนโลยี ตลาด และผู้คน",
    explore: "ดูโอกาส",
    cultureTitle: "วัฒนธรรมของเรา",
    jobsTitle: "โอกาสที่เปิดรับ",
    emptyTitle: "ขณะนี้ยังไม่มีตำแหน่งเปิด",
    talentTitle: "โอกาสถัดไปของคุณอาจกำลังถูกสร้างอยู่",
    apply: "สมัคร",
    cardCta: "ดูโอกาส",
    originalLanguage: "แสดงในภาษาต้นฉบับ",
  }),
  tl: overlay({
    footer: "Sumali sa amin",
    heroTitle: "Buuin namin ang hinaharap ng pandaigdigang merkado.",
    heroText: "Nagtatayo kami ng pandaigdigang ekosistemang pinansyal na nagdurugtong ng kaalaman, teknolohiya, merkado, at tao.",
    explore: "Tingnan ang mga oportunidad",
    cultureTitle: "Ang aming kultura",
    jobsTitle: "Bukas na oportunidad",
    emptyTitle: "Walang bukas na tungkulin sa ngayon.",
    talentTitle: "Maaaring itinatayo na ang susunod mong oportunidad.",
    apply: "Mag-apply",
    cardCta: "Tingnan ang oportunidad",
    originalLanguage: "Ipinapakita sa orihinal na wika",
  }),
  zh: overlay({
    footer: "加入我们",
    heroTitle: "与我们一起建设全球市场的未来。",
    heroText: "我们正在建设一个连接知识、技术、市场与人的全球金融生态。无论你在哪里，都可以找到与我们共同成长的机会。",
    explore: "探索机会",
    cultureTitle: "我们的文化",
    antTitle: "蚂蚁 | 纪律与执行",
    antText: "我们重视理解坚持、责任和每日建设的人。",
    wolfTitle: "狼 | 战略与智慧",
    wolfText: "我们寻找能解读局势、解决问题并把知识变成结果的专业人士。",
    harpyTitle: "鹰 | 全球视野",
    harpyText: "我们着眼长期，连接市场、文化、技术与国际机会。",
    jobsTitle: "在招机会",
    emptyTitle: "目前没有公开职位。",
    emptyText: "团队会随着结构成长发布职位。把你的资料放进人才库。",
    talentTitle: "你的下一个机会也许正在被建立。",
    talentText: "加入我们的全球人才库，让团队认识你的背景。",
    apply: "申请",
    cardCta: "查看机会",
    copyLink: "复制链接",
    copied: "链接已复制",
    originalLanguage: "以原始语言显示",
    mode: { onsite: "现场", hybrid: "混合", remote: "远程", remote_international: "国际远程" },
  }),
  ja: overlay({
    footer: "採用情報",
    heroTitle: "私たちと世界市場の未来をつくる。",
    heroText: "知識、技術、市場、人をつなぐグローバルな金融エコシステムを築いています。どこにいても、共に成長する機会を見つけてください。",
    explore: "機会を見る",
    cultureTitle: "私たちの文化",
    antTitle: "アリ | 規律と実行",
    antText: "継続、責任、日々の構築を理解する人を大切にします。",
    wolfTitle: "オオカミ | 戦略と知性",
    wolfText: "状況を読み、課題を解き、知識を成果に変える専門家を求めています。",
    harpyTitle: "ハーピー | グローバルな視点",
    harpyText: "長期で築き、市場、文化、技術、国際的な機会をつなぎます。",
    jobsTitle: "募集中の機会",
    emptyTitle: "現在、公開中の募集はありません。",
    emptyText: "体制の成長に合わせて募集します。タレントプールにプロフィールを残してください。",
    talentTitle: "次の機会は、今つくられているかもしれません。",
    apply: "応募する",
    cardCta: "機会を見る",
    copyLink: "リンクをコピー",
    copied: "コピーしました",
    originalLanguage: "原文の言語で表示しています",
    mode: { onsite: "出社", hybrid: "ハイブリッド", remote: "リモート", remote_international: "国際リモート" },
  }),
  ko: overlay({
    footer: "채용",
    heroTitle: "우리와 함께 글로벌 시장의 미래를 만드세요.",
    heroText: "지식, 기술, 시장, 사람을 잇는 글로벌 금융 생태계를 만들고 있습니다. 어디에 있든 함께 성장할 기회를 찾으세요.",
    explore: "기회 살펴보기",
    cultureTitle: "우리의 문화",
    antTitle: "개미 | 규율과 실행",
    antText: "꾸준함, 책임, 매일의 구축을 이해하는 사람을 소중히 합니다.",
    wolfTitle: "늑대 | 전략과 지능",
    wolfText: "상황을 읽고 문제를 풀며 지식을 결과로 바꾸는 전문가를 찾습니다.",
    harpyTitle: "하피 | 글로벌 시야",
    harpyText: "장기적으로 짓고, 시장과 문화, 기술, 국제 기회를 연결합니다.",
    jobsTitle: "열린 기회",
    emptyTitle: "지금 열린 공고가 없습니다.",
    emptyText: "구조가 커질 때 공고를 올립니다. 인재 풀에 프로필을 남겨 주세요.",
    talentTitle: "다음 기회는 지금 만들어지고 있을 수 있습니다.",
    apply: "지원하기",
    cardCta: "기회 보기",
    copyLink: "링크 복사",
    copied: "링크를 복사했습니다",
    originalLanguage: "원문으로 표시됩니다",
    mode: { onsite: "사무실", hybrid: "하이브리드", remote: "원격", remote_international: "국제 원격" },
  }),
  pl: overlay({
    footer: "Kariera",
    heroTitle: "Buduj z nami przyszłość rynków globalnych.",
    heroText: "Tworzymy globalny ekosystem finansowy, który łączy wiedzę, technologię, rynki i ludzi.",
    explore: "Zobacz możliwości",
    cultureTitle: "Nasza kultura",
    jobsTitle: "Otwarte możliwości",
    emptyTitle: "Nie ma teraz otwartych ról.",
    talentTitle: "Twoja kolejna szansa może właśnie powstawać.",
    apply: "Aplikuj",
    cardCta: "Zobacz rolę",
    originalLanguage: "Wyświetlane w języku oryginału",
    mode: { onsite: "W biurze", hybrid: "Hybryda", remote: "Zdalnie", remote_international: "Zdalnie międzynarodowo" },
  }),
  he: overlay({
    footer: "קריירה",
    heroTitle: "בנו איתנו את עתיד השווקים הגלובליים.",
    heroText: "אנחנו בונים מערכת פיננסית גלובלית שמחברת ידע, טכנולוגיה, שווקים ואנשים.",
    explore: "לגלות הזדמנויות",
    cultureTitle: "התרבות שלנו",
    jobsTitle: "הזדמנויות פתוחות",
    emptyTitle: "אין כרגע משרות פתוחות.",
    talentTitle: "ההזדמנות הבאה שלך אולי נבנית עכשיו.",
    apply: "הגשת מועמדות",
    cardCta: "לצפייה בהזדמנות",
    originalLanguage: "מוצג בשפת המקור",
    mode: { onsite: "במשרד", hybrid: "היברידי", remote: "מרחוק", remote_international: "מרחוק בינלאומי" },
  }),
} satisfies Record<EstablishedLocale, CareersCopy>);

export function careersCopy(locale: string): CareersCopy {
  if (locale === "uk" || locale === "ms") return rolloutCareersCopy[locale];
  if (locale in maps) return maps[locale as SupportedLocale];
  return en;
}

export function assertCareersLocales() {
  for (const locale of SUPPORTED_LOCALES) {
    if (!careersCopy(locale).footer || !careersCopy(locale).heroTitle) {
      throw new Error(`Missing careers copy for ${locale}`);
    }
  }
  for (const slug of DEPARTMENT_SLUGS) {
    if (!pt.dept[slug] || !en.dept[slug]) throw new Error(`Missing department label ${slug}`);
  }
  for (const mode of WORK_MODES) {
    if (!pt.mode[mode]) throw new Error(mode);
  }
  for (const stage of APPLICATION_STAGES) {
    if (!pt.stage[stage]) throw new Error(stage);
  }
  for (const level of SENIORITY_LEVELS) {
    if (!pt.seniority[level]) throw new Error(level);
  }
}
