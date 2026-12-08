"use client";

import Link from "next/link";
import { useAdminWorkspaceSession } from "../../../src/publisher/admin/AdminShell";
import { adminWorkspaces, ADMIN_QUICK_TASKS } from "../../../src/publisher/admin/workspace";
import { ADMIN_FUNCTION_LABEL } from "../../../src/publisher/admin/access";

export default function AdminOverviewPage() {
  const { profile, view } = useAdminWorkspaceSession();
  const workspaces = adminWorkspaces(profile.role, view);
  const available = new Set(workspaces.flatMap(({ items }) => items.map(({ href }) => href)));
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
          {view && view !== "equipe" ? <p className="mt-2 text-sm font-semibold text-gold">Prévia para {ADMIN_FUNCTION_LABEL[view]}</p> : null}
        </div>
        {tasks.length ? (
          <div>
            <h2 className="mb-2 text-sm font-semibold text-paper">Acesso rápido</h2>
            <ul className="admin-workspace-tasks">
              {tasks.map(({ href, label }, index) => (
                <li key={href}><Link href={href} prefetch={false} className={index === 0 && href.endsWith("/novo") ? "admin-workspace-primary" : ""}>{label}</Link></li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="admin-areas-heading">
        <h2 id="admin-areas-heading" className="font-serif text-2xl text-paper">Áreas de trabalho</h2>
        <p className="mb-4 mt-1 text-sm text-paper/60">Selecione uma área para ver todas as funções disponíveis para o seu perfil.</p>
        <div className="admin-workspace-grid">
          {workspaces.map(({ id, label, description, items }) => (
            <details key={id} className="admin-panel admin-workspace-card">
              <summary>
                <span><strong>{label}</strong><span className="admin-workspace-description">{description}</span></span>
              </summary>
              <ul>
                {items.map((item) => <li key={item.href}><Link href={item.href} prefetch={false}>{item.label}</Link></li>)}
              </ul>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
