"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FORMATION_TRACK_UI } from "../../data/formationPricing";
import { eliteFaqCategories, normalizeFaqText, type EliteFaqCategory, type EliteFaqItem } from "../../elite/faq/catalog";
import { ELITE_REFERENCE_ZONE, eliteLocalWindows } from "../../elite/faq/time";
import "./elite-faq.css";

function recordEvent(kind: string, item?: string) {
  const detail = { kind, item, language: "pt", section: "elite_faq" };
  window.dispatchEvent(new CustomEvent("varejo:elite-faq", { detail }));
  void fetch("/api/elite/faq-event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(detail),
    keepalive: true,
  }).catch(() => {});
}

function OperationalWindows() {
  const [now, setNow] = useState<Date>();
  const [zone, setZone] = useState(ELITE_REFERENCE_ZONE);
  const [zones, setZones] = useState<string[]>([ELITE_REFERENCE_ZONE]);
  useEffect(() => {
    const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || ELITE_REFERENCE_ZONE;
    setZone(localZone);
    setZones([...new Set([ELITE_REFERENCE_ZONE, localZone, ...(Intl.supportedValuesOf?.("timeZone") ?? [])])]);
    setNow(new Date());
  }, []);
  return (
    <div className="elite-faq-box">
      <h3>Horários de referência</h3>
      <p>Brasília: 08h–15h e 21h–00h. Janelas aproximadas, não garantem envio.</p>
      <label htmlFor="elite-timezone">Fuso horário para comparação</label>
      <select id="elite-timezone" value={zone} onChange={(event) => setZone(event.target.value)}>
        {zones.map((item) => <option value={item} key={item}>{item}</option>)}
      </select>
      {now && <p aria-live="polite">Horário local ({zone}): {eliteLocalWindows(now, zone).join(" · ")}.</p>}
    </div>
  );
}

