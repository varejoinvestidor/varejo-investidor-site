"use client";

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
      <p className="admin-section-label">Função em visualização</p>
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
    </div>
  );
}
