import assert from "node:assert/strict";
import { assertCareersLocales, careersCopy } from "../src/careers/copy";
import { ISO_COUNTRIES } from "../src/careers/iso3166";
import { SUPPORTED_LOCALES } from "../src/i18n/locales";
import {
  acceptsApplications,
  canManageCareers,
  filterJobs,
  isEmail,
  jobPostingEligible,
  makeProtocol,
  pageWindow,
  resumeKind,
  validateResume,
  type PublicJob,
} from "../src/careers/logic";

assertCareersLocales();
for (const locale of SUPPORTED_LOCALES) {
  const copy = careersCopy(locale);
  assert.ok(copy.footer.length > 1, locale);
  assert.ok(copy.heroTitle.length > 8, locale);
  assert.equal(copy.dept["technology"].length > 0, true);
}

assert.ok(ISO_COUNTRIES.length >= 240);
assert.equal(new Set(ISO_COUNTRIES.map((item) => item.code)).size, ISO_COUNTRIES.length);

assert.equal(isEmail("ana@varejo.com"), true);
assert.equal(isEmail("ana"), false);

const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
assert.equal(resumeKind(pdf, "cv.pdf"), "pdf");
assert.equal(resumeKind(pdf, "cv.docx"), null);
assert.equal(validateResume(pdf, "cv.exe"), "file");
assert.equal(validateResume(new Uint8Array(10 * 1024 * 1024 + 1), "cv.pdf"), "size");

const jobs: PublicJob[] = [
  {
    id: "1",
    slug: "a",
    code: "VI-1",
    title: "Analista Brasil",
    summary: "mercado",
    city: "São Paulo",
    departmentSlug: "market-analysis",
    departmentLabel: "Análise",
    mode: "hybrid",
    employmentType: "full_time",
    seniority: "mid",
    publishedAt: "2026-12-01",
    countryCodes: ["BR"],
    scope: "restricted",
    languages: ["pt"],
    featured: false,
    status: "published",
  },
  {
    id: "2",
    slug: "b",
    code: "VI-2",
    title: "Global desk",
    summary: "ouro",
    city: "",
    departmentSlug: "technology",
    departmentLabel: "Tech",
    mode: "remote_international",
    employmentType: "contractor",
    seniority: "senior",
    publishedAt: "2026-12-01",
    countryCodes: ["GLOBAL"],
    scope: "global",
    languages: ["en"],
    featured: true,
    status: "published",
  },
];

const br = filterJobs(jobs, { country: "BR", city: "", department: "", mode: "", type: "", seniority: "", language: "", q: "" });
assert.deepEqual(br.map((job) => job.id).sort(), ["1", "2"]);
const city = filterJobs(jobs, { country: "ALL", city: "paulo", department: "market-analysis", mode: "hybrid", type: "full_time", seniority: "mid", language: "pt", q: "analista" });
assert.equal(city.length, 1);
assert.equal(filterJobs(jobs, { country: "REMOTE", city: "", department: "", mode: "", type: "", seniority: "", language: "", q: "" }).length, 1);

assert.equal(isPublicJobSafe("published", null), true);
assert.equal(acceptsApplications("paused", null, null), false);
assert.equal(acceptsApplications("published", "2020-01-01", null, Date.parse("2026-01-01")), false);
assert.equal(jobPostingEligible({ status: "draft", publishAt: null, closeAt: null }), false);
assert.equal(jobPostingEligible({ status: "published", publishAt: null, closeAt: null }), true);

const windowed = pageWindow([1, 2, 3], 2, 2);
assert.equal(windowed.page, 2);
assert.deepEqual(windowed.items, [3]);

assert.match(makeProtocol(new Date("2026-12-01T00:00:00Z")), /^VI-20261201-[A-Z2-9]{6}$/);
assert.equal(canManageCareers("admin", "u", []), true);
assert.equal(canManageCareers("editor", "u", []), true);
assert.equal(canManageCareers("editor", "u", ["other"]), false);
assert.equal(canManageCareers("editor", "u", ["u"]), true);
assert.equal(canManageCareers("author", "u", []), false);
assert.equal(canManageCareers("editor", "u", null), false);
assert.equal(canManageCareers("author", "u", null), false);
assert.equal(canManageCareers("admin", "u", null), true);

function isPublicJobSafe(status: "published", publishAt: null) {
  return acceptsApplications(status, null, publishAt);
}

console.log("careers tests ok", ISO_COUNTRIES.length, "countries", SUPPORTED_LOCALES.length, "locales");
