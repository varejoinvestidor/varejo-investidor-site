"use client";

import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { portalCopy } from "./copy";
import { resolvePlayback, type PortalVideo } from "./playback";

export type ActivePortalVideo = { key: string; automatic: boolean } | null;
export type PortalPlaybackControls = {
  automatic: boolean;
  setAutomatic: Dispatch<SetStateAction<boolean>>;
  active: ActivePortalVideo;
  setActive: Dispatch<SetStateAction<ActivePortalVideo>>;
};

const autoPlaybackLabels: Record<string, string> = {
  pt: "Reproduzir vídeos automaticamente ao rolar (sem som; carrega o player externo)",
  en: "Play videos automatically while scrolling (muted; loads the external player)",
  es: "Reproducir vídeos al desplazarse (sin sonido; carga el reproductor externo)",
  fr: "Lire automatiquement au défilement (sans son ; charge le lecteur externe)",
  de: "Videos beim Scrollen abspielen (stumm; lädt den externen Player)",
  it: "Riproduci video durante lo scorrimento (senza audio; carica il player esterno)",
  ar: "تشغيل الفيديو أثناء التمرير (صامت؛ يحمّل مشغّلًا خارجيًا)",
  fa: "پخش خودکار ویدیو هنگام پیمایش (بی‌صدا؛ پخش‌کننده خارجی بارگیری می‌شود)",
  hi: "स्क्रॉल करते समय वीडियो चलाएं (बिना आवाज़; बाहरी प्लेयर लोड होगा)",
  ur: "اسکرول کرتے ہوئے ویڈیو چلائیں (بغیر آواز؛ بیرونی پلیئر لوڈ ہوگا)",
  bn: "স্ক্রল করার সময় ভিডিও চালান (নিঃশব্দে; বাহ্যিক প্লেয়ার লোড হবে)",
  tr: "Kaydırırken videoları oynat (sessiz; harici oynatıcı yüklenir)",
  ru: "Воспроизводить видео при прокрутке (без звука; загружается внешний плеер)",
  id: "Putar video saat menggulir (tanpa suara; memuat pemutar eksternal)",
  vi: "Phát video khi cuộn (tắt tiếng; tải trình phát bên ngoài)",
  th: "เล่นวิดีโอเมื่อเลื่อนหน้า (ปิดเสียง โหลดโปรแกรมเล่นภายนอก)",
  tl: "I-play ang video habang nag-scroll (walang tunog; maglo-load ng external player)",
  zh: "滚动时自动播放视频（静音；加载外部播放器）",
  ja: "スクロール時に動画を自動再生（ミュート・外部プレイヤーを読み込み）",
  ko: "스크롤할 때 동영상 자동 재생 (음소거, 외부 플레이어 로드)",
  pl: "Odtwarzaj filmy podczas przewijania (bez dźwięku; wczytuje zewnętrzny odtwarzacz)",
  he: "הפעלה אוטומטית בגלילה (ללא קול; טעינת נגן חיצוני)",
  uk: "Відтворювати відео під час прокручування (без звуку; завантажується зовнішній плеєр)",
  ms: "Mainkan video ketika menatal (tanpa bunyi; memuatkan pemain luar)",
};

export function PortalAutoplayChoice({ language, controls }: { language: string; controls: PortalPlaybackControls }) {
  return <label className="flex items-center gap-3 text-sm leading-relaxed text-paper/70">
    <input type="checkbox" checked={controls.automatic} onChange={event => {
      const enabled = event.target.checked;
      controls.setAutomatic(enabled);
      if (!enabled) controls.setActive(previous => previous?.automatic ? null : previous);
    }} />
    {autoPlaybackLabels[language] ?? autoPlaybackLabels.en}
  </label>;
}

function Card({ video, language, wide, gallery, controls }: { video: PortalVideo; language: string; wide?: boolean; gallery?: boolean; controls: PortalPlaybackControls }) {
  const copy = portalCopy(language);
  const playback = resolvePlayback(video);
  const key = useId();
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const { automatic, active, setActive } = controls;
  const playing = active?.key === key;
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
    if (!pageVisible || (playingAutomatically && (!automatic || reduceMotion))) {
      setActive(previous => previous?.key === key ? null : previous);
      return;
    }
    if (visible && automatic && !reduceMotion && playback.mode !== "external") {
      setActive(previous => previous ?? { key, automatic: true });
    }
  }, [visible, pageVisible, automatic, reduceMotion, playback.mode, key, active, playingAutomatically, setActive]);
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
  const ratio = video.format === "vertical" ? "aspect-[9/16] max-h-[70vh] w-full max-w-[320px]" : "aspect-video w-full";
  return (
    <article className={wide ? "min-w-0 flex-1" : "mx-auto w-full max-w-[320px] shrink-0"}>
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
              if (playback.mode === "external") {
                window.open(playback.href, "_blank", "noopener,noreferrer");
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
      <h3 className="mt-3 font-serif text-xl text-paper">{video.title}</h3>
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
    </article>
  );
}

const moreVideos: Record<string, string> = {"pt":"Mais vídeos","en":"More videos","es":"Más vídeos","fr":"Plus de vidéos","de":"Weitere Videos","it":"Altri video","hi":"और वीडियो","ar":"المزيد من الفيديوهات","fa":"ویدیوهای بیشتر","he":"סרטונים נוספים","tr":"Daha fazla video","ru":"Другие видео","id":"Video lainnya","vi":"Video khác","th":"วิดีโอเพิ่มเติม","tl":"Higit pang mga video","zh":"更多视频","ja":"その他の動画","ko":"더 많은 동영상","pl":"Więcej filmów","ur":"مزید ویڈیوز","bn":"আরও ভিডিও","uk":"Більше відео","ms":"Lebih banyak video"};

export function FeaturedVideos({ language, videos, gallery = [], controls }: { language: string; videos: PortalVideo[]; gallery?: PortalVideo[]; controls: PortalPlaybackControls }) {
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
          {horizontal ? <Card video={horizontal} language={language} controls={controls} wide /> : null}
          {vertical ? <Card video={vertical} language={language} controls={controls} /> : null}
        </div>
        </> : null}
        {gallery.length ? <section className={horizontal || vertical ? "mt-12" : ""} aria-labelledby={galleryHeadingId}>
          <h2 id={galleryHeadingId} className="font-serif text-3xl text-white">{moreVideos[language] ?? moreVideos.en}</h2>
          <div className="mt-6 grid grid-cols-1 items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((video) => <Card key={video.id} video={video} language={language} controls={controls} wide gallery />)}
          </div>
        </section> : null}
      </div>
    </section>
  );
}
