export type PublisherCatalogNoticeState =
  | { kind: "snapshot"; capturedAt: string }
  | { kind: "unavailable" };

const unavailableCopy = {
  pt: "Não foi possível carregar os artigos agora. Tente novamente em instantes.",
  en: "Articles could not be loaded right now. Please try again shortly.",
  es: "No se pudieron cargar los artículos ahora. Inténtalo de nuevo en unos instantes.",
  uk: "Зараз не вдалося завантажити статті. Спробуйте ще раз за кілька хвилин.",
  ms: "Artikel tidak dapat dimuatkan sekarang. Sila cuba lagi sebentar nanti.",
};

export function PublisherCatalogNotice({ notice, language }: { notice: PublisherCatalogNoticeState; language: string }) {
  // A verified snapshot still provides a usable catalog; only surface real unavailability.
  if (notice.kind === "snapshot") return null;

  const copy = unavailableCopy[language === "pt" || language === "es" || language === "uk" || language === "ms" ? language : "en"];
  return (
    <aside data-publisher-catalog-status={notice.kind} role="status" className="mx-auto w-full max-w-7xl px-5 py-4 md:px-8">
      <p className="border border-current px-4 py-3 text-sm leading-relaxed">{copy}</p>
    </aside>
  );
}
