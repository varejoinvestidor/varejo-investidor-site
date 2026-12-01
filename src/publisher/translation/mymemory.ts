const CHUNK = 450;

async function translatePart(part: string, langpair: string): Promise<string> {
  const [source, target] = langpair.split("|");
  const googleKey = process.env.GOOGLE_TRANSLATION_API_KEY;
  const azureKey = process.env.AZURE_TRANSLATOR_KEY;
  const providers: Array<() => Promise<unknown>> = [
    async () => {
      const query = new URLSearchParams({ q: part, langpair });
      const res = await fetch(`https://api.mymemory.translated.net/get?${query}`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (!res.ok) return;
      const data = await res.json();
      if (Number(data.responseStatus) === 200 && !data.quotaFinished) return data.responseData?.translatedText;
    },
  ];
  if (googleKey) providers.push(async () => {
    const res = await fetch("https://translation.googleapis.com/language/translate/v2", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(6000),
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": googleKey },
      body: JSON.stringify({ q: part, source: source.replace("pt-BR", "pt"), target: target.replace("pt-BR", "pt"), format: "text" }),
    });
    if (res.ok) return (await res.json()).data?.translations?.[0]?.translatedText;
  });
  if (azureKey) providers.push(async () => {
    const azureLang = (lang: string) => ({ "zh-CN": "zh-Hans", "pt-BR": "pt", tl: "fil" }[lang] ?? lang);
    const query = new URLSearchParams({ "api-version": "3.0", from: azureLang(source), to: azureLang(target) });
    const res = await fetch(`https://api.cognitive.microsofttranslator.com/translate?${query}`, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(6000),
      headers: { "Content-Type": "application/json", "Ocp-Apim-Subscription-Key": azureKey,
        ...(process.env.AZURE_TRANSLATOR_REGION ? { "Ocp-Apim-Subscription-Region": process.env.AZURE_TRANSLATOR_REGION } : {}) },
      body: JSON.stringify([{ Text: part }]),
    });
    if (res.ok) return (await res.json())[0]?.translations?.[0]?.text;
  });
  for (const attempt of providers) {
    try {
      const result = await attempt();
      if (typeof result === "string" && result.trim()) return result.trim();
    } catch {
      // A timeout, invalid response or connection failure activates the next provider.
    }
  }
  throw new Error("Os serviços de tradução configurados estão indisponíveis. Tente novamente em instantes.");
}

export async function translateText(text: string, langpair: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return "";

  const parts: string[] = [];
  for (let i = 0; i < trimmed.length; i += CHUNK) {
    parts.push(trimmed.slice(i, i + CHUNK));
  }

  const out: string[] = [];
  for (const part of parts) {
    out.push(await translatePart(part, langpair));
  }

  return out.join(" ");
}

export function langPairForTarget(target: string, source: string) {
  const map: Record<string, string> = {
    pt: "pt-BR",
    en: "en",
    es: "es",
    fr: "fr",
    de: "de",
    it: "it",
    ar: "ar",
    fa: "fa",
    hi: "hi",
    ur: "ur",
    bn: "bn",
    tr: "tr",
    ru: "ru",
    id: "id",
    vi: "vi",
    th: "th",
    tl: "tl",
    zh: "zh-CN",
    ja: "ja",
    ko: "ko",
    pl: "pl",
    he: "he",
  };
  const from = map[source] ?? source;
  const to = map[target] ?? target;
  return `${from}|${to}`;
}
