import { LOCALIZED_YOUTUBE_CHANNEL_URLS } from "../../../config/youtubeChannels";
import { whatsappChannels, whatsappLandingLocales } from "../../../data/whatsappChannels";

export const platforms = ["Threads", "Facebook", "Instagram", "WhatsApp", "X", "Binance Square", "YouTube", "TikTok", "LinkedIn"] as const;
export type Platform = (typeof platforms)[number];
export type OperationalStatus = "active" | "paused" | "unverified";
export const statuses = { active: "Ativo", paused: "Pausado", unverified: "Sem verificação" } as const;
export const fallbackLabel = "Não verificado";
export const baselineStart = "2026-12-13";

export type Profile = {
  id: string;
  platform: Platform;
  languages: string[];
  label: string;
  url: string;
  inventorySource: string;
};

const publisherLinks: [string, Platform, string, string, string][] = [
  ["threads-pt", "Threads", "pt", "@varejoinvestidor_", "https://www.threads.com/@varejoinvestidor_"],
  ["threads-en", "Threads", "en", "@varejoinvestidor.english", "https://www.threads.com/@varejoinvestidor.english"],
  ["threads-hi", "Threads", "hi", "@varejoinvestidor_hindi", "https://www.threads.com/@varejoinvestidor_hindi"],
  ["threads-es", "Threads", "es", "@varejoinvestidor.es", "https://www.threads.com/@varejoinvestidor.es"],
  ["threads-fr", "Threads", "fr", "@varejoinvestidor.french", "https://www.threads.com/@varejoinvestidor.french"],
  ["threads-ar", "Threads", "ar", "@varejoinvestidorarabic", "https://www.threads.com/@varejoinvestidorarabic"],
  ["facebook-pt", "Facebook", "pt", "Varejo Investidor Brasil", "https://www.facebook.com/114692027101545"],
  ["facebook-fr", "Facebook", "fr", "Varejo Investidor Francês", "https://www.facebook.com/1485646831291605"],
  ["facebook-ar", "Facebook", "ar", "Varejo Investidor Árabe", "https://www.facebook.com/1271221569403962"],
  ["facebook-es", "Facebook", "es", "Varejo Investidor Espanhol", "https://www.facebook.com/1316966478161071"],
  ["facebook-hi", "Facebook", "hi", "Varejo Investidor Hindi", "https://www.facebook.com/100861279114560"],
  ["facebook-tr", "Facebook", "tr", "Varejo Investidor Turco", "https://www.facebook.com/1286356771223608"],
  ["x-pt", "X", "pt", "@varejoinvest", "https://x.com/varejoinvest"],
  ["binance-global", "Binance Square", "global", "Varejo Investidor", "https://www.binance.com/pt-BR/square/profile/varejoinvestidor"],
];
const siteLinks: [string, Platform, string, string, string][] = [
  ["instagram-pt", "Instagram", "pt", "@varejoinvestidorbrasil", "https://www.instagram.com/varejoinvestidorbrasil/"],
  ["tiktok-pt", "TikTok", "pt", "@varejoinvestidor", "https://www.tiktok.com/@varejoinvestidor"],
];
const verifiedProfiles = (entries: typeof publisherLinks, inventorySource: string): Profile[] =>
  entries.map(([id, platform, language, label, url]) => ({ id, platform, languages: [language], label, url, inventorySource }));

const whatsappProfiles = new Map<string, Profile>();
for (const { locale } of whatsappLandingLocales) {
  for (const level of ["formiga", "lobo"] as const) {
    const link = whatsappChannels[locale]?.[level];
    // Never use implicit language fallbacks, contact links, group invites or paid rooms.
    const match = /^https:\/\/whatsapp\.com\/channel\/([A-Za-z0-9]+)\/?$/.exec(link ?? "");
    if (!match) continue;
    const key = match[1];
    const existing = whatsappProfiles.get(key);
    if (existing) {
      if (!existing.languages.includes(locale)) existing.languages.push(locale);
      continue;
    }
    whatsappProfiles.set(key, {
      id: `whatsapp-${locale}-${level}`,
      platform: "WhatsApp",
      languages: [locale],
      label: level === "formiga" ? "Canal Formiga" : "Canal Lobo",
      url: `https://whatsapp.com/channel/${key}`,
      inventorySource: "Diretório público de canais do site",
    });
  }
}

