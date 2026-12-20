"use client";

import { canAccessPartnershipRestricted, canEditArticle, canManageUsers, canPublish, ROLE_LABELS } from "../permissions";
import type { PublisherRole } from "../types";
import { useRouter } from "next/navigation";
import { ADMIN_FUNCTIONS, ADMIN_FUNCTION_LABEL, ADMIN_PREVIEW_COOKIE, type AdminFunction } from "./access";

export function AdminFunctionSwitch({ value }: { value: AdminFunction }) {
  const router = useRouter();

  function select(next: AdminFunction) {
    document.cookie = `${ADMIN_PREVIEW_COOKIE}=${next}; path=/; max-age=2592000; samesite=lax`;
    router.refresh();
  }

  return (
    <div className="px-3 pb-3">
      <p className="admin-section-label">Prévia comercial (simulação)</p>
      <p className="mt-1 text-xs text-paper/60">Equipe, Sócio, Líder e Afiliado só mudam o menu mostrado. Não alteram o papel real nem concedem acesso.</p>
      <div className="mt-2 grid grid-cols-2 gap-1">
        {ADMIN_FUNCTIONS.map((item) => {
          const active = item === value;
          return (
            <button
              key={item}
              type="button"
              onClick={() => select(item)}
              aria-pressed={active}
              className={`rounded border px-2 py-1.5 text-left text-[11px] font-bold uppercase tracking-[0.08em] ${
                active ? "border-gold/50 bg-gold/15 text-gold" : "border-line/15 text-paper/55 hover:border-gold/30 hover:text-paper"
              }`}
            >
              {ADMIN_FUNCTION_LABEL[item]}
            </button>
          );
        })}
      </div>
      <AdminAccessMatrix />
    </div>
  );
}

const registeredRoles: PublisherRole[] = ["admin", "editor", "reviewer", "author"];

function AdminAccessMatrix() {
  return (
    <details className="mt-3 text-xs text-paper/70">
      <summary className="cursor-pointer">Permissões reais do Publisher</summary>
      <div className="mt-1 space-y-2">
        <p>Resumo, não concessão de acesso. Ações sensíveis podem exigir confirmação adicional.</p>
        <dl>
          {registeredRoles.map((role) => {
            const editing = canEditArticle(role, "outra-pessoa", "autor")
              ? "Editar artigos"
              : canEditArticle(role, "autor", "autor") ? "Editar artigos próprios" : "Não edita artigos";
            const permissions = [
              editing,
              canPublish(role) ? "Publicar artigos" : "Não publica",
              canAccessPartnershipRestricted(role) ? "Exportar CSV Lastlink" : "Não exporta CSV Lastlink",
              ...(canManageUsers(role) ? ["Gerenciar usuários"] : []),
            ];
            return (
              <div key={role} className="mt-2">
                <dt className="font-semibold">{ROLE_LABELS[role]}</dt>
                <dd>{permissions.join(" · ")}</dd>
              </div>
            );
          })}
        </dl>
      </div>
    </details>
  );
}
