import { NextResponse } from "next/server";
import { rateLimit, submitTalent } from "../../../../src/careers/applyService";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(ip)) return NextResponse.json({ error: "rate" }, { status: 429 });
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "generic" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "generic" }, { status: 400 });
  const result = await submitTalent({
    honeypot: String(body.company_website ?? ""),
    fullName: String(body.fullName ?? "").trim().slice(0, 180),
    email: String(body.email ?? "").trim().slice(0, 180),
    phone: String(body.phone ?? "").trim().slice(0, 40),
    residenceCountry: String(body.residenceCountry ?? "").slice(0, 8),
    city: String(body.city ?? "").slice(0, 120),
    linkedin: String(body.linkedin ?? "").slice(0, 300),
    portfolio: String(body.portfolio ?? "").slice(0, 300),
    languages: Array.isArray(body.languages) ? (body.languages as { language: string; level: string }[]) : [],
    experience: String(body.experience ?? "").slice(0, 6000),
    bio: String(body.bio ?? "").slice(0, 6000),
    countries: Array.isArray(body.countries) ? body.countries.map(String).slice(0, 40) : [],
    departments: Array.isArray(body.departments) ? body.departments.map(String).slice(0, 20) : [],
    modes: Array.isArray(body.modes) ? body.modes.map(String).slice(0, 8) : [],
    talentConsent: body.talentConsent === true,
    privacy: body.privacy === true,
    locale: String(body.locale ?? "pt").slice(0, 8),
    resumePath: String(body.resumePath ?? "").slice(0, 96),
    resumeBinding: String(body.resumeBinding ?? "").slice(0, 96),
  });
  if ("error" in result) return NextResponse.json(result, { status: 400 });
  return NextResponse.json(result);
}
