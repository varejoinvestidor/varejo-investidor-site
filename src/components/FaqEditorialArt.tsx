import type { ReactNode } from "react";

type FaqArt = "formiga" | "lobo" | "elite" | "select" | "private" | "trio";

export function FaqEditorialHeading({ children, art }: { children: ReactNode; art: FaqArt }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="min-w-0 flex-1 basis-44">{children}</div>
      {/* Locally resized, transparent artwork: no runtime image transformation needed. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/banners/faq/${art}.webp`}
        alt=""
        width={144}
        height={96}
        loading="lazy"
        decoding="async"
        className="h-16 w-24 shrink-0 object-contain sm:h-24 sm:w-36"
      />
    </div>
  );
}