const additionalYouTubeProfiles = {
  vi: "https://www.youtube.com/@VarejoInvestidorVietnam",
  it: "https://www.youtube.com/@VarejoInvestidorItaliano",
  ru: "https://www.youtube.com/@VarejoInvestidorRussian",
  ja: "https://www.youtube.com/@VarejoInvestidorJaponese",
} as const;
const youtubeStudioFollowers: Record<string, number> = {
  pt: 1280, vi: 0, it: 1, ar: 3, tr: 2, ru: 0, de: 2,
  hi: 1, fa: 3, fr: 3, en: 6, ja: 1, es: 105, th: 3,
};

export const socialProfiles: readonly Profile[] = [
  ...verifiedProfiles(publisherLinks, "Perfis da operação editorial e recibos verificados"),
  ...verifiedProfiles(siteLinks, "Links oficiais no site"),
  ...[...whatsappProfiles.values()],
  ...Object.entries({ ...LOCALIZED_YOUTUBE_CHANNEL_URLS, ...additionalYouTubeProfiles }).map(([language, url]): Profile => ({
    id: `youtube-${language}`, platform: "YouTube", languages: [language],
    label: new URL(url).pathname.slice(1), url,
    inventorySource: language in additionalYouTubeProfiles ? "Identidade conferida no YouTube Studio" : "Canais localizados no site",
  })),
  { id: "linkedin-pt", platform: "LinkedIn", languages: ["pt"], label: "Vinicius · perfil profissional", url: "https://www.linkedin.com/in/viniiip/", inventorySource: "Perfil informado pelo responsável" },
];

type Source = { label: string; url?: string };
export type Measurement = { day: string; count: number; source: Source; method: string; comparable: boolean };
type Publication = { day: string; label: string; url: string };
type StatusRecord = { status: Exclude<OperationalStatus, "unverified">; day: string; source: Source };
export type ProfileEvidence = { measurements?: readonly Measurement[]; publication?: Publication; status?: StatusRecord };

