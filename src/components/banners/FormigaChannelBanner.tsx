"use client";

import { getFormigaChannelUrl } from "../../data/whatsappChannels";
import { CHANNEL_SPLIT_BANNER_MEDIA } from "../../data/institutionalLevelPages/types";
import { articleBannerAlt } from "../../publisher/data/articleBannerPresets";
import { formigaChannelBannerCopy } from "./channelBannerCopy";
import { ChannelSplitBannerA } from "./ChannelSplitBannerA";

const FORMIGA_FALLBACK = "https://whatsapp.com/channel/0029Va9J7SAAO7R8cN76Ib13";

import type { ChannelBannerImageDisplay } from "./channelBannerDisplay";

type Props = {
  language?: string;
  href?: string;
  className?: string;
  display?: ChannelBannerImageDisplay;
};

/** Modelo A · Canal Formiga. */
export function FormigaChannelBanner({ language = "pt", href: hrefProp, className = "", display }: Props) {
  const copy = formigaChannelBannerCopy(language);
  const href = hrefProp?.trim() || getFormigaChannelUrl(language, FORMIGA_FALLBACK);
  const media = CHANNEL_SPLIT_BANNER_MEDIA.formiga;

  return (
    <ChannelSplitBannerA
      image={media.hero}
      imageAlt={articleBannerAlt(language, "formiga")}
      eyebrow={copy.eyebrow}
      title={copy.title}
      subtitle={copy.subtitle}
      cta={copy.cta + (language.toLowerCase().split("-")[0] !== "en" && href === getFormigaChannelUrl("en", "") ? " (EN)" : "")}
      href={href}
      language={language}
      trackEvent="canal_formiga_banner_click"
      accent="rise"
      imageStyle="scene"
      imageObjectPosition="center 42%"
      imageScale={1}
      className={className}
      {...display}
    />
  );
}
