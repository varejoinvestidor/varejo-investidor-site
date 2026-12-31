export type AuditRow = {
  id: string;
  translation_group_id: string | null;
  language: string;
  status: string;
  title: string;
  slug: string;
  published_at: string | null;
  updated_at: string;
};
const states = ["published", "draft", "review", "scheduled", "archived", "not-live", "other", "missing"] as const;
type State = typeof states[number];
const emptyCounts = () => Object.fromEntries(states.map((key) => [key, 0])) as Record<State,number>;
export const auditLanguage = (language: string) => language === "fil" ? "tl" : language;
const sameTitle = (title: string) => title.normalize("NFC").trim().replace(/\s+/gu," ").toLocaleLowerCase("pt-BR");
const knownStatuses = new Set(["draft","review","scheduled","archived"]);

export function auditState(row: AuditRow, at: number): Exclude<State,"missing"> {
  if (row.status === "published") {
    const publishedAt = row.published_at ? Date.parse(row.published_at) : NaN;
    return Number.isFinite(publishedAt) && publishedAt <= at ? "published" : "not-live";
  }
  return knownStatuses.has(row.status) ? row.status as "draft"|"review"|"scheduled"|"archived" : "other";
}
const priority: Record<State,number> = { published:0, draft:1, review:2, scheduled:3, "not-live":4, archived:5, other:6, missing:7 };

export function buildArticleLanguageAudit(rows: readonly AuditRow[], locales: readonly string[], at: number) {
  const byGroup = new Map<string,AuditRow[]>();
  for (const row of rows) if (row.translation_group_id) {
    const bucket = byGroup.get(row.translation_group_id) ?? [];
    bucket.push(row);
    byGroup.set(row.translation_group_id,bucket);
  }
  const rank = (a:AuditRow,b:AuditRow) => priority[auditState(a,at)] - priority[auditState(b,at)] ||
    b.updated_at.localeCompare(a.updated_at) || a.id.localeCompare(b.id);
  const canonical = new Map<string,AuditRow>();
  for (const [id,bucket] of byGroup) {
    const source = bucket.filter(row => row.language === "pt").sort(rank)[0];
    if (source) canonical.set(id,source);
  }
  const reportByLanguage = locales.map(language => ({
    language,
    sourceGroups:emptyCounts(),
    publishedPtSourceGroups:emptyCounts(),
    rows:emptyCounts(),
    titleMatchesPt:0,
    liveTitleMatchesPt:0,
    groupsWithMultipleVariants:0,
    unlinkedRows:0,
  }));
  const reportByCode = new Map(reportByLanguage.map(o => [o.language,o]));
  const rowTotals = emptyCounts();
  const publicRow = (row:AuditRow) => ({
    id:row.id,language:auditLanguage(row.language),slug:row.slug,title:row.title,status:row.status,
    state:auditState(row,at),publishedAt:row.published_at,
  });
  const unlinked: (ReturnType<typeof publicRow> & {group:string|null;reason:string})[] = [];
  const unsupported: (ReturnType<typeof publicRow> & {group:string|null})[] = [];
  for (const row of rows) {
    const stat = auditState(row,at);
    rowTotals[stat]++;
    const r = reportByCode.get(auditLanguage(row.language));
    if (r) r.rows[stat]++;
    else unsupported.push({ ...publicRow(row),group:row.translation_group_id });
    if (!row.translation_group_id || !canonical.has(row.translation_group_id)) {
      if (r) r.unlinkedRows++;
      unlinked.push({ ...publicRow(row),group:row.translation_group_id,reason:row.translation_group_id?"no-pt-source":"no-group-id" });
    }
  }
  const duplicateTitleWarnings: (ReturnType<typeof publicRow> & {group:string;sourceSlug:string})[] = [];
  const groups = Array.from(canonical.entries()).sort((a,b) => rank(a[1],b[1])).map(([group,source]) => {
    const list = byGroup.get(group)!;
    const sourceTitle = sameTitle(source.title);
    const variants = new Map<string,AuditRow[]>();
    for (const variant of list) {
      const code = auditLanguage(variant.language);
      const bucket = variants.get(code) ?? [];
      bucket.push(variant);
      variants.set(code,bucket);
    }
    const status = auditState(source,at);
    const languages = reportByLanguage.map(report => {
      const found = (variants.get(report.language) ?? []).sort(rank);
      const selected = found[0];
      const state = selected ? auditState(selected,at) : "missing";
      report.sourceGroups[state]++;
      if (status === "published") report.publishedPtSourceGroups[state]++;
      if (found.length > 1) report.groupsWithMultipleVariants++;
      const checks = found.map(row => {
        const titleMatchesPt = report.language !== "pt" && !!sourceTitle && sameTitle(row.title) === sourceTitle;
        if (titleMatchesPt) {
          report.titleMatchesPt++;
          if (auditState(row,at) === "published") report.liveTitleMatchesPt++;
          duplicateTitleWarnings.push({group,sourceSlug:source.slug,...publicRow(row)});
        }
        return { ...publicRow(row),titleMatchesPt };
      });
      return {language:report.language,state,variants:checks};
    });
    return {group,source:publicRow(source),languages};
  });
  return {
    rowCount:rows.length, rowTotals, sourceGroupCount:groups.length,
    publishedPtSourceGroupCount:groups.filter(g => g.source.state === "published").length,
    byLanguage:reportByLanguage,groups,duplicateTitleWarnings,unlinked,unsupported,
  };
}
