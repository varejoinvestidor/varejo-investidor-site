import { absoluteSiteUrl, SITE_NAME } from "../config/site";

export function socialImage(kind: "site" | "forex" = "site") {
  const filename = kind === "forex" ? "compartilhar-forex-v1.jpg" : "compartilhar-varejo-v1.jpg";
  return {
    url: absoluteSiteUrl("/banners/artes/" + filename),
    width: 1200,
    height: 630,
    type: "image/jpeg",
  };
}


/** Keep OG and Twitter identical to the route's own public summary. */
export function shareSummary(path: string, title: string, description: string) {
  const image = socialImage();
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
