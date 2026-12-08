"use client";

import { FaqEditorialHeading } from "../../FaqEditorialArt";
import { useEffect, useState } from "react";
import items from "./pt.json";
import "./research-faq.css";

const categories = [
  ["sobre", "Sobre o Elite"],
  ["funcionamento", "Sinais e funcionamento"],
  ["ichimoku", "Metodologia Ichimoku"],
  ["mercados", "Mercados e plataformas"],
  ["risco", "Capital e risco"],
  ["resultados", "Histórico e resultados"],
  ["assinaturas", "Assinatura e acesso"],
  ["educacao", "Educação e suporte"],
] as const;

function searchable(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function ResearchEliteFaq({ freeUrl, reportUrl }: { freeUrl: string; reportUrl: string }) {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  useEffect(() => {
    const jump = () => {
      const id = window.location.hash.slice(1);
      if (id !== "elite-faq" && !id.startsWith("elite-faq-")) return;
      const target = document.getElementById(id);
      if (target instanceof HTMLDetailsElement) target.open = true;
      target?.scrollIntoView({ block: "start" });
    };
    const frame = requestAnimationFrame(jump);
    window.addEventListener("hashchange", jump);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", jump);
    };
  }, []);
  const term = searchable(search);
  const matching = items.filter((item) =>
    (category === "all" || item.category === category) &&
    (!term || searchable(`${item.q} ${item.a}`).includes(term)),
  );
  const initial = !term && category === "all";
  const priority = initial ? matching.filter((item) => item.priority) : [];
  const other = initial ? matching.filter((item) => !item.priority) : matching;

  function renderItem(item: (typeof items)[number]) {
    return (
      <details key={item.slug} id={`elite-faq-${item.slug}`} className="research-faq-item">
        <summary><span>{item.q}</span></summary>
        <p>{item.a}</p>
      </details>
    );
  }

  return (
    <section id="elite-faq" aria-labelledby="research-faq-title" lang="pt-BR" dir="ltr" className="research-faq">
      <div className="research-faq-wrap">
        <FaqEditorialHeading art="elite">
          <p className="research-faq-label">Varejo Investidor · Research Elite</p>
          <h2 id="research-faq-title">Perguntas frequentes</h2>
          <p>Entenda o que o canal oferece, como os sinais funcionam e quais riscos considerar antes de tomar uma decisão.</p>
        </FaqEditorialHeading>
        <div className="research-faq-controls">
          <label htmlFor="research-faq-search">Buscar perguntas</label>
          <input id="research-faq-search" type="search" maxLength={120} value={search}
            onChange={(e) => setSearch(e.target.value)} placeholder="Ex.: stop loss, assinatura ou histórico" />
          <nav aria-label="Categorias das perguntas frequentes">
            <button type="button" aria-pressed={category === "all"} onClick={() => setCategory("all")}>Todas</button>
            {categories.map(([id, name]) => <button key={id} type="button" aria-pressed={id === category}
              onClick={() => setCategory(id)}>{name}</button>)}
          </nav>
          <p role="status">{matching.length} {matching.length === 1 ? "pergunta encontrada" : "perguntas encontradas"}</p>
        </div>
        {priority.length > 0 && <div className="research-faq-list"><h3>Perguntas principais</h3>{priority.map(renderItem)}</div>}
        {other.length > 0 && <div className="research-faq-list">{initial && <h3>Mais perguntas</h3>}{other.map(renderItem)}</div>}
        {!matching.length && <p>Nenhuma pergunta encontrada. Tente outro termo ou escolha a categoria Todas.</p>}
        <div className="research-faq-links">
          <a href="#elite-packages">Ver planos do Elite</a>
          <a href={reportUrl}>Relatório histórico</a>
          <a href={freeUrl} target="_blank" rel="noopener noreferrer">Conhecer o canal Lobo</a>
        </div>
        <p className="research-faq-risk">Operar envolve risco de perdas. Resultados históricos não garantem desempenho futuro. Consulte também os <a href="https://www.gov.br/investidor/pt-br/investir/cuidados-ao-investir/evitando-problemas/principais-fraudes-e-esquemas-irregulares/mercado-forex" target="_blank" rel="noopener noreferrer">alertas da CVM sobre Forex</a>.</p>
      </div>
    </section>
  );
}
