import { parseReportMonth } from "./reportMonth";
import { resolveOperationPips } from "./resolveOperationPips";
import type { EliteOperationRow } from "./types";

const periods = { semanal: 0, mensal: 1, trimestral: 3, semestral: 6, anual: 12 } as const;
const iso = (day: Date) => day.toISOString().slice(0, 10);
const datePt = (date: string) => date.split("-").reverse().join("/");
const integer = new Intl.NumberFormat("pt-BR");
const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 4 });
const signed = (value: number) => `${value > 0 ? "+" : ""}${decimal.format(value === 0 ? 0 : value)}`;
const rate = (wins: number, evaluated: number) => evaluated ? `${decimal.format(Math.round(wins * 1000 / evaluated) / 10)}%` : "—";

function validDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(parsed.getTime()) && iso(parsed) === date;
}

export function signalArticleBounds(period: string, date: string) {
  if (!validDate(date) || !Object.prototype.hasOwnProperty.call(periods, period)) return null;
  const months = periods[period as keyof typeof periods];
  const start = new Date(`${date}T00:00:00Z`);
  if (months) start.setUTCMonth(Math.floor(start.getUTCMonth() / months) * months, 1);
  else start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
  const end = new Date(start);
  if (months) end.setUTCMonth(end.getUTCMonth() + months);
  else end.setUTCDate(end.getUTCDate() + 7);
  const last = new Date(end);
  last.setUTCDate(last.getUTCDate() - 1);
  return { from: iso(start), until: iso(end), last: iso(last) };
}

type PublicArticleSignal = {
  number: number | null; asset: string; direction: "Compra" | "Venda"; date: string | null;
  month: string | null; status: "active" | "closed"; pips: number | null;
};

function publishedResult(row: EliteOperationRow): number | null {
  if (row.status !== "closed") return null;
  if (row.close_outcome === "manual" && Number.isFinite(row.result_pips)) return row.result_pips;
  const exitPrice = row.close_outcome === "stop" ? row.stop_price : row.take_price;
  if (row.close_outcome && Number.isFinite(row.entry_price) && Number.isFinite(exitPrice)) {
    const { pips } = resolveOperationPips(row);
    return Number.isFinite(pips) ? pips : null;
  }
  // Avoid counting a default zero with no outcome or equivalent evidence.
  if (Number.isFinite(row.result_pips) && (row.result_pips !== 0 || /^(?:[+-]?0(?:[.,]0+)?)\s*pips?$/i.test(row.result_label.trim())))
    return row.result_pips;
  return null;
}

function summarize(rows: PublicArticleSignal[]) {
  let wins = 0, losses = 0, even = 0, pips = 0, closed = 0;
  for (const row of rows) {
    if (row.status === "closed") closed++;
    if (row.pips === null) continue;
    pips += row.pips;
    if (row.pips > 0) wins++;
    else if (row.pips < 0) losses++;
    else even++;
  }
  const evaluated = wins + losses + even;
  return { total: rows.length, closed, wins, losses, even, pips, evaluated, active: rows.length - closed, missing: closed - evaluated };
}

type Node = { type: string; content?: Node[]; text?: string; attrs?: Record<string, unknown> };
const paragraph = (text: string): Node => ({ type: "paragraph", content: [{ type: "text", text }] });
const heading = (text: string, level = 2): Node => ({ type: "heading", attrs: { level }, content: [{ type: "text", text }] });
const table = (header: string[], data: string[][]): Node => ({
  type: "table",
  content: [header, ...data].map((row, ix) => ({
    type: "tableRow",
    content: row.map(value => ({ type: ix === 0 ? "tableHeader" : "tableCell", content: [paragraph(value)] })),
  })),
});
const segmentSize = 40;

