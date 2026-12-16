"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAdminWorkspaceSession } from "../../../src/publisher/admin/AdminShell";
import { adminWorkspaces, ADMIN_QUICK_TASKS } from "../../../src/publisher/admin/workspace";
import { searchAdminDestinations } from "../../../src/publisher/admin/workspaceSearch";
import { AdminIcon, adminAreaIcon, adminRouteIcon } from "../../../src/publisher/admin/AdminIcon";
import { ADMIN_FUNCTION_LABEL } from "../../../src/publisher/admin/access";

export default function AdminOverviewPage() {
  const { profile, view } = useAdminWorkspaceSession();
  const workspaces = adminWorkspaces(profile.role, view);
  const available = new Set(workspaces.flatMap(({ items }) => items.map(({ href }) => href)));
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const searching = !!(query.trim() || scope);
  const results = searching ? searchAdminDestinations(profile.role, view, query, scope) : [];
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      const target = event.target;
      if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === "k" &&
          !(target instanceof HTMLElement && target.closest("dialog[open]"))) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);
  const tasks = ADMIN_QUICK_TASKS.filter(({ href }) => available.has(href)).slice(0, 4);

  return (
    <div className="admin-workspace-overview mx-auto max-w-6xl space-y-7">
      <section className="admin-panel admin-workspace-intro" aria-labelledby="admin-overview-heading">
        <div>
          <p className="admin-section-label">Varejo Investidor</p>
          <h1 id="admin-overview-heading" className="mt-2 font-serif text-3xl tracking-tight text-paper">Visão geral</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/70">
            Encontre as tarefas do dia e abra cada área para editar conteúdo ou consultar seus resultados.
          </p>
          <dl className="admin-overview-stats">
            <div><dt>Áreas disponíveis</dt><dd>{workspaces.length}</dd></div>
            <div><dt>Funções disponíveis</dt><dd>{available.size}</dd></div>
          </dl>
          {view && view !== "equipe" ? <p className="mt-3 text-sm font-semibold text-gold">Prévia para {ADMIN_FUNCTION_LABEL[view]}</p> : null}
        </div>
        {tasks.length ? (
          <div>
            <h2 className="mb-2 text-sm font-semibold text-paper">Acesso rápido</h2>
            <ul className="admin-workspace-tasks">
              {tasks.map(({ href, label }, index) => (
                <li key={href}><Link href={href} prefetch={false} className={index === 0 && href.endsWith("/novo") ? "admin-workspace-primary" : ""}><AdminIcon name={adminRouteIcon(href)} /><span>{label}</span></Link></li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <section className="admin-panel admin-overview-finder" aria-labelledby="admin-finder-heading">
        <div className="admin-overview-finder-head">
          <div>
            <h2 id="admin-finder-heading" className="admin-icon-label font-serif text-2xl text-paper"><AdminIcon name="search" /><span>Encontre uma função</span></h2>
            <p id="admin-finder-help" className="mt-1 text-sm text-paper/70">
              Busque por nome ou filtre por área. Só aparecem funções disponíveis no seu perfil.
            </p>
          </div>
          <kbd aria-hidden="true">Alt + K</kbd>
        </div>
        <form role="search" className="admin-overview-finder-fields" onSubmit={(event) => event.preventDefault()}>
          <label>
            <span>Buscar função</span>
            <input ref={searchRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Escape") setQuery(""); }}
              placeholder="Ex.: novo artigo, relatórios, WhatsApp"
              aria-describedby="admin-finder-help" aria-keyshortcuts="Alt+K" className="admin-control" maxLength={120} />
          </label>
          <label>
            <span>Filtrar por área</span>
            <select value={scope} onChange={(event) => setScope(event.target.value)} className="admin-control">
              <option value="">Todas as áreas</option>
              {workspaces.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
            </select>
          </label>
          {searching ? <button type="button" className="admin-overview-clear" onClick={() => { setQuery(""); setScope(""); searchRef.current?.focus(); }}>Limpar filtros</button> : null}
        </form>
        {searching ? <>
          <p className="admin-overview-results-note" role="status">
            {results.length === 1 ? "1 função encontrada" : `${results.length} funções encontradas`}
          </p>
          {results.length ? (
            <ul className="admin-overview-results">
              {results.map(({ href, label, group }) => (
                <li key={href}><Link href={href} prefetch={false}><AdminIcon name={adminRouteIcon(href)} /><span className="admin-overview-result-text"><strong>{label}</strong><small>{group}</small></span></Link></li>
              ))}
            </ul>
          ) : <p className="admin-overview-empty">Nenhuma função corresponde aos filtros. Tente outro nome ou selecione todas as áreas.</p>}
        </> : null}
      </section>

      {!searching ? <section aria-labelledby="admin-areas-heading">
        <h2 id="admin-areas-heading" className="font-serif text-2xl text-paper">Áreas de trabalho</h2>
        <p className="mb-4 mt-1 text-sm text-paper/60">Selecione uma área para ver todas as funções disponíveis para o seu perfil.</p>
        <div className="admin-workspace-grid">
          {workspaces.map(({ id, label, description, items }) => (
            <details key={id} className="admin-panel admin-workspace-card">
              <summary>
                <span className="admin-icon-label"><AdminIcon name={adminAreaIcon(id)} /><span><strong>{label}</strong><span className="admin-workspace-description">{description}</span><span className="admin-overview-area-count">{items.length} {items.length === 1 ? "função" : "funções"}</span></span></span>
              </summary>
              <ul>
                {items.map((item) => <li key={item.href}><Link href={item.href} prefetch={false}><AdminIcon name={adminRouteIcon(item.href)} /><span>{item.label}</span></Link></li>)}
              </ul>
            </details>
          ))}
        </div>
      </section> : null}
    </div>
  );
}
