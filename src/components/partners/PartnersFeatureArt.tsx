import Image from "next/image";

const art = {
  ambition: {
    src: "/banners/partners/ambition-harpia-family.webp",
    width: 600,
    height: 750,
    className: "w-full max-w-[18rem] sm:max-w-[21rem] lg:max-w-[25rem]",
  },
  closing: {
    src: "/banners/partners/hero.webp",
    width: 720,
    height: 480,
    className: "w-full max-w-[32rem]",
  },
} as const;

export function PartnersFeatureArt({ scene }: { scene: keyof typeof art }) {
  const { className, ...image } = art[scene];
  return (
    <figure data-partners-feature-art={scene} className="m-0 flex min-w-0 items-center justify-center">
      <Image {...image} alt="" loading="lazy" unoptimized className={`block h-auto object-contain ${className}`} />
    </figure>
  );
}
