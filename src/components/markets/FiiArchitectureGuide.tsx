import styles from "./FiiArchitectureGuide.module.css";

const portal = "https://www.gov.br/investidor/pt-br/investir/tipos-de-investimentos/fundos-de-investimentos-imobiliarios-fii";
const norm = "https://conteudo.cvm.gov.br/legislacao/resolucoes/resol175.html";
const formador = "https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/formador-de-mercado/como-funciona/";
const produto = "https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/fundos-de-investimento-imobiliario-fiis.htm";

const sections = [
  ["fii-agentes", "Quem faz o quê"],
  ["fii-capital", "Para onde vai o dinheiro"],
  ["fii-receitas", "De onde vem a renda"],
  ["fii-preco", "Caixa, resultado e preço"],
  ["fii-comparacao", "Como comparar"],
  ["fii-checklist", "O que consultar"],
] as const;

const actors = [
  ["Cotistas", "Detêm cotas, não frações registradas de cada imóvel; votam nas matérias reservadas à assembleia."],
  ["Administrador fiduciário", "Responde pela administração do fundo e por obrigações operacionais e de divulgação da sua esfera de atuação."],
  ["Gestor da carteira", "Seleciona e acompanha os ativos conforme a política do fundo. Dependendo da estrutura, o administrador pode acumular essa função."],
  ["Operador imobiliário", "Quando contratado, o gestor imobiliário ou operador local acompanha locações, cobranças, manutenção e ocupação conforme seu contrato."],
  ["Compradores e vendedores", "As ordens dos participantes sustentam a negociação da cota; a profundidade varia ao longo do pregão."],
  ["Formador de mercado", "Quando há atuação contratada, cota preços de compra e venda dentro das condições do programa; isso não garante preço nem saída imediata."],
] as const;

const comparisons = [
  ["Imóveis (tijolo)", "Aluguéis e eventuais vendas de imóveis", "Vacância física e financeira, concentração de locatários, vencimentos, reajustes e obras."],
  ["Crédito imobiliário (papel)", "Juros de títulos como CRIs", "Devedores e grupos econômicos, atraso, garantias, indexadores, prazos e pré-pagamento."],
  ["Fundos de fundos (FoFs)", "Rendimentos de outras cotas e ganhos ou perdas na negociação", "Sobreposição das carteiras, custos nas duas camadas e liquidez dos fundos investidos."],
  ["Híbridos ou de desenvolvimento", "Combinação de estratégias ou receita vinculada a projetos", "Peso de cada exposição, cronograma, necessidade de capital, obras e ritmo de vendas."],
] as const;