export function EliteFaq({ freeUrl, reportUrl }: { freeUrl: string; reportUrl: string }) {
  const [items, setItems] = useState<readonly EliteFaqItem[]>([]);
  const [visible, setVisible] = useState(false);
  const [category, setCategory] = useState<EliteFaqCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const sectionRef = useRef<HTMLElement>(null);
  const term = normalizeFaqText(search);
  const matching = items.filter((item) => (category === "all" || item.category === category) &&
    (!term || normalizeFaqText(`${item.q} ${item.a} ${item.keywords ?? ""}`).includes(term)));
  const priorities = !term && category === "all" ? matching.filter((q) => q.priority) : [];
  const prioritySlugs = new Set(priorities.map((q) => q.slug));
  const remaining = matching.filter((q) => !prioritySlugs.has(q.slug));
  useEffect(() => {
    const ctl = new AbortController();
    fetch("/api/elite/faq", { signal: ctl.signal, cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((payload: { items?: EliteFaqItem[]; visible?: boolean } | null) => {
        if (Array.isArray(payload?.items)) setItems(payload.items);
        if (typeof payload?.visible === "boolean") setVisible(payload.visible);
      }).catch(() => {});
    return () => ctl.abort();
  }, []);
  useEffect(() => {
    function openHash() {
      const current = window.location.hash;
      const match = items.find((item) => current === `#elite-faq-${item.slug}`);
      if (match) {
        setOpen(match.slug);
        setSearch("");
        setCategory("all");
        requestAnimationFrame(() => document.getElementById(`elite-faq-${match.slug}`)?.scrollIntoView({ block: "start" }));
      }
    }
    openHash();
    window.addEventListener("hashchange", openHash);
    return () => window.removeEventListener("hashchange", openHash);
  }, [items]);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((item) => item.isIntersecting)) {
        recordEvent("view");
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);
  useEffect(() => {
    if (!term) return;
    // No free-text queries are sent: they can contain visitors' personal data.
    const timeout = window.setTimeout(() => recordEvent(matching.length ? "search" : "search_empty"), 650);
    return () => window.clearTimeout(timeout);
  }, [term, matching.length]);

  async function share(item: EliteFaqItem) {
    const link = new URL(window.location.href);
    link.hash = `elite-faq-${item.slug}`;
    try {
      await navigator.clipboard.writeText(link.toString());
      setFeedback("Link copiado.");
    } catch {
      window.location.hash = link.hash;
      setFeedback("Link disponível na barra de endereço.");
    }
  }

  function list(questions: readonly EliteFaqItem[]) {
    return <div className="elite-faq-list">{questions.map((item) => {
      const id = `elite-faq-${item.slug}`;
      const expanded = open === item.slug;
      return (
        <article key={item.slug} id={id} className="elite-faq-item">
          <h4>
            <button id={`${id}-toggle`} type="button" aria-expanded={expanded} aria-controls={`${id}-answer`}
              onClick={() => {
                setOpen(expanded ? null : item.slug);
                if (!expanded) recordEvent("question", item.slug);
              }}>
              <span>{item.q}</span><span aria-hidden="true">{expanded ? "−" : "+"}</span>
            </button>
          </h4>
          <div id={`${id}-answer`} role="region" aria-labelledby={`${id}-toggle`} hidden={!expanded}>
            <p>{item.a}</p>
            <button type="button" className="elite-faq-share" aria-label={`Copiar link: ${item.q}`} onClick={() => void share(item)}>Copiar link</button>
          </div>
        </article>
      );
    })}</div>;
  }

  if (!visible) return null;
  return (
    <section id="elite-faq" ref={sectionRef} aria-labelledby="elite-faq-title" lang="pt-BR" dir="ltr">
      <div className="elite-faq-wrap">
        <header>
          <p className="elite-faq-eyebrow">Varejo Investidor | Research Elite</p>
          <h2 id="elite-faq-title">Perguntas frequentes</h2>
          <h3>Compreenda a operação antes de entrar no mercado.</h3>
          <p>Conheça o Canal Elite, a metodologia, o funcionamento dos sinais e como avaliar os riscos antes de decidir operar.</p>
          <ul className="elite-faq-tags" aria-label="Características do serviço">
            {["Desde 2018", "Mercados globais", "Ichimoku", "Envio pelo WhatsApp"].map((item) => <li key={item}>{item}</li>)}
          </ul>
        </header>
        <div className="elite-faq-controls">
          <label htmlFor="elite-faq-search">Buscar perguntas</label>
          <input id="elite-faq-search" type="search" value={search} maxLength={120} onChange={(event) => setSearch(event.target.value)} placeholder="Ex.: Stop Loss, acesso ou horário" />
          <nav aria-label="Categorias de perguntas" className="elite-faq-category-strip">
            <button type="button" aria-pressed={category === "all"} onClick={() => setCategory("all")}>Todas as perguntas</button>
            {eliteFaqCategories.map((item) => (
              <button key={item.id} type="button" aria-pressed={category === item.id} onClick={() => {
                setCategory(item.id);
                recordEvent("category", item.id);
              }}>
                <span aria-hidden="true">{item.mark} </span>{item.label}
              </button>
            ))}
          </nav>
          <p aria-live="polite">{matching.length} {matching.length === 1 ? "pergunta encontrada" : "perguntas encontradas"}</p>
        </div>
        <p className="sr-only" aria-live="polite">{feedback}</p>
        {priorities.length > 0 && <><h3 className="elite-faq-subhead">Perguntas prioritárias</h3>{list(priorities)}</>}
        {remaining.length > 0 && <><h3 className="elite-faq-subhead">{category === "all" ? "Mais perguntas" : eliteFaqCategories.find((item) => item.id === category)?.label}</h3>{list(remaining)}</>}
        {!matching.length && <p className="elite-faq-empty">Nenhuma pergunta encontrada. Tente outra palavra ou limpe o filtro.</p>}
        <div className="elite-faq-supporting">
          <div className="elite-faq-box">
            <h3>Entenda a estrutura de uma oportunidade operacional</h3>
            <p className="elite-faq-eyebrow">Exemplo hipotético · Não é um sinal ativo</p>
            <dl className="elite-faq-signal">
              <div><dt>Ativo</dt><dd>XAU/USD</dd></div>
              <div><dt>Direção</dt><dd>Compra (Buy)</dd></div>
              <div><dt>Entrada de referência</dt><dd>3.000,00</dd></div>
              <div><dt>Take Profit (objetivo)</dt><dd>3.030,00</dd></div>
              <div><dt>Stop Loss (limite planejado)</dt><dd>2.985,00</dd></div>
              <div><dt>Retorno/risco teórico</dt><dd>2:1 antes de custos</dd></div>
            </dl>
            <p>São 30 unidades de preço até o objetivo e 15 até o stop. Preço não é resultado em dinheiro: tamanho da posição, custos e execução mudam o resultado.</p>
          </div>
          <OperationalWindows />
        </div>
        <div className="elite-faq-box elite-faq-compare">
          <h3>Lobo gratuito ou Elite Harpia?</h3>
          <table>
            <caption className="sr-only">Comparação do Canal Lobo gratuito com o Elite Harpia</caption>
            <thead><tr><th scope="col">O que muda</th><th scope="col"><Image src={FORMATION_TRACK_UI.lobo.image} alt="" width={96} height={64} />Lobo</th><th scope="col"><Image src={FORMATION_TRACK_UI.harpia.image} alt="" width={96} height={64} />Elite Harpia</th></tr></thead>
            <tbody>
              <tr><th scope="row">Acesso</th><td>Gratuito</td><td>Assinatura</td></tr>
              <tr><th scope="row">Análise</th><td>Leitura e contexto selecionados</td><td>Análise operacional e sinais destinados a assinantes</td></tr>
              <tr><th scope="row">Educação</th><td>Introdução à metodologia</td><td>Conteúdos conforme a oferta contratada</td></tr>
            </tbody>
          </table>
        </div>
        <div className="elite-faq-box elite-faq-cta">
          <p className="elite-faq-eyebrow">Varejo Investidor | Elite Harpia</p>
          <h3>Você não precisa analisar todos os mercados sozinho.</h3>
          <p>Menos improviso. Mais conhecimento. Mais estrutura.</p>
          <div className="elite-faq-cta-links">
            <a href="#elite-packages" onClick={() => recordEvent("elite_click")}>Ver planos do Canal Elite</a>
            <a href={freeUrl} target="_blank" rel="noopener noreferrer" onClick={() => recordEvent("lobo_click")}>Conhecer o Canal Lobo gratuito</a>
            <a href={reportUrl} onClick={() => recordEvent("reports_click")}>Consultar relatórios históricos</a>
          </div>
        </div>
        <p className="elite-faq-risk">Operar envolve risco de perdas significativas ou totais. Resultados históricos não garantem desempenho futuro. Uma operação é uma decisão do investidor. A alavancagem amplia a exposição e pode ampliar perdas. O Stop Loss não garante execução no preço solicitado.</p>
      </div>
    </section>
  );
}
