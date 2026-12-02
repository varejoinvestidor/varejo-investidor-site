export const DEPARTMENT_SLUGS = [
  "business-development",
  "sales",
  "marketing",
  "technology",
  "market-analysis",
  "financial-education",
  "customer-support",
  "operations",
  "finance",
  "people",
  "compliance",
  "partnerships",
  "international-expansion",
  "design-content",
] as const;

export type DepartmentSlug = (typeof DEPARTMENT_SLUGS)[number];

export const WORK_MODES = ["onsite", "hybrid", "remote", "remote_international"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const EMPLOYMENT_TYPES = ["full_time", "part_time", "contractor", "internship", "freelance", "temporary"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const SENIORITY_LEVELS = [
  "intern",
  "junior",
  "mid",
  "senior",
  "specialist",
  "coordinator",
  "manager",
  "director",
  "executive",
] as const;
export type SeniorityLevel = (typeof SENIORITY_LEVELS)[number];

export const JOB_STATUSES = ["draft", "scheduled", "published", "paused", "closed", "archived"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const APPLICATION_STAGES = [
  "received",
  "screening",
  "analysis",
  "shortlisted",
  "interview_initial",
  "interview_technical",
  "final_review",
  "offer",
  "hired",
  "rejected",
  "talent_pool",
] as const;
export type ApplicationStage = (typeof APPLICATION_STAGES)[number];

export const PROFICIENCY_LEVELS = ["basic", "intermediate", "advanced", "native"] as const;

export const DEFAULT_REQUIRED_FIELDS = [
  "full_name",
  "email",
  "phone",
  "residence_country",
  "city",
  "languages",
  "experience",
  "availability",
  "presentation",
  "resume",
  "privacy",
] as const;

export const OPTIONAL_FIELDS = ["linkedin", "portfolio", "salary"] as const;

export const DEPARTMENT_DEFAULTS: { slug: DepartmentSlug; name: string }[] = [
  { slug: "business-development", name: "Desenvolvimento de Negócios" },
  { slug: "sales", name: "Comercial e Vendas" },
  { slug: "marketing", name: "Marketing e Comunicação" },
  { slug: "technology", name: "Tecnologia e Desenvolvimento" },
  { slug: "market-analysis", name: "Análise de Mercados" },
  { slug: "financial-education", name: "Educação Financeira" },
  { slug: "customer-support", name: "Atendimento ao Cliente" },
  { slug: "operations", name: "Operações" },
  { slug: "finance", name: "Financeiro" },
  { slug: "people", name: "Recursos Humanos" },
  { slug: "compliance", name: "Compliance e Jurídico" },
  { slug: "partnerships", name: "Parcerias Estratégicas" },
  { slug: "international-expansion", name: "Expansão Internacional" },
  { slug: "design-content", name: "Design e Produção de Conteúdo" },
];

export const RESUME_BUCKET = "careers-resumes";
export const RESUME_MAX_BYTES = 10 * 1024 * 1024;
