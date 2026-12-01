import Image from "next/image";

export function GlobalAmbitionFigure({ label }: { label: string }) {
  return (
    <figure className="m-0 min-w-0">
      <Image
        src="/partners-global-ambition.webp"
        alt={label}
        width={1162}
        height={1353}
        sizes="(max-width: 1023px) 90vw, 480px"
        className="mx-auto block h-auto max-h-[560px] w-full max-w-[480px] object-contain"
      />
    </figure>
  );
}