export function FiiArchitectureGuide() {
  return (
    <section className={styles.guide} lang="pt-BR" aria-labelledby="fii-arquitetura-titulo">
      <header className={styles.hero}>
        <p className={styles.kicker}>Guia de funcionamento</p>
        <h2 id="fii-arquitetura-titulo">A arquitetura de um fundo imobiliário</h2>
        <p>O cotista compra exposição a uma carteira, não uma escritura. Para entender o que a cota entrega, acompanhe quem decide, para onde vai o capital e o caminho da receita até o cotista.</p>
      </header>

      <nav aria-label="Nesta seção sobre a arquitetura dos FIIs">
        <ul className={styles.nav}>
          {sections.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
        </ul>
      </nav>

      <div className={styles.content}>
        <section id="fii-agentes" aria-labelledby="fii-agentes-titulo">
          <h3 id="fii-agentes-titulo">01 · Quem faz o quê?</h3>
          <p>O FII reúne recursos para investir em ativos imobiliários conforme seu regulamento. A gestão da carteira, a operação dos ativos e a negociação das cotas são funções diferentes.</p>
          <ul className={styles.flow} aria-label="Mapa dos participantes">
            <li>Cotistas e assembleia</li>
            <li>Administração e gestão</li>
            <li>Ativos e operação</li>
            <li>Negociação das cotas</li>
          </ul>
          <dl className={styles.grid}>
            {actors.map(([role, description]) => (
              <div className={styles.tile} key={role}><dt>{role}</dt><dd>{description}</dd></div>
            ))}
          </dl>
          <p className={styles.reference}>Referências: <a href={norm}>Resolução CVM 175, Anexo III</a> · <a href={formador}>B3: atuação do formador de mercado</a></p>
        </section>

        <section id="fii-capital" aria-labelledby="fii-capital-titulo">
          <h3 id="fii-capital-titulo">02 · Dois mercados, dois destinos para o dinheiro</h3>
          <div className={styles.grid}>
            <article className={styles.tile}><h4>Primário · novas cotas</h4><p>Na parcela primária de uma oferta, a integralização de cotas novas financia o FII. Leia os documentos da emissão para saber a destinação dos recursos, os custos e as condições da oferta.</p><p className={styles.path}>Investidor → integralização → caixa do fundo</p></article>
            <article className={styles.tile}><h4>Secundário · cotas existentes</h4><p>Na bolsa, o comprador paga ao vendedor pela cota já emitida. O fundo não recebe esse dinheiro; para sair, o cotista precisa encontrar comprador, e não pedir resgate no dia a dia.</p><p className={styles.path}>Comprador → pagamento → vendedor</p></article>
          </div>
          <p className={styles.reference}>Referência: <a href={`${portal}/como-negociar`}>Portal do Investidor: como negociar cotas</a></p>
        </section>

        <section id="fii-receitas" aria-labelledby="fii-receitas-titulo">
          <h3 id="fii-receitas-titulo">03 · Dois caminhos para a receita</h3>
          <div className={styles.grid}>
            <article className={styles.tile}><h4>Imóvel alugado</h4><p className={styles.path}>Locatário → aluguel efetivamente pago → fundo</p><p>Carências, descontos, atraso e vacância separam o aluguel contratado do valor recebido. Manutenção e obras podem consumir caixa; a responsabilidade por cada gasto depende do contrato.</p></article>
            <article className={styles.tile}><h4>Certificado de Recebíveis Imobiliários (CRI)</h4><p className={styles.path}>Recebíveis imobiliários → estrutura do CRI → fundo</p><p>O CRI é emitido por uma securitizadora e tem recebíveis imobiliários como lastro. Juros remuneram o título; amortização devolve principal. A capacidade de pagar e de executar garantias importa mais que a taxa anunciada.</p></article>
          </div>
          <p className={styles.reference}>Referências: <a href={produto}>B3: ativos dos FIIs</a> · <a href="https://edu.b3.com.br/w/fii-papel">B3 Educação: FII de papel</a></p>
        </section>

        <section id="fii-preco" aria-labelledby="fii-preco-titulo">
          <h3 id="fii-preco-titulo">04 · Caixa, resultado, distribuição e preço não são a mesma coisa</h3>
          <dl className={styles.grid}>
            <div className={styles.tile}><dt>Caixa</dt><dd>Entradas e saídas efetivas, como aluguéis recebidos, juros, taxas e despesas. Comprar ou vender um ativo também muda o caixa; isso não torna a movimentação uma receita recorrente.</dd></div>
            <div className={styles.tile}><dt>Resultado contábil</dt><dd>Apura receitas, despesas e ajustes reconhecidos no período. Um ajuste de avaliação pode mudar o resultado e o patrimônio sem produzir entrada de dinheiro.</dd></div>
            <div className={styles.tile}><dt>Distribuição</dt><dd>Valor repassado aos cotistas a título de rendimento. Separe o que veio da operação recorrente, o que veio de eventos pontuais e o que foi devolução de capital.</dd></div>
            <div className={styles.tile}><dt>Preço de mercado</dt><dd>Último valor negociado na bolsa. Pode divergir do valor patrimonial por cota e oscilar com juros, expectativas e liquidez, mesmo sem alteração imediata dos aluguéis.</dd></div>
          </dl>
          <p className={styles.note}><strong>Retorno não é só renda.</strong> Compare a soma dos rendimentos e da variação da cota no mesmo período, considerando eventuais amortizações e custos; rendimento passado não garante pagamento futuro.</p>
        </section>

        <section id="fii-comparacao" aria-labelledby="fii-comparacao-titulo">
          <h3 id="fii-comparacao-titulo">05 · Compare fundos pelo que move a carteira</h3>
          <p>Use os rótulos como ponto de partida. Leia a carteira real e compare fundos de estratégia semelhante na mesma data ou no mesmo período.</p>
          <div className={styles.grid}>
            {comparisons.map(([category, source, metrics]) => (
              <article className={styles.tile} key={category}><h4>{category}</h4><p><strong>Motor:</strong> {source}.</p><p><strong>Examine:</strong> {metrics}</p></article>
            ))}
          </div>
          <dl className={styles.metrics}>
            <div><dt>Dividend yield (DY)</dt><dd>Rendimentos por cota no período divididos pelo preço de referência. Declare o período, identifique eventos pontuais e não confunda rendimento com retorno total.</dd></div>
            <div><dt>Preço / valor patrimonial (P/VP)</dt><dd>Preço da cota dividido pelo patrimônio líquido por cota. Abaixo de 1 não significa automaticamente barato: confira a data, o método de avaliação e a qualidade dos ativos.</dd></div>
            <div><dt>Liquidez e concentração</dt><dd>Veja volume, diferença entre preços de compra e venda e quantidade disponível; some as exposições a um mesmo locatário, emissor ou grupo econômico.</dd></div>
          </dl>
          <p className={styles.reference}>Referência: <a href={`${portal}/principais-riscos`}>Portal do Investidor: principais riscos dos FIIs</a></p>
        </section>

        <section id="fii-checklist" aria-labelledby="fii-checklist-titulo">
          <h3 id="fii-checklist-titulo">06 · Checklist do regulamento ao pregão</h3>
          <ol className={styles.checklist}>
            <li><strong>Regulamento:</strong> confira objetivo, ativos permitidos, despesas e papéis de administração e gestão.</li>
            <li><strong>Informe e relatório:</strong> confira os principais ativos, pagadores, compromissos e o calendário da carteira.</li>
            <li><strong>Resultado:</strong> separe a renda recorrente de vendas, multas e outros eventos pontuais.</li>
            <li><strong>Fatos relevantes:</strong> procure renegociações, atrasos, emissões e mudanças na tese.</li>
            <li><strong>Negociação:</strong> confira o spread e o tamanho das ofertas antes de estimar a facilidade de saída.</li>
          </ol>
          <p className={styles.reference}>Referência: <a href="https://www.gov.br/cvm/pt-br/assuntos/noticias/2024/cvm-orienta-sobre-novo-informe-mensal-para-fundos-de-investimento-imobiliarios/">CVM: informe mensal de FIIs no Fundos.NET</a></p>
        </section>
      </div>
    </section>
  );
}
