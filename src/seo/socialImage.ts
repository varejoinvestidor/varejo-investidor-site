import { absoluteSiteUrl, SITE_NAME } from "../config/site";

const art = ["forex", "artigos", "educacao", "canais-whatsapp", "servicos", "select", "private"] as const;
type SocialKind = (typeof art)[number];
export function socialImage(kind: SocialKind | "site" = "site") {
  const filename = `compartilhar-${kind === "site" ? "varejo" : kind}-v1.jpg`;
  return {
    url: absoluteSiteUrl("/banners/artes/" + filename),
    width: 1200,
    height: 630,
    type: "image/jpeg",
  };
}


/** Keep OG and Twitter identical to the route's own public summary. */
export function socialImageForRoute(path: string) {
  const segment = path.split("/").filter(Boolean).at(-1);
  return socialImage(art.includes(segment as SocialKind) ? segment as SocialKind : "site");
}

/** Keep OG and Twitter identical to the route's own public summary. */
export function shareSummary(path: string, title: string, description: string) {
  const image = socialImageForRoute(path);
  return {
    title, description,
    openGraph: {
      title, description,
      url: absoluteSiteUrl(path),
      siteName: SITE_NAME,
      type: "website" as const,
      images: [image],
    },
    twitter: {
      card: "summary_large_image" as const,
      title, description,
      images: [image.url],
    },
  };
}
