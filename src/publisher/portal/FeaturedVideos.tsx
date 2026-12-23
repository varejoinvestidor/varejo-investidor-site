"use client";

import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { portalCopy } from "./copy";
import type { FeedPlaybackPolicy } from "./feed";
import { portalFeedCopy } from "./feedCopy";
import { resolvePlayback, type PortalVideo } from "./playback";

export type ActivePortalVideo = { key: string; automatic: boolean } | null;
export type PortalPlaybackControls = {
  automatic: boolean;
  policy: FeedPlaybackPolicy;
  mediaConsent: boolean;
  active: ActivePortalVideo;
  setActive: Dispatch<SetStateAction<ActivePortalVideo>>;
};

function Card({ video, language, wide, gallery, controls }: { video: PortalVideo; language: string; wide?: boolean; gallery?: boolean; controls: PortalPlaybackControls }) {
  const copy = portalCopy(language);
  const playback = resolvePlayback(video);
  const key = useId();
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(true);
  const { automatic, mediaConsent, active, setActive, policy } = controls;
  const playing = active?.key === key && policy.externalPlayers;
  const playingAutomatically = playing && active?.automatic;
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReduceMotion(motion.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateMotion();
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    motion.addEventListener("change", updateMotion);
    const observer = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([entry]) => {
      setVisible(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.55));
      if (!entry?.isIntersecting || entry.intersectionRatio < 0.1) {
        setActive(previous => previous?.key === key ? null : previous);
      }
    }, { threshold: [0, 0.1, 0.55] }) : null;
    observer?.observe(element);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
      motion.removeEventListener("change", updateMotion);
      setActive(previous => previous?.key === key ? null : previous);
    };
  }, [key, setActive]);
  useEffect(() => {
    if (!pageVisible || !policy.externalPlayers || (playingAutomatically && (!policy.autoplay || !automatic || !mediaConsent || reduceMotion))) {
      setActive(previous => previous?.key === key ? null : previous);
      return;
    }
    if (visible && policy.autoplay && policy.externalPlayers && automatic && mediaConsent && !reduceMotion && playback.mode !== "external") {
      setActive(previous => previous ?? { key, automatic: true });
    }
  }, [visible, pageVisible, automatic, mediaConsent, policy.autoplay, policy.externalPlayers, reduceMotion, playback.mode, key, active, playingAutomatically, setActive]);
  let embedSrc = playback.mode === "embed" ? playback.src : "";
  if (playingAutomatically && embedSrc) {
    const url = new URL(embedSrc);
    url.searchParams.set("autoplay", "1");
    url.searchParams.set("mute", "1");
    url.searchParams.set("muted", "1");
    url.searchParams.set("playsinline", "1");
    embedSrc = url.toString();
  }
  // No third-party poster requests before the reader chooses playback.
  const poster = playback.poster?.startsWith("/") && !playback.poster.startsWith("//") &&
    !playback.poster.includes("\\") ? playback.poster : null;
  const ratio = video.format === "vertical" ? "aspect-[9/16] portal-video-frame--short" : "aspect-video w-full";
  return (
    <article className={wide ? "portal-video-layout portal-video-layout--long" : "portal-video-layout portal-video-layout--short"}>
      <div ref={container} className={`relative overflow-hidden bg-black ${ratio}`} data-portal-video-playing={playing ? "true" : "false"}>
        {playing && playback.mode === "embed" ? (
          <iframe
            src={embedSrc}
            title={video.title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : playing && playback.mode === "file" ? (
          <video src={playback.src} poster={playback.poster ?? undefined} controls autoPlay muted={Boolean(playingAutomatically)} playsInline preload="none" className="absolute inset-0 h-full w-full object-contain" />
        ) : (
          <button
            type="button"
            className="absolute inset-0"
            data-vi-track="artigos_video_play"
            aria-label={playback.mode === "file" ? copy.play : copy.play + " · " + playback.platform}
            onClick={() => {
              if (playback.mode === "external" || !policy.externalPlayers) {
                window.open(video.source_url, "_blank", "noopener,noreferrer");
                return;
              }
              setActive({ key, automatic: false });
            }}
          >
            {poster ? (
              <img src={poster} alt="" loading={gallery ? "lazy" : undefined} decoding={gallery ? "async" : undefined} className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-start justify-center bg-[#111] px-5 pt-4"><span className="line-clamp-3 text-center text-sm font-semibold text-white">{video.title}</span></span>
            )}
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-[#0f8f56] text-lg text-white">▶</span>
            </span>
            {playback.mode !== "file" ? <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 text-xs text-white">{playback.platform}</span> : null}
          </button>
        )}
      </div>
      <div className="portal-video-copy min-w-0"><h3 className="font-serif text-xl text-paper">{video.title}</h3>
      {video.description ? <p className="mt-2 text-sm leading-6 text-paper/70">{video.description}</p> : null}
      <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-paper/45">
        {[video.category, video.duration_label ? `${copy.duration} ${video.duration_label}` : "", video.published_on, playback.mode !== "file" ? playback.platform : ""]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {playback.mode === "external" ? (
        <a href={playback.href} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-[#3dce8a]" data-vi-track="artigos_video_external">
          {copy.watchOriginal}
        </a>
      ) : null}
      </div>
    </article>
  );
}

export function PortalFeedVideoCard({ video, language, pinned, controls }: {
  video: PortalVideo; language: string; pinned: boolean; controls: PortalPlaybackControls;
}) {
  const copy = portalFeedCopy(language);
  const long = video.format === "horizontal";
  return (
    <div className="portal-feed-video-card min-w-0 border border-gold/[0.14] bg-paper/[0.02] p-3"
      data-portal-videos data-portal-video-in-feed data-portal-video-format={video.format} data-portal-video-pinned={pinned ? "true" : "false"}>
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gold">{long ? copy.longVideo : copy.shortVideo}</p>
      <Card video={video} language={language} controls={controls} wide={long} gallery />
    </div>
  );
}
