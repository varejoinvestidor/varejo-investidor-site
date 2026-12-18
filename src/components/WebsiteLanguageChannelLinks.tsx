import { whatsappChannels } from "../data/whatsappChannels";
import type { LimitedWebsiteLocale } from "../i18n/locales";

const websiteChannelFallbacks = {
  uk: { channels: "en", label: "англійською", description: "Ці канали ведуться англійською мовою." },
  ms: { channels: "id", label: "bahasa Indonesia", description: "Saluran yang tersedia di bawah menggunakan bahasa Indonesia." },
} as const;

/** Explicitly approved cross-language pairs, without changing the channel directory or aliases. */
export function websiteLanguageChannelLinks(locale: LimitedWebsiteLocale) {
  const copy = websiteChannelFallbacks[locale];
  const channels = whatsappChannels[copy.channels];
  const candidates = [
    { level: "formiga", href: channels?.formiga, label: `Formiga (${copy.label})` },
    { level: "lobo", href: channels?.lobo, label: `Lobo (${copy.label})` },
  ] as const;
  const options = candidates.filter((option): option is typeof option & { href: string } => Boolean(option.href?.startsWith("https://whatsapp.com/channel/")));
  return { options, description: copy.description };
}

export function WebsiteLanguageChannelLinks({ locale }: { locale: LimitedWebsiteLocale }) {
  const { description, options } = websiteLanguageChannelLinks(locale);
  if (!options.length) return null;
  return (
    <div data-website-fallback-channels={locale} className="mt-7 space-y-3">
      <p className="text-sm">{description}</p>
      <ul className="flex flex-wrap gap-3">
        {options.map(({ href, label }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-md border border-current px-4 font-semibold">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
