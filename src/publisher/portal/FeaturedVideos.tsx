"use client";

import { useId, useState } from "react";
import { portalCopy } from "./copy";
import { resolvePlayback, type PortalVideo } from "./playback";

function track(kind: string, id: string, language: string) {
  const body = JSON.stringify({ kind, targetId: id, language, path: window.location.pathname });
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/artigos/media-event", new Blob([body], { type: "application/json" }));
    return;
  }
  void fetch("/api/artigos/media-event", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
}

function Card({ video, language, wide, gallery }: { video: PortalVideo; language: string; wide?: boolean; gallery?: boolean }) {
  const copy = portalCopy(language);
  const playback = resolvePlayback(video);
  const [playing, setPlaying] = useState(false);
  const ratio = video.format === "vertical" ? "aspect-[9/16] max-h-[70vh] w-full max-w-[320px]" : "aspect-video w-full";
  return (
    <article className={wide ? "min-w-0 flex-1" : "mx-auto w-full max-w-[320px] shrink-0"}>
      <div className={`relative overflow-hidden bg-black ${ratio}`}>
        {playing && playback.mode === "embed" ? (
          <iframe
            src={playback.src}
            title={video.title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : playing && playback.mode === "file" ? (
          <video src={playback.src} poster={playback.poster ?? undefined} controls autoPlay className="absolute inset-0 h-full w-full object-contain" />
        ) : (
          <button
            type="button"
            className="absolute inset-0"
            aria-label={copy.play}
            onClick={() => {
              track("play_click", video.id, language);
              if (playback.mode === "external") {
                window.open(playback.href, "_blank", "noopener,noreferrer");
                return;
              }
              setPlaying(true);
            }}
          >
            {playback.poster ? (
              <img src={playback.poster} alt="" loading={gallery ? "lazy" : undefined} decoding={gallery ? "async" : undefined} className="h-full w-full object-cover" />
            ) : (
              <span className="block h-full w-full bg-[#111]" />
            )}
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-[#0f8f56] text-lg text-white">▶</span>
            </span>
          </button>
        )}
      </div>
      <h3 className="mt-3 font-serif text-xl text-paper">{video.title}</h3>
      {video.description ? <p className="mt-2 text-sm leading-6 text-paper/70">{video.description}</p> : null}
      <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.14em] text-paper/45">
        {[video.category, video.duration_label ? `${copy.duration} ${video.duration_label}` : "", video.published_on, playback.mode !== "file" ? playback.platform : ""]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {playback.mode === "external" ? (
        <a href={playback.href} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-[#3dce8a]" data-vi-track={`artigos_video_external_${video.id}`}>
          {copy.watchOriginal}
        </a>
      ) : null}
    </article>
  );
}

const moreVideos: Record<string, string> = {"pt":"Mais vídeos","en":"More videos","es":"Más vídeos","fr":"Plus de vidéos","de":"Weitere Videos","it":"Altri video","hi":"और वीडियो","ar":"المزيد من الفيديوهات","fa":"ویدیوهای بیشتر","he":"סרטונים נוספים","tr":"Daha fazla video","ru":"Другие видео","id":"Video lainnya","vi":"Video khác","th":"วิดีโอเพิ่มเติม","tl":"Higit pang mga video","zh":"更多视频","ja":"その他の動画","ko":"더 많은 동영상","pl":"Więcej filmów","ur":"مزید ویڈیوز","bn":"আরও ভিডিও","uk":"Більше відео","ms":"Lebih banyak video"};

export function FeaturedVideos({ language, videos, gallery = [] }: { language: string; videos: PortalVideo[]; gallery?: PortalVideo[] }) {
  const copy = portalCopy(language);
  const galleryHeadingId = useId();
  const horizontal = videos.find((video) => video.format === "horizontal");
  const vertical = videos.find((video) => video.format === "vertical");
  if (!horizontal && !vertical && !gallery.length) return null;
  return (
    <section className="border-b border-white/10 px-5 py-12 md:px-8" data-portal-videos>
      <div className="mx-auto max-w-7xl">
        {horizontal || vertical ? <>
        <h2 className="font-serif text-3xl text-white">{copy.videosTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/65">{copy.videosText}</p>
        <div className={`mt-8 flex flex-col items-start gap-8 ${horizontal && vertical ? "lg:flex-row lg:items-start" : ""}`}>
          {horizontal ? <Card video={horizontal} language={language} wide /> : null}
          {vertical ? <Card video={vertical} language={language} /> : null}
        </div>
        </> : null}
        {gallery.length ? <section className={horizontal || vertical ? "mt-12" : ""} aria-labelledby={galleryHeadingId}>
          <h2 id={galleryHeadingId} className="font-serif text-3xl text-white">{moreVideos[language] ?? moreVideos.en}</h2>
          <div className="mt-6 grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((video) => <Card key={video.id} video={video} language={language} wide gallery />)}
          </div>
        </section> : null}
      </div>
    </section>
  );
}
