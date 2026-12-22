"use client";

import { useState } from "react";
import { parseYouTubeVideoId, youtubeEmbedSrc } from "../../publisher/editor/youtubeEmbed";
import { portalCopy } from "../../publisher/portal/copy";

export function YouTubeEmbedPlayer({
  videoId,
  language = "pt",
  className = "h-full w-full",
}: {
  videoId: string;
  language?: string;
  className?: string;
}) {
  const id = parseYouTubeVideoId(videoId);
  const [requestedId, setRequestedId] = useState<string | null>(null);
  const label = portalCopy(language).play + " · YouTube";
  if (!id) return null;

  return (
    <div className={`relative bg-black ${className}`}>
      {requestedId === id ? (
        <iframe
          title={label}
          src={youtubeEmbedSrc(id, { autoplay: true, mute: false })}
          className="h-full w-full"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => setRequestedId(id)} data-vi-track="artigos_video_play"
          className="grid h-full min-h-[120px] w-full place-items-center text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-white"
        >
          <span><span aria-hidden>▶ </span>{label}</span>
        </button>
      )}
    </div>
  );
}