const h4Posts: Record<string, string> = {
  "threads-pt": "https://www.threads.com/@varejoinvestidor_/post/Dg592s9icR9",
  "threads-en": "https://www.threads.com/@varejoinvestidor.english/post/Dg5947uiUtf",
  "threads-hi": "https://www.threads.com/@varejoinvestidor_hindi/post/Dg596QiibIQ",
  "threads-es": "https://www.threads.com/@varejoinvestidor.es/post/Dg597nPiXjW",
  "threads-fr": "https://www.threads.com/@varejoinvestidor.french/post/Dg5980LCS71",
  "threads-ar": "https://www.threads.com/@varejoinvestidorarabic/post/Dg59-OaCQ6-",
  "facebook-pt": "https://www.facebook.com/114692027101545/posts/1478132154429968",
  "facebook-fr": "https://www.facebook.com/1485646831291605/posts/122119637265540127",
  "facebook-ar": "https://www.facebook.com/1271221569403962/posts/122152538013436097",
  "facebook-es": "https://www.facebook.com/1316966478161071/posts/122135783595420387",
  "facebook-hi": "https://www.facebook.com/100861279114560/posts/1200645012533222",
  "facebook-tr": "https://www.facebook.com/1286356771223608/posts/122140131879426915",
  "x-pt": "https://x.com/varejoinvest/status/2132245145391173883",
  "binance-global": "https://www.binance.com/pt-BR/square/post/398584690071561",
};
const threadsSnapshot = {
  "threads-pt": { count: 999, time: "20:07:02", url: "https://www.threads.com/@varejoinvestidor_/post/Dg6BVlKib4r" },
  "threads-en": { count: 94, time: "20:10:34", url: "https://www.threads.com/@varejoinvestidor.english/post/Dg6BwE5iM9E" },
  "threads-hi": { count: 201, time: "20:15:00", url: "https://www.threads.com/@varejoinvestidor_hindi/post/Dg6CQJoCRR0" },
  "threads-es": { count: 51, time: "20:14:41", url: "https://www.threads.com/@varejoinvestidor.es/post/Dg6CNvACTv5" },
  "threads-ar": { count: 2, time: "20:15:13", url: "https://www.threads.com/@varejoinvestidorarabic/post/Dg6CRL4CV-A" },
  "threads-fr": { count: 0, time: "20:14:51", url: "https://www.threads.com/@varejoinvestidor.french/post/Dg6CO4tiRH0" },
} as const satisfies Record<string, {count: number; time: string; url: string}>;
const readings: Record<string, readonly Measurement[]> = {
  ...Object.fromEntries(Object.entries(youtubeStudioFollowers).map(([language, count]): [string, Measurement[]] => [
    `youtube-${language}`, [{
      day: baselineStart, count, source: { label: "YouTube Studio · seletor oficial de contas, 20:22 BRT" },
      method: "youtube-studio-channel-switcher", comparable: true,
    }],
  ])),
  "x-pt": [{ day: baselineStart, count: 10, source: { label: "Contador público no perfil", url: "https://x.com/varejoinvest" }, method: "native-profile", comparable: true }],
  "whatsapp-pt-lobo": [{ day: baselineStart, count: 392, source: { label: "Contador oficial no canal", url: whatsappChannels.pt?.lobo }, method: "native-channel", comparable: true }],
  "whatsapp-pt-formiga": [{ day: baselineStart, count: 1293, source: { label: "Contador oficial no canal", url: whatsappChannels.pt?.formiga }, method: "native-channel", comparable: true }],
  "binance-global": [{ day: baselineStart, count: 88, source: { label: "Página oficial indexada; não é leitura ao vivo", url: "https://www.binance.com/en-PH/square/profile/varejoinvestidor" }, method: "public-index", comparable: false }],
};

export function getSocialEvidence(profileId: string): ProfileEvidence {
  const thread = threadsSnapshot[profileId as keyof typeof threadsSnapshot];
  if (thread) {
    return {
      measurements: [{
        day: baselineStart, count: thread.count, comparable: true, method: "threads-insights-followers-count",
        source: { label: "Threads Insights · API oficial, 20:20 BRT" },
      }],
      publication: { day: baselineStart, label: `Publicação no feed às ${thread.time} BRT`, url: thread.url },
      status: { status: "active", day: baselineStart, source: { label: "Publicação confirmada no feed pela API", url: thread.url } },
    };
  }
  const url = h4Posts[profileId];
  return {
    measurements: readings[profileId],
    ...(url ? {
      publication: { day: baselineStart, label: "Publicação confirmada na rodada H4", url },
      status: { status: "active", day: baselineStart, source: { label: "Publicação confirmada na plataforma", url } },
    } : readings[profileId]?.some((reading) => reading.method === "native-channel") ? {
      status: { status: "active", day: baselineStart, source: { label: "Canal público consultado", url: readings[profileId][0].source.url } },
    } : {}),
  };
}

export function growthFromMeasurements(rows: readonly Measurement[] = []) {
  const usable = rows.filter((row) => row.day >= baselineStart && /^\d{4}-\d{2}-\d{2}$/.test(row.day)
    && Number.isSafeInteger(row.count) && row.count >= 0 && row.source.label.trim())
    .sort((a, b) => b.day.localeCompare(a.day));
  const latest = usable[0];
  const previous = latest?.comparable
    ? usable.find((row) => row.day < latest.day && row.comparable && row.method === latest.method)
    : undefined;
  const delta = latest && previous ? latest.count - previous.count : undefined;
  const ratio = delta !== undefined && previous && previous.count > 0 ? delta / previous.count : undefined;
  return { latest, previous, delta, ratio };
}

const languageNames = new Intl.DisplayNames("pt-BR", { type: "language" });
export function socialLanguageLabel(locale: string) {
  return locale === "global" ? "Global / multilíngue" : locale === "pt" ? "Português (Brasil)" : languageNames.of(locale) ?? locale;
}
