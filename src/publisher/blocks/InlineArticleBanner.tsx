import { inlineBannerPresetInfo, resolveInlineBanner } from "../data/inlineBannerPresets";
import type { InlineBannerData } from "./editorialBlocks";

export function InlineArticleBanner({ data, language = "pt", preview = false }: {
  data: InlineBannerData;
  language?: string;
  preview?: boolean;
}) {
  const resolved = resolveInlineBanner(data, language);
  const info = data.preset ? inlineBannerPresetInfo(data.preset, language) : null;
  const external = resolved.href.startsWith("https:");
  const content = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolved.image}
        alt={resolved.alt}
        width={info ? 1080 : undefined}
        height={info ? 720 : undefined}
        className="!m-0 block h-auto w-full max-w-full object-contain"
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
      />
      {info && resolved.href ? (
        <span className="flex min-h-[44px] items-center justify-between gap-3 border-t border-line/20 px-3 py-2 text-sm font-semibold leading-snug text-paper [overflow-wrap:anywhere]">
          <span>{info.label}</span><span aria-hidden="true">↗</span>
        </span>
      ) : null}
    </>
  );
  return (
    <figure className={`!mx-auto min-w-0 max-w-full overflow-hidden rounded-lg border border-line/20 bg-paper/[0.04] ${data.scale === 75 ? "w-full sm:w-3/4" : "w-full"}`} data-publisher-inline-banner>
      {resolved.href && !preview
        ? <a href={resolved.href} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-current" {...(external ? { target: "_blank", rel: info ? "noopener noreferrer" : "noopener noreferrer sponsored" } : {})}>{content}</a>
        : content}
    </figure>
  );
}
