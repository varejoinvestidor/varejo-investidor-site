import type { InstitutionBrand } from "../../data/institutionBrands";

/** Local monograms keep institution cards readable without the retired external logo service. */
export function InstitutionLogoCard({ brand }: { brand: InstitutionBrand }) {
  return (
    <div
      role="img"
      aria-label={brand.name}
      className="group flex min-h-[76px] min-w-0 flex-col items-center justify-center gap-2 border border-gold/[0.12] bg-paper/[0.025] px-3 py-4 text-center shadow-fine transition duration-300 hover:-translate-y-0.5 hover:border-gold/[0.45] hover:bg-gold/[0.06]"
    >
      <span
        className="grid h-10 min-w-10 place-items-center rounded-full border border-gold/35 bg-gold/[0.12] px-1 font-mono text-[10px] font-bold tracking-wider text-gold"
        aria-hidden
      >
        {brand.monogram}
      </span>
      <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-paper/[0.70] [overflow-wrap:anywhere] group-hover:text-gold/90">
        {brand.name}
      </span>
    </div>
  );
}
