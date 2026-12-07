"use server";

import { revalidatePath } from "next/cache";
import { requireAdminPage } from "../../publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../publisher/supabase/service";
import { isSupportedLocale } from "../../i18n/locales";
import { isEliteFaqCategory } from "./catalog";

export async function saveEliteFaqQuestion(form: FormData) {
  const admin = await requireAdminPage();
  const text = (field: string) => String(form.get(field) ?? "").trim();
  const language = text("language");
  const slug = text("slug");
  const category = text("category");
  const question = text("question");
  const answer = text("answer");
  const status = text("status");
  const translationStatus = text("translationStatus");
  const editorial = form.get("editorial") === "on" ? "approved" : "review";
  const legal = form.get("legal") === "on" ? "approved" : "review";
  const position = Number(text("position"));
  const publishAtUtc = text("publishAt");
  const expected = text("expected");
  if (!/^[a-z0-9-]{1,120}$/.test(slug) || !isSupportedLocale(language) || !isEliteFaqCategory(category)) {
    throw new Error("Verifique o identificador, o idioma e a categoria.");
  }
  if (!question || question.length > 180 || !answer || Array.from(answer).length > 600 ||
    !Number.isInteger(position) || position < 1 || position > 5000) {
    throw new Error("Pergunta, resposta de até 600 caracteres e posição válida são obrigatórias.");
  }
  if ((status === "published" || translationStatus === "published") &&
    (editorial !== "approved" || legal !== "approved")) {
    throw new Error("Publicação requer revisões editorial e jurídica.");
  }
  if (publishAtUtc && (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(publishAtUtc) ||
    !Number.isFinite(Date.parse(publishAtUtc + ":00Z")))) {
    throw new Error("Informe uma data de publicação válida (UTC).");
  }
  if (expected && !Number.isFinite(Date.parse(expected))) throw new Error("Versão da pergunta inválida.");
  const db = createPublisherServiceClient();
  if (!db) throw new Error("Admin indisponível sem Supabase.");
  const result = await db.rpc("vi_save_elite_faq", {
    p: { slug, category: `elite-${category}`, language, question, answer, position, status, translationStatus, editorial, legal, expected,
      priority: form.get("priority") === "on", keywords: text("keywords").slice(0, 240),
      publishAt: publishAtUtc ? publishAtUtc + ":00Z" : "" },
    actor_email: admin.email,
  });
  if (result.error) throw new Error("A pergunta não foi salva. Verifique a configuração do módulo e se outra edição foi salva.");
  revalidatePath("/admin/relatorio-elite/faq");
}
