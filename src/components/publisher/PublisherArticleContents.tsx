import type { ArticleSection } from "../../publisher/public/TipTapArticleBody";

const LABELS: Record<string, string> = {
  pt: "Neste artigo", en: "In this article", es: "En este artículo", fr: "Dans cet article",
  de: "In diesem Artikel", it: "In questo articolo", ar: "في هذا المقال", fa: "در این مقاله",
  hi: "इस लेख में", ur: "اس مضمون میں", bn: "এই নিবন্ধে", tr: "Bu yazıda",
  ru: "В этой статье", id: "Dalam artikel ini", vi: "Trong bài viết này", th: "ในบทความนี้",
  tl: "Sa artikulong ito", zh: "本文目录", ja: "この記事の目次", ko: "이 글의 목차",
  pl: "W tym artykule", he: "במאמר זה",
};

export function PublisherArticleContents({
  sections, language, mobile = false,
}: { sections: ArticleSection[]; language: string; mobile?: boolean }) {
  if (sections.length < 2) return null;
  const label = LABELS[language] ?? LABELS.en;
  const links = (
    <ul className="vi-article-contents-list">
      {sections.map(({ id, text }) => <li key={id}><a href={`#${id}`}>{text}</a></li>)}
    </ul>
  );
  return mobile ? (
    <details className="vi-article-contents vi-article-contents--compact xl:hidden">
      <summary>{label}</summary>
      <nav aria-label={label}>{links}</nav>
    </details>
  ) : (
    <nav className="vi-article-contents" aria-label={label}>
      <p>{label}</p>
      {links}
    </nav>
  );
}
