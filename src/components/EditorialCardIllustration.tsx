import Image from "next/image";

const cardArt = (name: string) => [`/banners/cards/${name}.webp`, 360, 240] as const;

const illustrations = {
  formiga: ["/banners/faq/formiga.webp", 288, 192],
  lobo: ["/banners/faq/lobo.webp", 288, 192],
  allocation: cardArt("allocation"),
  institutions: cardArt("institutions"),
  analysis: cardArt("analysis"),
  legacy: cardArt("legacy"),
  conversation: cardArt("conversation"),
  study: cardArt("study"),
  strategy: cardArt("strategy"),
  "broker-forex": ["/banners/artes/corretora-forex-harpia-v1.webp", 600, 400],
  "broker-cripto": ["/banners/artes/corretora-cripto-harpia-v1.webp", 600, 400],
  "home-journey": ["/banners/artes/trio-retrato-v2.webp", 1120, 747],
  elite: ["/banners/artes/elite-harpia-v2-dark.webp", 1080, 720],
  select: ["/characters/lobo-xilo-home-select.webp", 1000, 667],
  packages: ["/banners/artes/harpia-retrato-v2.webp", 777, 880],
  whatsapp: ["/characters/lobo-xilo-research-duo.webp", 1000, 667],
} as const;

export type CardIllustration = keyof typeof illustrations;

export function EditorialCardIllustration({ name, compact = false }: { name: CardIllustration; compact?: boolean }) {
  const [src, width, height] = illustrations[name];
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt=""
      loading="lazy"
      unoptimized
      data-editorial-card-art={name}
      data-broker-art={name.startsWith("broker-") ? name.slice(7) : undefined}
      className={compact
        ? "mx-auto my-4 block h-auto max-h-[clamp(9rem,19vw,11rem)] w-full min-w-0 max-w-[19rem] object-contain"
        : "mx-auto my-5 block h-auto max-h-[clamp(11.5rem,22vw,14rem)] w-full min-w-0 max-w-[30rem] object-contain"}
    />
  );
}
