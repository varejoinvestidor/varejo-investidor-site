/**
 * @typedef {{ number: number, asset: string, direction: string, entry: number }} Signal
 * @typedef {{ number: number, asset: string, direction: string, entry: number | null, status: "active" | "closed", pips: number }} AdminRow
 * @typedef {{ number: number, usd: number, pips: number }} Closing
 */
const numeric = /^[-+]?\d+(?:[.,]\d{1,2})?$/;
const round100 = (/** @type {number} */ n) => Math.sign(n) * Math.round(Math.abs(n) * 100);

/** @param {string} raw */
export function parseClosings(raw) {
  const closings = /** @type {Closing[]} */ ([]);
  const errors = /** @type {string[]} */ ([]);
  raw.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const [id, usd, pips, ...extra] = line.split(";").map(s => s.trim());
    if (!/^(?:[1-9]\d{0,7}|[1-9]\d{0,2}\.\d{3})$/.test(id) || !numeric.test(usd ?? "") || !numeric.test(pips ?? "") || extra.length) {
      errors.push("Fechamento: revise a linha " + (i + 1));
      return;
    }
    const result = Number(usd.replace(",", "."));
    const points = Number(pips.replace(",", "."));
    if (Math.abs(result) > 1e8 || Math.abs(points) > 1e8) {
      errors.push("Fechamento: valor fora do intervalo na linha " + (i + 1));
      return;
    }
    closings.push({ number: Number(id.replace(".", "")), usd: result, pips: points });
  });
  return { closings, errors };
}

/** @param {Signal[]} signals @param {AdminRow[]} admin @param {Closing[]} closings */
export function reconcile(signals, admin, closings) {
  let usd = 0, pips = 0, confirmed = 0;
  const rows = [...new Set(signals.map(s => s.number))].sort((a,b) => a-b).map(number => {
    const sources = signals.filter(s => s.number === number);
    const { asset, direction, entry } = sources[0];
    const candidates = admin.filter(a => a.number === number);
    const proofs = closings.filter(c => c.number === number);
    const issue = (/** @type {string} */ state) => ({ number, asset, state, usd: null, pips: null });
    if (sources.some(s => s.asset !== asset || s.direction !== direction || s.entry !== entry)) return issue("Mensagens com dados diferentes");
    if (candidates.length !== 1) return issue(candidates.length ? "Sinal duplicado no Admin" : "Não cadastrado no Admin");
    const row = candidates[0];
    if (row.asset !== asset || row.direction !== direction || row.entry === null || Math.abs(row.entry-entry) > 1e-8) return issue("Dados diferentes no Admin");
    if (proofs.length > 1) return issue("Fechamento duplicado");
    if (row.status === "active") return issue(proofs.length ? "Fechamento ainda não lançado no Admin" : "Em aberto");
    if (proofs.length !== 1) return issue("Fechado no Admin, sem comprovante do dia");
    const proof = proofs[0];
    if (round100(row.pips) !== round100(proof.pips)) return issue("Pips diferentes do Admin");
    usd += round100(proof.usd);
    pips += round100(proof.pips);
    confirmed++;
    return { number, asset, state:"Fechado e conciliado", usd: proof.usd, pips: proof.pips };
  });
  const orphanClosings = [...new Set(closings.filter(c => !signals.some(s => s.number === c.number)).map(c => c.number))];
  return { rows, totals: {usd: usd / 100, pips: pips / 100, confirmed}, orphanClosings };
}
