const scripts = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;
const scriptRuns = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+|[\p{Script=Thai}]+/gu;
const wordLike = /[\p{L}\p{N}]/u;
const dictionaryLocales = new Set(["zh", "ja", "th", "lo", "km", "my"]);
const wordSegmenters = new Map<string, Intl.Segmenter>();

/** Count readable tokens, not markup or a minimum imposed on all articles. */
export function countReadingWords(text: string, locale: string): number {
  const language = locale.toLowerCase().replace(/_/g, "-").split("-")[0];
  if (!dictionaryLocales.has(language) && !scripts.test(text)) {
    return text.split(/\s+/u).filter((token) => wordLike.test(token)).length;
  }
  if (typeof Intl.Segmenter === "function") {
    const key = dictionaryLocales.has(language) ? language : "und";
    let words = wordSegmenters.get(key);
    if (!words) {
      words = new Intl.Segmenter(key, { granularity: "word" });
      wordSegmenters.set(key, words);
    }
    let count = 0;
    for (const part of words.segment(text)) if (part.isWordLike) count++;
    return count;
  }
  // Conservative approximation only for runtimes without ICU segmentation.
  let count = 0;
  const spaced = text.replace(scriptRuns, (run) => {
    count += Math.ceil(Array.from(run).length / (/\p{Script=Thai}/u.test(run) ? 4 : 2));
    return " ";
  });
  return count + spaced.split(/\s+/u).filter((token) => wordLike.test(token)).length;
}

export function readingMinutesForText(text: string, locale: string, wordsPerMinute = 200): number {
  return Math.ceil(countReadingWords(text, locale) / wordsPerMinute);
}
