export type PublisherCatalogNoticeState =
  | { kind: "snapshot"; capturedAt: string }
  | { kind: "archive" | "unavailable" };

const noticeCopy = {
  pt: {
    snapshot: "Você está vendo a última versão confirmada do catálogo, de",
    archive: "O catálogo ao vivo está temporariamente indisponível. Estes artigos fazem parte do arquivo editorial.",
    unavailable: "Não foi possível carregar os artigos agora. Tente novamente em instantes.",
  },
  en: {
    snapshot: "You are viewing the last verified version of the catalog, from",
    archive: "The live catalog is temporarily unavailable. These articles are from the editorial archive.",
    unavailable: "Articles could not be loaded right now. Please try again shortly.",
  },
  es: {
    snapshot: "Estás viendo la última versión confirmada del catálogo, del",
    archive: "El catálogo en directo no está disponible temporalmente. Estos artículos pertenecen al archivo editorial.",
    unavailable: "No se pudieron cargar los artículos ahora. Inténtalo de nuevo en unos instantes.",
  },
};

export function PublisherCatalogNotice({ notice, language }: { notice: PublisherCatalogNoticeState; language: string }) {
  const copy = noticeCopy[language === "pt" || language === "es" ? language : "en"];
  return (
    <aside data-publisher-catalog-status={notice.kind} role="status" className="mx-auto w-full max-w-7xl px-5 py-4 md:px-8">
      <p className="border border-current px-4 py-3 text-sm leading-relaxed">
        {copy[notice.kind]}
        {notice.kind === "snapshot" && (
          <>{" "}<time dateTime={notice.capturedAt}>{new Intl.DateTimeFormat(language, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(notice.capturedAt))} UTC</time>.</>
        )}
      </p>
    </aside>
  );
}
