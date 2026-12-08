import Image from "next/image";
import type { InstitutionBrand } from "../../data/institutionBrands";

/** Local brand icons avoid third-party image requests at runtime. */
export function InstitutionLogoCard({ brand }: { brand: InstitutionBrand }) {
  return (
    <div
      role="img"
      aria-label={brand.historical ? `${brand.name} (UBS)` : brand.name}
      className="group flex min-h-[76px] min-w-0 flex-col items-center justify-center gap-2 border border-gold/[0.12] bg-paper/[0.025] px-3 py-4 text-center shadow-fine transition duration-300 hover:-translate-y-0.5 hover:border-gold/[0.45] hover:bg-gold/[0.06]"
    >
      <span className="grid h-12 w-16 place-items-center rounded-lg bg-[#fffdf7] px-1.5 py-1" aria-hidden="true">
        <Image src={`/brands/institutions/${brand.icon}.png`} alt="" width={52} height={40} unoptimized className="h-full w-full object-contain" />
      </span>
      <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-paper/[0.70] [overflow-wrap:anywhere] group-hover:text-gold/90">
        {brand.historical ? `${brand.name} · UBS` : brand.name}
      </span>
    </div>
  );
}
