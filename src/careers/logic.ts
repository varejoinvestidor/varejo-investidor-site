import { RESUME_MAX_BYTES, type JobStatus, type WorkMode } from "./catalog";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(value: string) {
  return EMAIL_RE.test(value);
}

export function slugify(value: string) {
  const base = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return base || "vaga";
}

export function makeProtocol(now = new Date()) {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let tail = "";
  for (let i = 0; i < 6; i++) tail += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `VI-${y}${m}${d}-${tail}`;
}

export function resumeKind(bytes: Uint8Array, filename: string): "pdf" | "doc" | "docx" | null {
  const name = filename.toLowerCase();
  if (bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && name.endsWith(".pdf")) {
    return "pdf";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0 &&
    name.endsWith(".doc")
  ) {
    return "doc";
  }
  if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04 && name.endsWith(".docx")) {
    return "docx";
  }
  return null;
}

export function validateResume(bytes: Uint8Array, filename: string) {
  if (bytes.byteLength > RESUME_MAX_BYTES) return "size" as const;
  if (!resumeKind(bytes, filename)) return "file" as const;
  return null;
}

export type PublicJob = {
  id: string;
  slug: string;
  code: string;
  title: string;
  summary: string;
  city: string;
  departmentSlug: string;
  departmentLabel: string;
  mode: WorkMode;
  employmentType: string;
  seniority: string;
  publishedAt: string | null;
  countryCodes: string[];
  scope: "global" | "restricted";
  languages: string[];
  featured: boolean;
  status: JobStatus;
};

export type JobFilters = {
  country: string;
  city: string;
  department: string;
  mode: string;
  type: string;
  seniority: string;
  language: string;
  q: string;
};

export function filterJobs(jobs: PublicJob[], filters: JobFilters) {
  const q = filters.q.trim().toLowerCase();
  return jobs.filter((job) => {
    if (filters.country && filters.country !== "ALL") {
      if (filters.country === "GLOBAL") {
        if (job.scope !== "global" && !job.countryCodes.includes("GLOBAL")) return false;
      } else if (filters.country === "REMOTE") {
        if (job.mode !== "remote_international" && !job.countryCodes.includes("REMOTE")) return false;
      } else if (job.scope !== "global" && !job.countryCodes.includes(filters.country)) {
        return false;
      }
    }
    if (filters.city && !job.city.toLowerCase().includes(filters.city.trim().toLowerCase())) return false;
    if (filters.department && job.departmentSlug !== filters.department) return false;
    if (filters.mode && job.mode !== filters.mode) return false;
    if (filters.type && job.employmentType !== filters.type) return false;
    if (filters.seniority && job.seniority !== filters.seniority) return false;
    if (filters.language && !job.languages.some((item) => item.toLowerCase() === filters.language.toLowerCase())) return false;
    if (q) {
      const hay = `${job.title} ${job.summary} ${job.city} ${job.code}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function isPublicJob(status: JobStatus, publishAt: string | null, now = Date.now()) {
  if (status === "published") return !publishAt || new Date(publishAt).getTime() <= now;
  if (status === "scheduled" && publishAt) return new Date(publishAt).getTime() <= now;
  return false;
}

export function acceptsApplications(status: JobStatus, closeAt: string | null, publishAt: string | null = null, now = Date.now()) {
  if (!isPublicJob(status, publishAt, now)) return false;
  if (status === "paused" || status === "closed" || status === "archived" || status === "draft") return false;
  if (closeAt && new Date(closeAt).getTime() < now) return false;
  return true;
}

export function jobPostingEligible(input: {
  status: JobStatus;
  publishAt: string | null;
  closeAt: string | null;
  now?: number;
}) {
  const now = input.now ?? Date.now();
  if (!isPublicJob(input.status, input.publishAt, now)) return false;
  if (input.closeAt && new Date(input.closeAt).getTime() < now) return false;
  return true;
}

const EMPLOYMENT_LD: Record<string, string> = {
  full_time: "FULL_TIME",
  part_time: "PART_TIME",
  contractor: "CONTRACTOR",
  internship: "INTERN",
  freelance: "CONTRACTOR",
  temporary: "TEMPORARY",
};

export function employmentTypeLd(type: string) {
  return EMPLOYMENT_LD[type] ?? "OTHER";
}

export function canManageCareers(role: string, userId: string, recruiterIds: string[] | null) {
  if (role === "admin") return true;
  if (recruiterIds === null) return false;
  if (recruiterIds.includes(userId)) return true;
  if (recruiterIds.length === 0 && role === "editor") return true;
  return false;
}

export function pageWindow<T>(items: T[], page: number, size: number) {
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * size;
  return { items: items.slice(start, start + size), page: current, pages, total };
}
