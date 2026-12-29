"use client";

import { motion, useReducedMotion } from "framer-motion";
import { AdaptiveEditorialImage } from "./AdaptiveEditorialImage";
import { FinanceCardMark } from "./FinanceCardVisual";
import { formationTrackMarks } from "./education/formationTrackMarks";
import {
  FORMATION_CHARACTER_PACKAGES,
  FORMATION_COMPLETE_OFFER,
  FORMATION_TRACK_UI,
  type FormationLevelProduct,
  type FormationTrackId,
  FORMATION_LEVEL_PRODUCTS,
  formatFormationPrice,
  formationDiscountPercent,
  formationSavingsCents,
  productsByTrack,
} from "../data/formationPricing";
import { translations, type Locale } from "../i18n";
import { getEducationTrack } from "../data/educationTracks";
import { getFormationPricingUi } from "../data/formationPricingUi";
import { fadeUp } from "./SiteSections";

const trackOrder: FormationTrackId[] = ["formiga", "lobo", "harpia"];

// Checkouts brasileiros da Formação, conferidos na Lastlink em 29/12/2026.
// Não habilitar antes da gravação, liberação das turmas e autorização de lançamento.
// As ofertas Lastlink também permanecem inativas.
const FORMATION_PT_CHECKOUT_ENABLED: boolean = false;
const FORMATION_PT_CHECKOUT_URLS: Record<string, string> = {
  f1: "https://lastlink.com/p/C71AACDDF/checkout-payment/",
  f2: "https://lastlink.com/p/CA5397CC5/checkout-payment/",
  f3: "https://lastlink.com/p/C055CC8CD/checkout-payment/",
  f4: "https://lastlink.com/p/C33AF6F4C/checkout-payment/",
  f5: "https://lastlink.com/p/C5F564859/checkout-payment/",
  l1: "https://lastlink.com/p/C410B3842/checkout-payment/",
  l2: "https://lastlink.com/p/CB84C724D/checkout-payment/",
  l3: "https://lastlink.com/p/CBA279F80/checkout-payment/",
  l4: "https://lastlink.com/p/CCC2707E7/checkout-payment/",
  l5: "https://lastlink.com/p/CE9F2B4FC/checkout-payment/",
  h1: "https://lastlink.com/p/CBE7C599E/checkout-payment/",
  h2: "https://lastlink.com/p/C549A776C/checkout-payment/",
  h3: "https://lastlink.com/p/CA9D64704/checkout-payment/",
  h4: "https://lastlink.com/p/C38617099/checkout-payment/",
  h5: "https://lastlink.com/p/C85041522/checkout-payment/",
  formiga: "https://lastlink.com/p/C23B76884/checkout-payment/",
  lobo: "https://lastlink.com/p/C62156AE7/checkout-payment/",
  harpia: "https://lastlink.com/p/CF27BA3E5/checkout-payment/",
  complete: "https://lastlink.com/p/C5F9B86E9/checkout-payment/",
};

type FormationPricingSectionProps = {
  locale?: Locale;
  trackFilter?: FormationTrackId;
  showCompleteOffer?: boolean;
  showAllTracks?: boolean;
};

