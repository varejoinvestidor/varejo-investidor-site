import type { ApplicationStage, EmploymentType, JobStatus, SeniorityLevel, WorkMode } from "./catalog";

export type CareerDepartment = {
  id: string;
  slug: string;
  name: string;
  labels: Record<string, string>;
  active: boolean;
  sort_order: number;
};

export type CareerCountry = {
  iso_code: string;
  name: string;
  flag: string;
  primary_language: string | null;
  currency: string | null;
  recruitment_enabled: boolean;
  regional_owner_id: string | null;
  is_special: boolean;
};

export type CareerJob = {
  id: string;
  code: string;
  slug: string;
  department_id: string | null;
  status: JobStatus;
  work_mode: WorkMode;
  employment_type: EmploymentType;
  seniority: SeniorityLevel;
  city: string | null;
  publish_at: string | null;
  close_at: string | null;
  featured: boolean;
  salary_visible: boolean;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string | null;
  original_locale: string;
  scope: "global" | "restricted";
  required_fields: string[];
  custom_questions: CustomQuestion[];
  process_steps: string[];
  languages: string[];
  owner_id: string | null;
  created_at: string;
  updated_at: string;
};

export type CustomQuestion = {
  id: string;
  required: boolean;
  labels: Record<string, string>;
};

export type CareerTranslation = {
  job_id: string;
  locale: string;
  title: string;
  summary: string;
  about: string;
  responsibilities: string;
  requirements: string;
  nice_to_have: string;
  benefits: string;
};

export type CareerSettings = {
  id: number;
  retention_days: number;
  notify_email: string | null;
  required_fields: string[];
};
