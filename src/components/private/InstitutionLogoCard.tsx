import Image from "next/image";
import type { InstitutionBrand } from "../../data/institutionBrands";

/** Local brand icons avoid third-party image requests at runtime. */
export function InstitutionLogoCard({ brand }: { brand: InstitutionBrand }) {
  return (
    <div
      role="img"
      aria-label={brand.historical ? `${brand.name} (UBS)` : brand.name}
      className="group flex h-full min-h-[6.5rem] min-w-0 flex-col items-center justify-center gap-2 border border-gold/[0.12] bg-paper/[0.025] px-3 py-4 text-center shadow-fine transition duration-300 hover:-translate-y-0.5 hover:border-gold/[0.45] hover:bg-gold/[0.06]"
    >
      <span className="relative block h-12 w-[4.5rem] max-w-full flex-none overflow-hidden rounded-lg bg-[#fffdf7]" data-institution-logo-frame aria-hidden="true">
        <span className="absolute inset-x-1.5 inset-y-1 block">
          <Image src={`/brands/institutions/${brand.icon}.png`} alt="" fill sizes="60px" unoptimized className="!h-full !w-full object-contain" />
        </span>
      </span>
      <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-paper/[0.70] [overflow-wrap:anywhere] group-hover:text-gold/90">
        {brand.historical ? `${brand.name} · UBS` : brand.name}
      </span>
    </div>
  );
}
