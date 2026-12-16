import type { Metadata } from "next";
import rows from "../../../src/data/accountHistoryFebruary2026.json";

export const metadata: Metadata = {
  title: "Fevereiro de 2026 | Histórico da conta | Varejo Investidor",
  description: "Histórico documental de operações da conta de referência de fevereiro de 2026, em conciliação com os sinais publicados.",
  robots: { index: false, follow: true },
};

type Operation = (typeof rows)[number];
const money = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD" }).format(v);
const pips = (v: number) => new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" }).format(v);
const sum = (rs: Operation[], k: "pips" | "usd") => rs.reduce((n, r) => n + r[k], 0);
const gains = rows.filter(r => r.usd > 0), losses = rows.filter(r => r.usd < 0);
const group = (k: "date" | "asset") => {
  const result = new Map<string, Operation[]>();
  for (const r of rows) result.set(r[k], [...(result.get(r[k]) || []), r]);
  return Array.from(result.entries());
};
const date = (v: string) => v.slice(8, 10) + "/" + v.slice(5, 7) + "/" + v.slice(0, 4);
const signed = (v: number) => v < 0 ? "text-red-400" : v > 0 ? "text-emerald-300" : "text-zinc-200";
const tableClass = "w-full min-w-[620px] text-left text-sm tabular-nums";
const headClass = "border-b border-zinc-700 text-xs uppercase tracking-wide text-zinc-400";
const cell = "px-4 py-3";
const panel = "rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-7";
function SummaryTable({ by }: { by: "date" | "asset" }) {
  return <div className="overflow-x-auto"><table className={tableClass}>
    <thead><tr className={headClass}><th className={cell}>{by === "date" ? "Data" : "Ativo"}</th><th className={cell}>Operações</th><th className={cell}>Positivas</th><th className={cell}>Negativas</th><th className={cell}>Pips</th><th className={cell}>Resultado</th></tr></thead>
    <tbody>{group(by).map(([label, rs]) => <tr key={label} className="border-b border-zinc-800"><td className={cell}>{by === "date" ? date(label) : label}</td><td className={cell}>{rs.length}</td><td className={cell}>{rs.filter(r => r.usd > 0).length}</td><td className={cell}>{rs.filter(r => r.usd < 0).length}</td><td className={cell+" "+signed(sum(rs,"pips"))}>{pips(sum(rs,"pips"))}</td><td className={cell+" "+signed(sum(rs,"usd"))}>{money(sum(rs,"usd"))}</td></tr>)}</tbody>
    <tfoot><tr className="font-semibold"><td className={cell}>Total</td><td className={cell}>{rows.length}</td><td className={cell}>{gains.length}</td><td className={cell}>{losses.length}</td><td className={cell+" "+signed(sum(rows,"pips"))}>{pips(sum(rows,"pips"))}</td><td className={cell+" "+signed(sum(rows,"usd"))}>{money(sum(rows,"usd"))}</td></tr></tfoot>
  </table></div>;
}
export default function FebruaryAccountHistory() {
  const stats = [
    ["Operações", String(rows.length)],
    ["Taxa positiva", (100*gains.length/rows.length).toLocaleString("pt-BR",{maximumFractionDigits:2})+"%"],
    ["Operações positivas", String(gains.length)],
    ["Operações negativas", String(losses.length)],
    ["Pips positivos", pips(sum(gains,"pips"))],
    ["Pips negativos", pips(sum(losses,"pips"))],
    ["Ganhos brutos", money(sum(gains,"usd"))],
    ["Perdas brutas", money(sum(losses,"usd"))],
  ];
  return <main className="min-h-screen bg-zinc-950 text-zinc-100">
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-8 sm:py-16">
      <nav className="flex flex-wrap items-center justify-between gap-4 text-sm"><a href="/relatorio-elite" className="text-zinc-300 underline underline-offset-4">Voltar ao histórico Elite</a><a href="/" className="font-semibold tracking-wide">VAREJO INVESTIDOR</a></nav>
      <header className={panel}>
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">Histórico da conta · Em conciliação</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-5xl">Fevereiro de 2026</h1>
        <p className="mt-3 text-zinc-400">02 a 27 de fevereiro · Conta de referência, lote 1,00</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div><p className="text-sm text-zinc-400">Resultado financeiro observado</p><p className="mt-2 text-3xl font-semibold text-emerald-300 sm:text-4xl">{money(sum(rows,"usd"))}</p></div>
          <div><p className="text-sm text-zinc-400">Resultado líquido em pips</p><p className="mt-2 text-3xl font-semibold text-emerald-300 sm:text-4xl">{pips(sum(rows,"pips"))}</p></div>
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-zinc-400">Os dados decorrem dos extratos apresentados. Os números oficiais dos sinais e os motivos de encerramento TAKE/STOP ainda não foram confirmados nas mensagens do WhatsApp. Não integram o histórico consolidado de sinais verificados.</p>
        <a className="mt-6 inline-flex rounded-lg bg-zinc-100 px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-white" href="/relatorios/2026/fevereiro-conta.pdf" download="Relatorio_Varejo_Investidor_Fevereiro_2026.pdf">Baixar relatório completo em PDF</a>
      </header>
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Indicadores">{stats.map(([name,value])=><div key={name} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"><p className="text-xs text-zinc-400">{name}</p><p className="mt-2 text-lg font-semibold">{value}</p></div>)}</section>
      <section className={panel}><h2 className="mb-4 text-xl font-semibold">1. Desempenho por dia</h2><SummaryTable by="date"/></section>
      <section className={panel}><h2 className="mb-2 text-xl font-semibold">2. Detalhamento das operações</h2><p className="mb-4 text-xs text-zinc-400">Ref. indica a posição no extrato ordenado por fechamento, não o número oficial do sinal.</p>
        <div className="overflow-x-auto"><table className={tableClass}><thead><tr className={headClass}>{["Ref.","Data","Ativo","Ordem","Resultado","Pips","Financeiro"].map(h=><th key={h} className={cell}>{h}</th>)}</tr></thead><tbody>
          {rows.map((r,i)=><tr key={i} className="border-b border-zinc-800"><td className={cell}>{i+1}</td><td className={cell}>{date(r.date)}</td><td className={cell}>{r.asset}</td><td className={cell}>{r.direction}</td><td className={cell+" "+signed(r.usd)}>{r.usd>0?"Positivo":"Negativo"}</td><td className={cell+" "+signed(r.pips)}>{pips(r.pips)}</td><td className={cell+" "+signed(r.usd)}>{money(r.usd)}</td></tr>)}
        </tbody></table></div>
        <h3 className="mt-6 text-lg font-semibold">Conclusão do período</h3><p className="mt-2 text-sm leading-relaxed text-zinc-400">O histórico apresentado acumulou {pips(sum(rows,"pips"))} pips e {money(sum(rows,"usd"))} em lote 1,00. A atribuição a sinais específicos permanece pendente de conciliação.</p>
      </section>
      <section className={panel}><h2 className="mb-4 text-xl font-semibold">3. Desempenho por ativo</h2><SummaryTable by="asset"/></section>
      <section className={panel}><h2 className="text-xl font-semibold">4. Risco, retorno e projeções</h2><p className="mt-3 text-sm leading-relaxed text-zinc-400">O PDF inclui gráficos, capitais de referência por nível Formiga, Lobo e Harpia, matriz de risco para seis lotes, cenários positivos e negativos para lotes 0,01, 0,10 e 0,50 e desempenho acumulado. Os cenários são simulações, não previsões. Os capitais intermediários não confirmados estão identificados como ilustrativos.</p><a className="mt-4 inline-block text-sm font-semibold underline underline-offset-4" href="/relatorios/2026/fevereiro-conta.pdf">Consultar PDF completo</a></section>
      <footer className="border-t border-zinc-800 pt-5 text-xs leading-relaxed text-zinc-500">Ouro: pip = 0,1; pares com JPY: 0,01; demais pares: 0,0001. Resultados financeiros exibidos no histórico; custos, swaps, comissões, margem e posições abertas não informados. Resultados passados não garantem resultados futuros.</footer>
    </div>
  </main>;
}
