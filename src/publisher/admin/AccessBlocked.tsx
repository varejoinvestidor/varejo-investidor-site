import Link from "next/link";
import { ADMIN_FUNCTION_LABEL, type AdminFunction } from "./access";

export function AccessBlocked({
  area,
  view,
  required,
  directionOnly,
}: {
  area: string;
  view: AdminFunction;
  required: AdminFunction;
  directionOnly?: boolean;
}) {
  return (
    <div className="mx-auto max-w-xl rounded-xl border border-gold/30 admin-panel px-6 py-8">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold">Acesso bloqueado</p>
      <h2 className="mt-3 font-serif text-3xl text-paper">{area}</h2>
      <p className="mt-4 text-sm leading-7 text-paper/70">
        {directionOnly
          ? "Esta área fica com a direção da equipe. Editor, afiliado, líder e sócio não abrem estes dados."
          : `A função ${ADMIN_FUNCTION_LABEL[view]} não abre esta área. O acesso começa em ${ADMIN_FUNCTION_LABEL[required]}.`}
      </p>
      <Link href="/admin" className="mt-6 inline-flex rounded border border-gold/40 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-gold">
        Voltar à visão geral
      </Link>
    </div>
  );
}
