"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { PRIVATE_PUBLIC_FAQ_TAG } from "../../faq/public-cache-policy";
import { requireStaffPage } from "../../publisher/admin/requireAdminPage";
import { createPublisherServiceClient } from "../../publisher/supabase/service";
import { PRIVATE_FAQ_PRODUCT } from "./catalog";

function clientOrThrow() {
  const client = createPublisherServiceClient();
  if (!client) throw new Error("Serviço administrativo indisponível.");
  return client;
}

async function audit(action: string, actor: string, detail: Record<string, unknown>) {
  await clientOrThrow().from("institutional_faq_audit_logs").insert({ product: PRIVATE_FAQ_PRODUCT, action, actor, detail });
}

export async function savePrivateFaqQuestion(formData: FormData) {
  const profile = await requireStaffPage();
  const id = String(formData.get("id") || "");
  const language = String(formData.get("language") || "pt");
  const question = String(formData.get("question") || "").trim();
  const answer = String(formData.get("answer") || "").trim();
  const category = String(formData.get("category") || "");
  const status = String(formData.get("status") || "draft");
  const editorial = String(formData.get("editorial_status") || "draft");
  const priority = formData.get("priority") === "on";
  const keywords = String(formData.get("keywords") || "").slice(0, 240);
  const publishAt = String(formData.get("publish_at") || "");
  if (!id || !question || answer.length < 1 || answer.length > 600) {
    throw new Error("A resposta deve ter entre 1 e 600 caracteres.");
  }
  const db = clientOrThrow();
  const previous = await db.from("institutional_faq_question_translations").select("question, answer").eq("question_id", id).eq("language", language).maybeSingle();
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
  }).eq("id", id).eq("product", PRIVATE_FAQ_PRODUCT);
  await db.from("institutional_faq_question_translations").upsert({
    question_id: id,
    language,
    question,
    answer,
    status,
    needs_review: false,
    updated_at: new Date().toISOString(),
  });
  if (changed && language === "pt") {
    await db.from("institutional_faq_question_translations").update({ needs_review: true }).eq("question_id", id).neq("language", "pt");
  }
  await db.from("institutional_faq_history").insert({
    question_id: id,
    language,
    actor: profile.email,
    snapshot: { question, answer, status, editorial },
  });
  await audit("save_question", profile.email, { id, language, status });
  revalidateTag(PRIVATE_PUBLIC_FAQ_TAG);
  revalidatePath("/admin/private/perguntas");
  revalidatePath("/private");
}

export async function setPrivateFaqStatus(formData: FormData) {
  const profile = await requireStaffPage();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "");
  const allowed = ["draft", "editorial_review", "legal_review", "approved", "published", "disabled", "archived"];
  if (!id || !allowed.includes(status)) return;
  const db = clientOrThrow();
  await db.from("institutional_faq_questions").update({
    status,
    editorial_status: status,
    updated_at: new Date().toISOString(),
    updated_by: profile.email,
    published_at: status === "published" ? new Date().toISOString() : null,
  }).eq("id", id).eq("product", PRIVATE_FAQ_PRODUCT);
  await db.from("institutional_faq_question_translations").update({ status }).eq("question_id", id);
  await audit("set_status", profile.email, { id, status });
  revalidateTag(PRIVATE_PUBLIC_FAQ_TAG);
  revalidatePath("/admin/private/perguntas");
}

export async function savePrivateFaqCategory(formData: FormData) {
  const profile = await requireStaffPage();
  const id = String(formData.get("id") || "");
  const language = String(formData.get("language") || "pt");
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const active = formData.get("active") === "on";
  if (!id || !name) return;
  const db = clientOrThrow();
  await db.from("institutional_faq_categories").update({ active }).eq("id", id).eq("product", PRIVATE_FAQ_PRODUCT);
  await db.from("institutional_faq_category_translations").upsert({ category_id: id, language, name, description });
  await audit("save_category", profile.email, { id, language });
  revalidatePath("/admin/private/categorias");
}
