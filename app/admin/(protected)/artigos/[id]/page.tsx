import { notFound } from "next/navigation";
import { PublishedExampleCorrections } from "../../../../../src/publisher/editor/PublishedExampleCorrections";
import { BulkTranslationPreview } from "../../../../../src/publisher/editor/BulkTranslationPreview";
import { canPublish } from "../../../../../src/publisher/permissions";
import { getArticle } from "../../../../../src/publisher/articles/actions";
import { ArticleEditorWorkspace } from "../../../../../src/publisher/editor/ArticleEditorWorkspace";
import { getPublisherPageSession } from "../../../../../src/publisher/supabase/server";
import { listCategories, listTags } from "../../../../../src/publisher/taxonomy/actions";

type Props = {
  params: { id: string };
};

export default async function AdminEditArticlePage({ params }: Props) {
  const [articleResult, categoriesRes, tagsRes, session] = await Promise.all([
    getArticle(params.id),
    listCategories(),
    listTags(),
    getPublisherPageSession(),
  ]);

  if (!articleResult.ok || !articleResult.data) {
    if (articleResult.ok === false && articleResult.error === "Artigo não encontrado.") notFound();
    return <p className="text-fall">{articleResult.ok ? "Erro" : articleResult.error}</p>;
  }

  const data = articleResult.data;

  if (!session.profile) notFound();

  const categories = categoriesRes.ok ? categoriesRes.data : [];
  const tags = tagsRes.ok ? tagsRes.data : [];

  return <>
    {data.language === "pt" && data.status === "published" && data.cover_image && canPublish(session.profile.role) && ["preview", "write"].includes(process.env.PUBLISHER_BULK_TRANSLATION_MODE ?? "")
      ? <BulkTranslationPreview sourceId={data.id} writesEnabled={process.env.PUBLISHER_BULK_TRANSLATION_MODE === "write"} /> : null}
    {data.language === "pt" && data.status === "published" && data.translation_group_id && canPublish(session.profile.role) &&
      ["preview", "write"].includes(process.env.PUBLISHER_EXAMPLE_CORRECTION_MODE ?? "")
      ? <PublishedExampleCorrections sourceId={data.id} writable={process.env.PUBLISHER_EXAMPLE_CORRECTION_MODE === "write"} /> : null}
    <ArticleEditorWorkspace initial={data} categories={categories} tags={tags} profile={session.profile} />
  </>;
}

export const maxDuration = 60;
