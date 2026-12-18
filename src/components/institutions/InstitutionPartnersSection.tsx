"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { InstitutionBrandGrid } from "./InstitutionBrandGrid";
import { privateFaqChrome } from "../../private/faq/chrome";
import { INSTITUTIONAL_CHARACTER_ART } from "../../data/institutionalCharacterArt";
import { fadeUp } from "../SiteSections";

type Props = {
  eyebrow: string;
  title: string;
  text: string;
  locale: string;
  hideCatalog?: boolean;
};

/** Use the same locale-specific catalog as Private. */
export function InstitutionPartnersSection({ eyebrow, title, text, locale, hideCatalog = false }: Props) {
  return (
    <section className="relative overflow-hidden border-b border-gold/[0.12] bg-ink px-5 py-16 text-paper md:px-8 md:py-20 lg:px-12 xl:px-16">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        className="mx-auto max-w-[1280px]"
      >
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-[0.34em] text-gold">{eyebrow}</p>
            <h2 className="mt-5 font-serif text-4xl leading-[1.04] tracking-[-0.045em] md:text-6xl">{title}</h2>
            <p className="mt-6 text-base leading-8 text-paper/[0.68] md:text-lg">{text}</p>
          </div>
          <Image
            {...INSTITUTIONAL_CHARACTER_ART.institutions}
            alt={title}
            sizes="(min-width: 1024px) 624px, 92vw"
            className="mx-auto block h-auto w-full max-w-[680px] object-contain"
          />
        </div>

        {!hideCatalog ? <div className="mt-12">
          <InstitutionBrandGrid locale={locale} />
          <p className="mt-6 text-xs leading-6 text-paper/70">{privateFaqChrome(locale).institutionNote}</p>
        </div> : null}
      </motion.div>
    </section>
  );
}
