import { wealthUkMsCopy, type WealthUkMsLocale } from "../data/copy/wealthUkMsCopy";

/** Native public fallback while the complete long-form FAQ is being localized. */
export function NativeWealthFaq({ locale, product }: { locale: WealthUkMsLocale; product: "select" | "private" }) {
  const copy = wealthUkMsCopy.aux[locale];
  const id = `${product}-local-faq`;
  const faq = product === "select" ? copy.selectFaq : copy.privateFaq;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 px-5 py-16 md:px-8">
      <div className="mx-auto max-w-5xl">
        <h2 id={`${id}-title`} className="font-serif text-4xl text-paper">{copy.faqTitle}</h2>
        <p className="mb-5 mt-3 text-paper/70">{copy.faqNativeNotice}</p>
        {faq.map(([question, answer]) => (
          <details key={question} className="border-b border-gold/20 py-4">
            <summary className="cursor-pointer font-semibold text-paper">{question}</summary>
            <p className="mt-3 leading-7 text-paper/75">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
