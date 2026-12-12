import type { InlineBannerData } from "./editorialBlocks";

export function InlineArticleBanner({ data }: { data: InlineBannerData }) {
  const external = data.href.startsWith("https:");
  const content = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={data.image} alt={data.alt} className="mx-auto block h-auto max-w-full rounded-sm" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
  );
  return (
    <figure className="mx-auto min-w-0 max-w-full overflow-hidden rounded-lg border border-line/20" data-publisher-inline-banner>
      {data.href
        ? <a href={data.href} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px]" {...(external ? { target: "_blank", rel: "noopener noreferrer sponsored" } : {})}>{content}</a>
        : content}
    </figure>
  );
}