export function buildSignalArticle(period: string, bounds: NonNullable<ReturnType<typeof signalArticleBounds>>, input: EliteOperationRow[]) {
  const { from, until, last } = bounds;
  const rows: PublicArticleSignal[] = [];
  let skippedUndated = 0;
  for (const row of input) {
    if (row.show_public !== true || !["active", "closed"].includes(row.status)) continue;
    const date = row.traded_on && validDate(row.traded_on) ? row.traded_on : null;
    const month = parseReportMonth(row.report_month);
    if (date && (date < from || date >= until)) continue;
    let monthLabel: string | null = null;
    if (!date) {
      if (!month) continue;
      const monthStart = iso(new Date(Date.UTC(month.year, month.month_index, 1)));
      const monthEnd = iso(new Date(Date.UTC(month.year, month.month_index + 1, 1)));
      if (monthEnd <= from || monthStart >= until) continue;
      if (monthStart < from || monthEnd > until) { skippedUndated++; continue; }
      monthLabel = `${month.month_label}/${month.year}`;
    }
    rows.push({
      date, month: monthLabel, number: row.signal_number, asset: row.asset,
      direction: row.direction, status: row.status, pips: publishedResult(row),
    });
  }
  if (!rows.length) return null;
  rows.sort((a, b) => (a.date ?? "").localeCompare(b.date ?? "") || (a.number ?? 0) - (b.number ?? 0));
  const summary = summarize(rows);
  const assets = new Map<string, PublicArticleSignal[]>();
  for (const row of rows) {
    const group = assets.get(row.asset);
    if (group) group.push(row);
    else assets.set(row.asset, [row]);
  }
  const overview = [`${integer.format(summary.total)} sinais públicos`, `${integer.format(summary.closed)} encerrados`,
    `${integer.format(summary.active)} em andamento na consulta`, `${integer.format(assets.size)} ativos`].join(" · ");
  const subtitle = `De ${datePt(from)} a ${datePt(last)} · ${overview}`;
  const excerpt = `Recorte dos sinais públicos de ${datePt(from)} a ${datePt(last)}. Veja a taxa de acerto, o saldo em pips por ativo e a lista completa das operações do período.`;
  const body: Node[] = [
    paragraph(excerpt),
    heading("Resumo do período"),
    paragraph(overview),
    paragraph(`Entre ${integer.format(summary.evaluated)} operações com desfecho confirmado: ${integer.format(summary.wins)} positivas, ${integer.format(summary.losses)} negativas e ${integer.format(summary.even)} no zero. Taxa de acerto: ${rate(summary.wins, summary.evaluated)} (${summary.wins}/${summary.evaluated}). Saldo: ${summary.evaluated ? `${signed(summary.pips)} pips` : "sem resultado confirmado"}.`),
    ...(summary.missing ? [paragraph(`${integer.format(summary.missing)} operações encerradas ainda não têm resultado confirmado e ficaram fora do saldo e da taxa de acerto.`)] : []),
    heading("Desempenho por ativo"),
    table(["Ativo", "Sinais", "Pos. / Neg. / Zero", "Acerto (pos./apur.)", "Saldo (pips)"],
      [...assets].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).map(([asset, group]) => {
        const info = summarize(group);
        return [asset, integer.format(info.total), `${info.wins} / ${info.losses} / ${info.even}`,
          info.evaluated ? `${rate(info.wins, info.evaluated)} (${info.wins}/${info.evaluated})` : "—", info.evaluated ? signed(info.pips) : "—"];
      })),
    heading("Lista de sinais do período"),
    paragraph("A tabela lista os registros públicos do recorte, com a situação no momento em que o rascunho foi gerado. Não inclui preços de entrada, alvos nem stops."),
  ];
  for (let i = 0; i < rows.length; i += segmentSize) {
    const chunk = rows.slice(i, i + segmentSize);
    if (rows.length > segmentSize) body.push(heading(`Sinais ${i + 1}–${i + chunk.length} de ${rows.length}`, 3));
    body.push(table(["Data", "Sinal", "Ativo", "Direção", "Resultado"], chunk.map(row => [
      row.date ? datePt(row.date) : `${row.month} (sem dia)`,
      row.number == null ? "—" : `#${row.number}`, row.asset, row.direction,
      row.status === "active" ? "Em andamento" : row.pips === null ? "Não confirmado" : `${signed(row.pips)} pips`,
    ])));
  }
  body.push(
    heading("Como ler os números"),
    paragraph("Taxa de acerto = operações positivas ÷ operações encerradas com resultado confirmado, incluindo as que terminaram no zero. As abertas e as encerradas sem resultado verificável não entram no cálculo."),
    paragraph("O recorte usa a data registrada do sinal. Registros sem dia entram somente se o mês inteiro estiver dentro do período; o relatório não preenche lacunas por estimativa."),
    ...(skippedUndated ? [paragraph(`${integer.format(skippedUndated)} registros sem dia em meses que cruzam o recorte não puderam ser atribuídos ao período.`)] : []),
    paragraph("Os pips indicam a variação registrada, não rentabilidade percentual nem lucro em dinheiro. Ativos têm escalas e valores de pip distintos; o saldo em pips não incorpora tamanho de posição, custos ou diferenças de execução. Resultados passados não garantem resultados futuros."),
  );
  return { title: `Relatório ${period} de sinais | ${datePt(from)} a ${datePt(last)}`, subtitle, excerpt, content: { type: "doc", content: body } };
}