function BuyAction({
  checkoutUrl,
  label,
  pendingLabel,
  emphasis = false,
}: {
  checkoutUrl: string | null;
  label: string;
  pendingLabel: string;
  emphasis?: boolean;
}) {
  if (checkoutUrl) {
    return (
      <a
        href={checkoutUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex w-full items-center justify-center border px-5 py-4 text-xs font-black uppercase tracking-[0.16em] transition hover:-translate-y-0.5 ${
          emphasis
            ? "border-gold bg-gold text-ink hover:bg-[#d8ad52] shadow-[0_0_24px_rgba(201,155,62,0.2)]"
            : "border-gold bg-gold text-ink hover:bg-[#d8ad52]"
        }`}
      >
        {label}
      </a>
    );
  }

  return (
    <span className="formation-pending inline-flex w-full  items-center justify-center border border-gold/[0.35] bg-gold/[0.12] px-5 py-4 text-xs font-black uppercase tracking-[0.08em] text-gold/80">
      {pendingLabel}
    </span>
  );
}

function LevelCard({
  product,
  buyLabel,
  pendingLabel,
  locale,
}: {
  product: FormationLevelProduct;
  locale: Locale;
  buyLabel: string;
  pendingLabel: string;
}) {
  return (
    <div className="formation-level-card border border-gold/[0.12] bg-ink/[0.42] p-4 transition duration-300 hover:border-gold/[0.32]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.14em] text-paper">{product.label}</p>
          <p className="mt-2 font-serif text-3xl tracking-[-0.04em] text-gold">{formatFormationPrice(product.priceCents, locale)}</p>
        </div>
        <div className="w-full sm:w-[148px]">
          <BuyAction checkoutUrl={product.checkoutUrl} label={buyLabel} pendingLabel={pendingLabel} />
        </div>
      </div>
    </div>
  );
}

export function FormationPricingSection({
  locale = "pt",
  trackFilter,
  showCompleteOffer = true,
  showAllTracks = true,
}: FormationPricingSectionProps = {}) {
  const reduceMotion = useReducedMotion();
  const copy = getFormationPricingUi(locale);
  const international = locale !== "pt";
  const isPortugueseFormationPage = locale === "pt" && !trackFilter;
  const checkoutFor = (offerId: string, existingUrl: string | null): string | null => {
    if (!isPortugueseFormationPage) return existingUrl;
    return FORMATION_PT_CHECKOUT_ENABLED ? (FORMATION_PT_CHECKOUT_URLS[offerId] ?? null) : null;
  };
  const formatPrice = (cents: number) => formatFormationPrice(cents, locale);
  const complete = {
    ...(international ? {
      ...FORMATION_COMPLETE_OFFER,
      name: copy.eyebrow,
      detail: copy.completeDetail,
      referencePriceCents: FORMATION_LEVEL_PRODUCTS.reduce((sum, product) => sum + product.priceUsdCents, 0),
      promoPriceCents: FORMATION_COMPLETE_OFFER.promoPriceUsdCents,
    } : FORMATION_COMPLETE_OFFER),
    checkoutUrl: checkoutFor("complete", FORMATION_COMPLETE_OFFER.checkoutUrl),
  };
  const packages = FORMATION_CHARACTER_PACKAGES.map(pack => ({
    ...(international ? {
      ...pack,
      name: getEducationTrack(locale, pack.id).name.split(" - ")[0],
      priceCents: pack.priceUsdCents,
      individualTotalCents: productsByTrack(pack.id).reduce((sum, product) => sum + product.priceUsdCents, 0),
    } : pack),
    checkoutUrl: checkoutFor(pack.id, pack.checkoutUrl),
  }));
  const visibleTracks = trackFilter ? [trackFilter] : showAllTracks ? trackOrder : trackOrder;
  const visiblePackages = trackFilter
    ? packages.filter((pack) => pack.id === trackFilter)
    : packages;
  const support = (translations[locale] ?? translations.en).support;
  const hasUnavailableCheckout = FORMATION_LEVEL_PRODUCTS.some((product) => visibleTracks.includes(product.track) && !checkoutFor(product.id, product.checkoutUrl)) || visiblePackages.some((pack) => !pack.checkoutUrl) || (showCompleteOffer && !complete.checkoutUrl);
  const completeSavings = formationSavingsCents(complete.referencePriceCents, complete.promoPriceCents);
  const completeDiscount = formationDiscountPercent(complete.referencePriceCents, complete.promoPriceCents);

  return (
    <div id="expansao" className="mx-auto mt-10 max-w-7xl">
      <section className="formation-pricing relative overflow-hidden border border-gold/[0.45] bg-ink/[0.88] px-5 py-8 shadow-premium md:px-8 md:py-10">
        <div className="absolute inset-0 terminal-grid opacity-20" />
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-gold">{copy.eyebrow}</p>
          <h2 className="mt-4 font-serif text-4xl tracking-[-0.05em] text-gold md:text-6xl">{copy.title}</h2>
          <p className="mx-auto mt-4 max-w-3xl text-base leading-8 text-paper/[0.72] md:text-lg">{copy.intro}</p>
          {isPortugueseFormationPage ? (
            <p className="mx-auto mt-3 max-w-3xl text-sm leading-7 text-paper/[0.72]">
              Pagamento único. Acesso por 730 dias após a confirmação do pagamento, sem renovação automática. Para continuar após esse prazo, será necessária uma nova compra.
            </p>
          ) : null}
          {hasUnavailableCheckout ? (
            <a href={support.link} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center justify-center border border-gold/40 px-5 py-3 text-sm font-semibold text-gold transition hover:border-gold">
              {support.button}
            </a>
          ) : null}
        </div>

        <div className="relative mt-10 border-t border-gold/[0.16] pt-10">
          <p className="text-center text-xs font-black uppercase tracking-[0.28em] text-gold">{copy.area1}</p>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-7 text-paper/[0.6]">{copy.area1Text}</p>
          <div className={`mt-8 grid gap-6 ${visibleTracks.length > 1 ? "xl:grid-cols-3" : "max-w-xl mx-auto"}`}>
            {visibleTracks.map((trackId) => {
              const ui = { ...FORMATION_TRACK_UI[trackId], ...(international ? { title: getEducationTrack(locale, trackId).name.split(" - ")[0] } : {}) };
              const products = productsByTrack(trackId).map(product => ({
                ...(international ? { ...product, label: ui.title + " " + product.level, priceCents: product.priceUsdCents } : product),
                checkoutUrl: checkoutFor(product.id, product.checkoutUrl),
              }));

              return (
                <motion.article
                  key={trackId}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="flex min-h-full flex-col border border-gold/[0.18] bg-paper/[0.035] p-5 shadow-fine"
                >
                  <div className="formation-character mb-4 overflow-hidden border border-gold/[0.14] bg-ink/[0.35]">
                    <AdaptiveEditorialImage
                      src={ui.image}
                      alt={`Personagem ${ui.title}, Formação Varejo Investidor`}
                      width={640}
                      height={360}
                      className="h-40 w-full bg-[#f2f3f4] object-contain object-center"
                      sizes="(max-width: 1280px) 100vw, 360px"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4 border-b border-gold/[0.14] pb-4">
                    <h3 className="font-serif text-3xl tracking-[-0.035em] text-paper">{ui.title}</h3>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gold">{copy.levelsCount}</span>
                  </div>
                  <div className="mt-5 grid gap-3">
                    {products.map((product) => (
                      <LevelCard
                        key={product.id}
                        product={product}
                        locale={locale}
                        buyLabel={copy.buyLevel}
                        pendingLabel={copy.checkoutSoon}
                      />
                    ))}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        <div className="relative mt-12 border-t border-gold/[0.16] pt-10">
          <p className="text-center text-xs font-black uppercase tracking-[0.28em] text-gold">{copy.area2}</p>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-7 text-paper/[0.6]">{copy.area2Text}</p>
          <div className={`mt-6 grid gap-5 ${visiblePackages.length > 1 ? "lg:grid-cols-3" : "max-w-md mx-auto"}`}>
            {visiblePackages.map((pack) => {
              const savings = formationSavingsCents(pack.individualTotalCents, pack.priceCents);
              const discount = formationDiscountPercent(pack.individualTotalCents, pack.priceCents);

              return (
                <motion.article
                  key={pack.id}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="flex h-full flex-col border border-gold/[0.2] bg-paper/[0.04] p-5 shadow-fine transition duration-300 hover:-translate-y-1 hover:border-gold/[0.5]"
                >
                  <div className="flex items-center gap-3">
                    <FinanceCardMark kind={formationTrackMarks[pack.id]} className="!size-9 [&>svg]:size-5" />
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-gold">{copy.levelsCount}</p>
                  </div>
                  <h3 className="mt-3 font-serif text-3xl tracking-[-0.035em] text-paper">{pack.name}</h3>
                  <p className="mt-4 text-xs uppercase tracking-[0.16em] text-paper/[0.5]">
                    {copy.individual}: <span className="line-through">{formatPrice(pack.individualTotalCents)}</span>
                  </p>
                  <p className="mt-2 font-serif text-4xl tracking-[-0.05em] text-gold">{formatPrice(pack.priceCents)}</p>
                  <p className="mt-3 text-sm text-paper/[0.62]">
                    {copy.savings} <span className="font-semibold text-gold">{formatPrice(savings)}</span> (
                    {discount.toFixed(1).replace(".", ",")}%)
                  </p>
                  <div className="mt-auto pt-6">
                    <BuyAction
                      checkoutUrl={pack.checkoutUrl}
                      label={copy.buyPackage}
                      pendingLabel={copy.checkoutSoon}
                    />
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        {showCompleteOffer ? (
        <motion.article
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: reduceMotion ? 0 : 0.55 }}
          className="formation-complete relative mt-12 overflow-hidden border-2 border-gold bg-gradient-to-br from-gold/[0.22] via-paper/[0.06] to-ink p-6 shadow-[0_0_48px_rgba(201,155,62,0.18)] md:p-8"
        >
          <div className="absolute -right-24 -top-24 h-72 w-72 bg-gold/[0.14] blur-3xl" />
          <p className="text-center text-[10px] font-black uppercase tracking-[0.34em] text-gold">{copy.area3}</p>
          <div className="relative mt-6 grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-center">
            <div>
              <h3 className="font-serif text-4xl leading-[0.95] tracking-[-0.055em] text-paper md:text-6xl">{complete.name}</h3>
              <p className="mt-4 text-lg font-semibold text-paper/[0.78]">{complete.detail}</p>
              <ul className="mt-6 grid gap-2 text-sm text-paper/[0.68]">
                {international ? copy.completeBullets.map(item => <li key={item}>{item}</li>) : <><li>✦ 5 níveis Formiga</li>
                <li>✦ 5 níveis Lobo</li>
                <li>✦ 5 níveis Harpia</li>
                <li>✦ 15 níveis de formação contínua</li></>}
              </ul>
              <p className="mt-6 text-sm text-paper/[0.55]">
                {international ? copy.savings : "Economia de"}{" "}
                <span className="font-semibold text-gold">{formatPrice(completeSavings)}</span> {international ? copy.individual : "em relação à compra dos 15 níveis separados"} ({formatPrice(complete.referencePriceCents)}).
              </p>
            </div>
            <div className="formation-complete-price border border-gold/[0.28] bg-ink/[0.62] p-5 md:p-6">
              <p className="text-xs uppercase tracking-[0.18em] text-paper/[0.52]">
                {international ? copy.referenceLabel : "Preço de referência"}: <span className="line-through">{formatPrice(complete.referencePriceCents)}</span>
              </p>
              <p className="mt-3 text-xs font-black uppercase tracking-[0.22em] text-gold">{copy.promoLabel}</p>
              <p className="mt-2 font-serif text-5xl tracking-[-0.06em] text-paper md:text-6xl">
                {formatPrice(complete.promoPriceCents)}
              </p>
              <div className="mt-4 grid gap-1 text-sm text-paper/[0.65]">
                <p>
                  {international ? copy.savings : "Economia"}: <span className="font-semibold text-gold">{formatPrice(completeSavings)}</span>
                </p>
                <p>
                  {international ? copy.discount : "Desconto aproximado"}:{" "}
                  <span className="font-semibold text-gold">{completeDiscount.toFixed(1).replace(".", ",")}%</span>
                </p>
              </div>
              <div className="mt-6">
                <BuyAction
                  checkoutUrl={complete.checkoutUrl}
                  label={copy.buyComplete}
                  pendingLabel={copy.checkoutSoon}
                  emphasis
                />
              </div>
            </div>
          </div>
        </motion.article>
        ) : null}
      </section>
    </div>
  );
}
