import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Termos de uso e riscos da renda variável | Varejo Investidor",
  description: "Entenda o escopo da Análise de Mercado, os riscos de operar renda variável e a diferença entre os termos da Lastlink e as condições de uma oferta paga.",
  alternates: { canonical: "https://www.varejoinvestidor.com/termos-e-riscos" },
};

const risks = [
  ["Ações e ETFs", "Cotações podem cair e dividendos não são garantidos. Um ETF pode concentrar exposição em um país, setor ou índice. Pouca liquidez pode dificultar a venda no preço esperado."],
  ["Câmbio e ativos no exterior", "O câmbio pode aumentar ou reduzir o resultado em reais, mesmo quando o preço do ativo pouco muda na moeda de negociação. Horários, custos e feriados dependem da praça e do instrumento."],
  ["Forex, futuros, opções e CFDs", "A alavancagem amplia ganhos e perdas. Dependendo do contrato e das proteções aplicáveis, a perda pode superar a margem depositada e pode haver liquidação forçada ou exigência de margem adicional. Verifique se a instituição está autorizada a ofertar o produto na sua jurisdição."],
  ["Criptoativos", "Podem oscilar fortemente a qualquer hora. Há riscos de custódia, perda de acesso à carteira, fraude e interrupção ou insolvência da plataforma. A negociação contínua não garante liquidez."],
  ["Execução, custos e concentração", "A ordem pode ser executada a preço diferente do esperado, sobretudo em notícias, aberturas ou mercados pouco líquidos. Stops não garantem o preço de saída. Taxas, spread, financiamento, tributos e câmbio podem reduzir o resultado líquido. Aportes recorrentes não eliminam concentração ou risco de perda."],
] as const;

const references = [
  { label: "CVM: riscos dos derivativos", href: "https://www.gov.br/investidor/pt-br/investir/tipos-de-investimentos/derivativos/riscos" },
  { label: "CVM: orientações sobre criptoativos e Forex", href: "https://www.gov.br/cvm/pt-br/assuntos/protecao/mercado-forex" },
  { label: "CVM: atividade de analista de valores mobiliários", href: "https://conteudo.cvm.gov.br/legislacao/resolucoes/resol020.html" },
];

const sectionTitle = "mb-4 font-serif text-2xl font-semibold leading-tight md:text-3xl";
const linkClass = "font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";

export default function TermosERiscosPage() {
  return (
    <main lang="pt-BR" dir="ltr" className="min-h-screen bg-paper px-5 py-10 text-ink sm:px-8 md:py-16">
      <article className="mx-auto max-w-3xl">
        <Link href="/sinais" className={linkClass}>Voltar à Análise de Mercado</Link>
        <header className="mt-10 border-b border-current/15 pb-8">
          <p className="text-sm font-semibold">Varejo Investidor · Análise de Mercado</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight md:text-6xl">Termos de uso e riscos da renda variável</h1>
          <p className="mt-5 text-lg leading-8">Investimentos podem perder valor. Antes de usar uma análise ou operar com base em um sinal, entenda o produto, os custos e quanto pode perder.</p>
        </header>

        <section aria-labelledby="escopo" className="mt-10 space-y-3 leading-7">
          <h2 id="escopo" className={sectionTitle}>Como usar as análises e os sinais</h2>
          <p>As análises apresentam leituras e cenários a partir das informações disponíveis na data indicada. Elas não levam em conta sua situação financeira, seus objetivos ou sua tolerância a perdas. Exemplos e simulações não são resultados de operações reais.</p>
          <p>Uma análise pode perder validade se preço, liquidez ou cenário mudarem. Resultados passados não garantem retornos futuros. Quando o conteúdo indicar entrada, alvo ou stop, esses preços são referências, não promessa de que serão alcançados ou executados.</p>
          <p>Se decidir operar, confirme as condições com a instituição onde mantém a conta. Este aviso não altera as obrigações regulatórias aplicáveis ao conteúdo nem substitui orientações individualizadas de profissional habilitado, quando necessárias.</p>
        </section>

        <section aria-labelledby="riscos" className="mt-10 leading-7">
          <h2 id="riscos" className={sectionTitle}>Principais riscos</h2>
          <p>É possível perder parte ou todo o capital aplicado. O risco depende do produto e da forma de operação.</p>
          <dl className="mt-6 space-y-5">
            {risks.map(([label, description]) => (
              <div className="border-l-2 border-current/20 pl-4" key={label}>
                <dt className="font-semibold">{label}</dt>
                <dd className="mt-1">{description}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="lastlink" className="mt-10 space-y-3 leading-7">
          <h2 id="lastlink" className={sectionTitle}>Compras pela Lastlink</h2>
          <p>A Lastlink mantém os termos da sua plataforma. Eles não substituem as condições da oferta do Varejo Investidor nem os direitos do consumidor.</p>
          <p>Antes de pagar, confira no checkout a identificação do fornecedor, o que está incluído, o preço total, a periodicidade da cobrança, o prazo de acesso e as instruções de cancelamento e suporte.</p>
          <p><a className={linkClass} href="https://lastlink.com/info/termos-de-uso">Consultar os Termos de Uso da Lastlink</a></p>
        </section>

        <section aria-labelledby="fontes" className="mt-10 border-t border-current/15 pt-7 leading-7">
          <h2 id="fontes" className={sectionTitle}>Onde conferir</h2>
          <ul className="space-y-2">
            {references.map(({ label, href }) => (
              <li key={href}><a className={linkClass} href={href}>{label}</a></li>
            ))}
          </ul>
        </section>
      </article>
    </main>
  );
}
