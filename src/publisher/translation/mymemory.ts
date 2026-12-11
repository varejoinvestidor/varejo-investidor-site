const unsupported = "Tradução não concluída. O rascunho não foi alterado.";
const byteLength = (s: string) => new TextEncoder().encode(s).length;
type Provider = (items: string[], source: string, target: string, signal: AbortSignal) => Promise<string[]>;

function splitByBytes(text: string, max: number): string[] {
  const out: string[] = [];
  let pending = "";
  for (const token of text.match(/\S+\s*|\s+/gu) ?? []) {
    if (byteLength(pending + token) <= max) { pending += token; continue; }
    if (pending) { out.push(pending.trim()); pending = ""; }
    if (byteLength(token) <= max) { pending = token; continue; }
    for (const char of token) {
      if (byteLength(pending + char) > max) { out.push(pending.trim()); pending = ""; }
      pending += char;
    }
  }
  if (pending.trim()) out.push(pending.trim());
  return out.filter(Boolean);
}

const decode = (text: string) => text.replace(/&(?:amp|quot|apos|lt|gt|#39|#34);/gu, (s) =>
  ({ "&amp;": "&", "&quot;": '"', "&apos;": "'", "&lt;": "<", "&gt;": ">", "&#39;": "'", "&#34;": '"' })[s] ?? s,
);

async function google(items: string[], source: string, target: string, signal: AbortSignal) {
  const res = await fetch("https://translation.googleapis.com/language/translate/v2", {
    method: "POST", cache: "no-store", signal,
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": process.env.GOOGLE_TRANSLATION_API_KEY! },
    body: JSON.stringify({ q: items, source: source.replace("pt-BR", "pt"), target: target.replace("pt-BR", "pt"), format: "text" }),
  });
  if (!res.ok) throw new Error("Google Tradutor indisponível.");
  const rows: { translatedText?: string }[] = (await res.json()).data?.translations ?? [];
  return rows.map((row) => decode(row.translatedText ?? ""));
}

async function azure(items: string[], source: string, target: string, signal: AbortSignal) {
  const locale = (lang: string) => ({ "zh-CN": "zh-Hans", "pt-BR": "pt", tl: "fil" }[lang] ?? lang);
  const query = new URLSearchParams({ "api-version": "3.0", from: locale(source), to: locale(target) });
  const res = await fetch(`https://api.cognitive.microsofttranslator.com/translate?${query}`, {
    method: "POST", cache: "no-store", signal,
    headers: { "Content-Type": "application/json", "Ocp-Apim-Subscription-Key": process.env.AZURE_TRANSLATOR_KEY!,
      ...(process.env.AZURE_TRANSLATOR_REGION ? { "Ocp-Apim-Subscription-Region": process.env.AZURE_TRANSLATOR_REGION } : {}) },
    body: JSON.stringify(items.map((Text) => ({ Text }))),
  });
  if (!res.ok) throw new Error("Microsoft Translator indisponível.");
  const rows: { translations?: Array<{ text?: string }> }[] = await res.json();
  return rows.map((row) => row.translations?.[0]?.text ?? "");
}

async function memory(items: string[], source: string, target: string, signal: AbortSignal) {
  let index = 0;
  const answers: string[] = [];
  const worker = async () => {
    while (!signal.aborted && index < items.length) {
      const i = index++;
      const query = new URLSearchParams({ q: items[i], langpair: source + "|" + target });
      const res = await fetch(`https://api.mymemory.translated.net/get?${query}`, {
        cache: "no-store", signal: AbortSignal.any([signal, AbortSignal.timeout(6500)]),
      });
      const data = res.ok ? await res.json() : null;
      if (!data || Number(data.responseStatus) !== 200 || data.quotaFinished || typeof data.responseData?.translatedText !== "string") {
        throw new Error("Serviço gratuito de tradução indisponível ou sem cota.");
      }
      answers[i] = decode(data.responseData.translatedText.trim());
    }
  };
  await Promise.all(Array.from({length: Math.min(3, items.length)}, worker));
  return answers;
}

function needsTranslation(text: string) {
  const rest = text.replace(/https?:\/\/[^\s]+|\b[A-Z]{3}\/[A-Z]{3}\b|\b(?:USD|BRL|EUR|US|R|PIB|ETF|ETFs|B3|FX|PIPS?)\b/gu, "");
  return /\p{L}/u.test(rest);
}

export async function translateTexts(texts: string[], langpair: string): Promise<string[]> {
  const [source, target] = langpair.split("|");
  if (!source || !target || source === target) return texts;
  const eligible = [...new Set(texts.map((s) => s.trim()).filter(needsTranslation))];
  if (!eligible.length) return texts;
  const budget = AbortSignal.timeout(31_000);
  const providers: { provider: Provider; max: number; chars: number; batch: number }[] = [];
  if (process.env.GOOGLE_TRANSLATION_API_KEY) providers.push({ provider: google, max: 2400, chars: 12000, batch: 64 });
  if (process.env.AZURE_TRANSLATOR_KEY) providers.push({ provider: azure, max: 2400, chars: 12000, batch: 64 });
  providers.push({ provider: memory, max: 480, chars: 8000, batch: 12 });
  let previousError = "";
  for (const { provider, max, chars, batch } of providers) {
    if (budget.aborted) break;
    const controller = new AbortController();
    try {
      const parts = new Map(eligible.map((s) => [s, splitByBytes(s, max)]));
      const unique = [...new Set([...parts.values()].flat())];
      const results = new Map<string, string>();
      for (let i = 0; i < unique.length;) {
        const group: string[] = [];
        let size = 0;
        while (i < unique.length && group.length < batch && size + byteLength(unique[i]) <= chars) {
          size += byteLength(unique[i]);
          group.push(unique[i++]);
        }
        const result = await provider(group, source, target, AbortSignal.any([budget, controller.signal, AbortSignal.timeout(9500)]));
        if (result.length !== group.length || group.some((_, j) => !result[j]?.trim() || /MYMEMORY WARNING|QUERY LENGTH LIMIT/iu.test(result[j]))) {
          throw new Error("O tradutor devolveu uma resposta incompleta.");
        }
        group.forEach((part, j) => results.set(part, result[j]));
      }
      const translated = eligible.map((s) => parts.get(s)!.map((p) => results.get(p)!).join(" "));
      const meaningful = eligible.map((s, i) => s.length >= 28 && /\s/u.test(s) ? i : -1).filter((i) => i >= 0);
      if (meaningful.length && meaningful.filter((i) => eligible[i] === translated[i]).length / meaningful.length >= .5) {
        throw new Error("O tradutor devolveu texto no idioma de origem.");
      }
      const byText = new Map(eligible.map((s, i) => [s, translated[i]]));
      return texts.map((s) => byText.has(s.trim()) ? s.replace(s.trim(), () => byText.get(s.trim())!) : s);
    } catch (e) {
      previousError = e instanceof Error ? e.message : "";
      controller.abort();
    }
  }
  const hint = !process.env.GOOGLE_TRANSLATION_API_KEY && !process.env.AZURE_TRANSLATOR_KEY
    ? " Para lotes longos, configure o Google Tradutor ou o Microsoft Translator."
    : "";
  throw new Error(`${unsupported}${hint}${previousError ? " " + previousError : ""}`);
}

export const translateText = async (text: string, langpair: string) => (await translateTexts([text], langpair))[0];

export function langPairForTarget(target: string, source: string) {
  const map: Record<string, string> = { pt: "pt-BR", zh: "zh-CN" };
  return (map[source] ?? source) + "|" + (map[target] ?? target);
}
