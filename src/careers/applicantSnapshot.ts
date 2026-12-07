type ApplicantView = {
  full_name: string;
  email: string;
  phone?: string | null;
  residence_country?: string | null;
  city?: string | null;
  linkedin?: string | null;
  experience?: string | null;
  anonymized_at?: string | null;
};

export function applicationApplicant(snapshot: unknown, profile: ApplicantView | null | undefined): ApplicantView | null {
  if (!profile) return null;
  if (profile?.anonymized_at) return { full_name: "Anonimizado", email: "" };
  if (snapshot && typeof snapshot === "object" && "full_name" in snapshot && "email" in snapshot
    && typeof snapshot.full_name === "string" && typeof snapshot.email === "string") {
    const row = snapshot as Record<string, unknown>;
    const text = (key: string) => typeof row[key] === "string" ? row[key] : null;
    return {
      full_name: snapshot.full_name, email: snapshot.email, phone: text("phone"),
      residence_country: text("residence_country"), city: text("city"), linkedin: text("linkedin"), experience: text("experience"),
    };
  }
  return profile ?? null;
}

export function recruiterExternalLink(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function recruiterCsvCell(value: unknown) {
  const text = String(value ?? "");
  // Spreadsheet applications can interpret leading formula markers despite CSV quoting.
  const literal = /^[\t\r\n]|^\s*[=+\-@＝＋－＠]/u.test(text) ? "'" + text : text;
  return `"${literal.replace(/"/g, '""')}"`;
}
