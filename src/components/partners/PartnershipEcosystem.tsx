import type { CommercialCopy } from "../../partners/commercial";

const layerStyles = [
  "max-w-[58rem] from-emerald-950/80 via-emerald-900/28 to-paper/[0.035] border-emerald-500/35",
  "max-w-[50rem] from-cyan-950/75 via-sky-950/28 to-paper/[0.035] border-cyan-500/30",
  "max-w-[42rem] from-gold/18 via-gold/[0.075] to-paper/[0.035] border-gold/45",
  "max-w-[34rem] from-orange-950/85 via-orange-900/25 to-paper/[0.035] border-orange-500/35",
];

export function PartnershipEcosystem({
  copy,
  layers,
}: {
  copy: CommercialCopy;
  layers?: CommercialCopy["layers"];
}) {
  const items = layers ?? copy.layers;

  return (
    <div className="mx-auto grid max-w-5xl gap-4">
      {items.map((item, index) => (
        <article
          key={item.kicker}
          className={`select-layer-card relative mx-auto w-full min-w-0 overflow-hidden border bg-gradient-to-br p-5 text-center shadow-sm md:p-6 ${layerStyles[index % layerStyles.length]}`}
        >
          <p className="text-xs font-black uppercase tracking-[0.2em] text-gold">{item.kicker}</p>
          <h3 className="mt-3 break-words font-serif text-3xl leading-tight text-paper md:text-4xl">{item.title}</h3>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-paper/75">{item.text}</p>
          <ul className="mt-5 flex flex-wrap justify-center gap-2">
            {item.points.map((point) => (
              <li key={point} className="select-layer-chip max-w-full break-words border border-paper/[0.12] bg-ink/[0.28] px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-paper/[0.72]">
                {point}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
