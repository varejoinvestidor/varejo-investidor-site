import { NextResponse } from "next/server";
import { rateLimit, submitApplication } from "../../../../src/careers/applyService";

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
  const result = await submitApplication({
    jobSlug: String(body.jobSlug ?? "").slice(0, 200),
    locale: String(body.locale ?? "pt").slice(0, 8),
    fullName: String(body.fullName ?? "").trim().slice(0, 180),
    email: String(body.email ?? "").trim().slice(0, 180),
    phone: String(body.phone ?? "").trim().slice(0, 40),
    residenceCountry: String(body.residenceCountry ?? "").trim().slice(0, 8),
    city: String(body.city ?? "").trim().slice(0, 120),
    linkedin: String(body.linkedin ?? "").trim().slice(0, 300),
    portfolio: String(body.portfolio ?? "").trim().slice(0, 300),
    languages: Array.isArray(body.languages) ? (body.languages as { language: string; level: string }[]).slice(0, 12) : [],
    experience: String(body.experience ?? "").slice(0, 6000),
    salary: String(body.salary ?? "").slice(0, 40),
    salaryCurrency: String(body.salaryCurrency ?? "").slice(0, 8),
    availability: String(body.availability ?? "").slice(0, 160),
    presentation: String(body.presentation ?? "").slice(0, 6000),
    privacy: body.privacy === true,
    resumePath: String(body.resumePath ?? "").slice(0, 96),
    resumeBinding: String(body.resumeBinding ?? "").slice(0, 96),
    answers: Array.isArray(body.answers) ? body.answers.slice(0, 30).flatMap((item) =>
      typeof item?.questionId === "string" && typeof item?.answer === "string"
        ? [{ questionId: item.questionId.slice(0, 120), answer: item.answer.slice(0, 4000) }]
        : [],
    ) : [],
    honeypot: String(body.company_website ?? ""),
  });
  if ("error" in result) {
    const status = result.error === "duplicate" ? 409 : result.error === "closed" ? 403 : 400;
    return NextResponse.json(result, { status });
  }
  return NextResponse.json(result);
}
