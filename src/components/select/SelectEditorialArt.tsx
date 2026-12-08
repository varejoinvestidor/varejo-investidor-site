import Image from "next/image";

const selectArt = (name: string) => [`/banners/select-cards/${name}.webp`, 440, 294] as const;
const sharedArt = (name: string) => [`/banners/cards/${name}.webp`, 360, 240] as const;

const assets = {
  elite: selectArt("elite"),
  select: selectArt("select"),
  simulator: selectArt("simulator"),
  forex: selectArt("forex"),
  stocks: selectArt("stocks"),
  crypto: selectArt("crypto"),
  protection: sharedArt("strategy"),
  income: sharedArt("analysis"),
  growth: sharedArt("institutions"),
  opportunity: sharedArt("allocation"),
  fees: sharedArt("conversation"),
  objectives: sharedArt("legacy"),
  documents: sharedArt("study"),
} as const;

export type SelectArtKind = keyof typeof assets;

const sizes = {
  feature: "h-[clamp(8rem,19vw,12rem)] max-w-[27.5rem]",
  card: "h-[clamp(6.25rem,12vw,9rem)] max-w-[20rem]",
  tile: "h-20 max-w-[9rem] md:h-24",
} as const;

export function SelectEditorialArt({ kind, size = "card" }: { kind: SelectArtKind; size?: keyof typeof sizes }) {
  const [src, width, height] = assets[kind];
  return (
    <Image
      unoptimized loading="lazy" alt="" width={width} height={height} src={src}
      className={`mx-auto block min-w-0 w-full object-contain ${sizes[size]}`}
      data-select-editorial-art={kind}
    />
  );
}
