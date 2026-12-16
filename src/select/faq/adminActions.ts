"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { SELECT_PUBLIC_FAQ_TAG } from "../../faq/public-cache-policy";
import { requireStaffPage } from "../../publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../publisher/supabase/service";
import { SELECT_FAQ_PRODUCT } from "./catalog";

function dbOrThrow() {
  const client = createPublisherServiceClient();
  if (!client) throw new Error("Serviço administrativo indisponível.");
  return client;
}

export async function saveSelectFaqQuestion(formData: FormData) {
  const profile = await requireStaffPage();
  const id = String(formData.get("id") || "");
  const question = String(formData.get("question") || "").trim();
  const answer = String(formData.get("answer") || "").trim();
  const category = String(formData.get("category") || "");
  const status = String(formData.get("status") || "draft");
  const editorial = String(formData.get("editorial_status") || "draft");
  const priority = formData.get("priority") === "on";
  const keywords = String(formData.get("keywords") || "").slice(0, 240);
  const publishAt = String(formData.get("publish_at") || "");
  if (!id || !question || answer.length < 1 || answer.length > 600) throw new Error("A resposta deve ter entre 1 e 600 caracteres.");
  const db = dbOrThrow();
  const previous = await db.from("institutional_faq_question_translations").select("question, answer").eq("question_id", id).eq("language", "pt").maybeSingle();
  const changed = previous.data && (previous.data.question !== question || previous.data.answer !== answer);
  await db.from("institutional_faq_questions").update({
    category_id: category,
    priority,
    status,
    editorial_status: editorial,
    keywords,
    publish_at: publishAt || null,
    updated_at: new Date().toISOString(),
    updated_by: profile.email,
    published_at: status === "published" ? new Date().toISOString() : null,
  }).eq("id", id).eq("product", SELECT_FAQ_PRODUCT);
  await db.from("institutional_faq_question_translations").upsert({
    question_id: id,
    language: "pt",
    question,
    answer,
    status,
    needs_review: false,
    updated_at: new Date().toISOString(),
  });
  if (changed) await db.from("institutional_faq_question_translations").update({ needs_review: true }).eq("question_id", id).neq("language", "pt");
  await db.from("institutional_faq_history").insert({ question_id: id, language: "pt", actor: profile.email, snapshot: { question, answer, status, editorial } });
  await db.from("institutional_faq_audit_logs").insert({ product: SELECT_FAQ_PRODUCT, action: "save_question", actor: profile.email, detail: { id, status } });
  revalidateTag(SELECT_PUBLIC_FAQ_TAG);
  revalidatePath("/admin/select/perguntas");
  revalidatePath("/select");
}
