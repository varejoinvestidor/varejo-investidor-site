import { absoluteSiteUrl } from "../config/site";

export function socialImage(kind: "site" | "forex" = "site") {
  const filename = kind === "forex" ? "compartilhar-forex-v1.jpg" : "compartilhar-varejo-v1.jpg";
  return {
    url: absoluteSiteUrl("/banners/artes/" + filename),
    width: 1200,
    height: 630,
    type: "image/jpeg",
  };
}
