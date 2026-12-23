"use client";

import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { portalCopy } from "./copy";
import type { FeedPlaybackPolicy } from "./feed";
import { portalFeedCopy } from "./feedCopy";
import { resolvePlayback, type PortalVideo } from "./playback";

export type ActivePortalVideo = { key: string; automatic: boolean } | null;
export type PortalPlaybackControls = {
  automatic: boolean;
  setAutomatic: Dispatch<SetStateAction<boolean>>;
  policy: FeedPlaybackPolicy;
  mediaConsent: boolean;
  setMediaConsent: Dispatch<SetStateAction<boolean>>;
  active: ActivePortalVideo;
  setActive: Dispatch<SetStateAction<ActivePortalVideo>>;
};

const autoPlaybackLabels: Record<string, string> = {
  pt: "Reproduzir vídeos automaticamente ao rolar (sem som)",
  en: "Play videos automatically while scrolling (muted)",
  es: "Reproducir vídeos al desplazarse (sin sonido)",
  fr: "Lire automatiquement au défilement (sans son)",
  de: "Videos beim Scrollen abspielen (stumm)",
  it: "Riproduci video durante lo scorrimento (senza audio)",
  ar: "تشغيل الفيديو أثناء التمرير (صامت)",
  fa: "پخش خودکار ویدیو هنگام پیمایش (بی‌صدا)",
  hi: "स्क्रॉल करते समय वीडियो चलाएं (बिना आवाज़)",
  ur: "اسکرول کرتے ہوئے ویڈیو چلائیں (بغیر آواز)",
  bn: "স্ক্রল করার সময় ভিডিও চালান (নিঃশব্দে)",
  tr: "Kaydırırken videoları oynat (sessiz)",
  ru: "Воспроизводить видео при прокрутке (без звука)",
  id: "Putar video saat menggulir (tanpa suara)",
  vi: "Phát video khi cuộn (tắt tiếng)",
  th: "เล่นวิดีโอเมื่อเลื่อนหน้า (ปิดเสียง)",
  tl: "I-play ang video habang nag-scroll (walang tunog)",
  zh: "滚动时自动播放视频（静音）",
  ja: "スクロール時に動画を自動再生（ミュート）",
  ko: "스크롤할 때 동영상 자동 재생 (음소거)",
  pl: "Odtwarzaj filmy podczas przewijania (bez dźwięku)",
  he: "הפעלה אוטומטית בגלילה (ללא קול)",
  uk: "Відтворювати відео під час прокручування (без звуку)",
  ms: "Mainkan video ketika menatal (tanpa bunyi)",
};

const consentLabels: Record<string, string> = {
  pt: "Permitir o carregamento de players externos para reprodução automática",
  en: "Allow external players to load for automatic playback",
  es: "Permitir la carga de reproductores externos para la reproducción automática",
  fr: "Autoriser le chargement de lecteurs externes pour la lecture automatique",
  de: "Externe Player für die automatische Wiedergabe zulassen",
  it: "Consenti il caricamento di player esterni per la riproduzione automatica",
  ar: "السماح بتحميل مشغلات خارجية للتشغيل التلقائي",
  fa: "اجازه بارگیری پخش‌کننده‌های خارجی برای پخش خودکار",
  hi: "स्वचालित प्लेबैक के लिए बाहरी प्लेयर लोड करने की अनुमति दें",
  ur: "خودکار چلانے کے لیے بیرونی پلیئر لوڈ کرنے کی اجازت دیں",
  bn: "স্বয়ংক্রিয় প্লেব্যাকের জন্য বাইরের প্লেয়ার লোডের অনুমতি দিন",
  tr: "Otomatik oynatma için harici oynatıcıların yüklenmesine izin ver",
  ru: "Разрешить загрузку внешних плееров для автоматического воспроизведения",
  id: "Izinkan pemutar eksternal dimuat untuk pemutaran otomatis",
  vi: "Cho phép tải trình phát bên ngoài để phát tự động",
  th: "อนุญาตให้โหลดโปรแกรมเล่นภายนอกเพื่อเล่นอัตโนมัติ",
  tl: "Payagang mag-load ang external player para sa awtomatikong pag-play",
  zh: "允许加载外部播放器以自动播放",
  ja: "自動再生のため外部プレーヤーの読み込みを許可する",
  ko: "자동 재생을 위해 외부 플레이어 로드 허용",
  pl: "Zezwól na ładowanie zewnętrznych odtwarzaczy do automatycznego odtwarzania",
  he: "לאפשר טעינת נגנים חיצוניים להפעלה אוטומטית",
  uk: "Дозволити завантаження зовнішніх плеєрів для автовідтворення",
  ms: "Benarkan pemain luaran dimuatkan untuk main balik automatik",
};

const preferencesLabels: Record<string, string> = {
  pt:"Preferências de vídeo",en:"Video preferences",es:"Preferencias de vídeo",fr:"Préférences vidéo",de:"Videoeinstellungen",it:"Preferenze video",ar:"تفضيلات الفيديو",fa:"تنظیمات ویدیو",hi:"वीडियो प्राथमिकताएँ",ur:"ویڈیو ترجیحات",bn:"ভিডিও পছন্দ",tr:"Video tercihleri",ru:"Настройки видео",id:"Preferensi video",vi:"Tùy chọn video",th:"การตั้งค่าวิดีโอ",tl:"Mga kagustuhan sa video",zh:"视频偏好",ja:"動画の設定",ko:"동영상 설정",pl:"Ustawienia wideo",he:"העדפות וידאו",uk:"Налаштування відео",ms:"Keutamaan video"
};
export function PortalAutoplayChoice({ language, controls }: { language: string; controls: PortalPlaybackControls }) {
  return <details className="portal-media-preferences mt-3 text-xs"><summary className="cursor-pointer text-paper/70">{preferencesLabels[language] ?? preferencesLabels.en}</summary><div className="portal-playback-options mt-3 grid gap-2 text-sm leading-relaxed text-paper/70">
    <label className="flex items-start gap-3">
      <input type="checkbox" disabled={!controls.policy.autoplay} checked={controls.policy.autoplay && controls.automatic} onChange={event => {
        const enabled = event.target.checked;
        controls.setAutomatic(enabled);
        if (!enabled) controls.setActive(null);
      }} />
      {autoPlaybackLabels[language] ?? autoPlaybackLabels.en}
    </label>
    <label className="flex items-start gap-3">
      <input type="checkbox" disabled={!controls.policy.externalPlayers} checked={controls.policy.externalPlayers && controls.mediaConsent} onChange={event => {
        const enabled = event.target.checked;
        controls.setMediaConsent(enabled);
        if (!enabled) controls.setActive(null);
      }} />
      {consentLabels[language] ?? consentLabels.en}
    </label>
  </div></details>;
}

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

export function PortalFeedVideoCard({ video, language, pinned, controls, showPreferences = false }: {
  video: PortalVideo; language: string; pinned: boolean; controls: PortalPlaybackControls; showPreferences?: boolean;
}) {
  const copy = portalFeedCopy(language);
  const long = video.format === "horizontal";
  return (
    <div className="portal-feed-video-card min-w-0 border border-gold/[0.14] bg-paper/[0.02] p-3"
      data-portal-videos data-portal-video-in-feed data-portal-video-format={video.format} data-portal-video-pinned={pinned ? "true" : "false"}>
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gold">{long ? copy.longVideo : copy.shortVideo}</p>
      <Card video={video} language={language} controls={controls} wide={long} gallery />
      {showPreferences ? <PortalAutoplayChoice language={language} controls={controls} /> : null}
    </div>
  );
}
