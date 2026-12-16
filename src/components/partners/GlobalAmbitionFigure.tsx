import { AdaptiveEditorialImage } from "../AdaptiveEditorialImage";
import { INSTITUTIONAL_CHARACTER_ART } from "../../data/institutionalCharacterArt";

export function GlobalAmbitionFigure({ label }: { label: string }) {
  return (
    <figure className="m-0 min-w-0">
      <AdaptiveEditorialImage
        {...INSTITUTIONAL_CHARACTER_ART.research}
        alt={label}
        sizes="(max-width: 1023px) 90vw, 480px"
        className="mx-auto block h-auto max-h-[560px] w-full max-w-[480px] object-contain"
      />
    </figure>
  );
}
