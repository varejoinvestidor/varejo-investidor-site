export function GlobalAmbitionFigure({ label }: { label: string }) {
  return (
    <figure className="partners-ambition border border-white/10 bg-white/[0.03] p-4 md:p-6">
      <svg viewBox="0 0 640 420" className="h-auto w-full text-paper" role="img" aria-label={label}>
        <rect x="0" y="0" width="640" height="420" fill="none" />
        <g fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="250" cy="210" r="132" />
          <ellipse cx="250" cy="210" rx="132" ry="46" />
          <ellipse cx="250" cy="210" rx="132" ry="92" />
          <ellipse cx="250" cy="210" rx="54" ry="132" />
          <ellipse cx="250" cy="210" rx="104" ry="132" />
          <path d="M118 210h264" />
        </g>
        <g fill="currentColor">
          <circle cx="168" cy="168" r="4.5" />
          <circle cx="214" cy="148" r="4.5" />
          <circle cx="292" cy="162" r="4.5" />
          <circle cx="338" cy="196" r="4.5" />
          <circle cx="246" cy="248" r="4.5" />
          <circle cx="188" cy="236" r="4.5" />
          <circle cx="304" cy="246" r="4.5" />
        </g>
        <g fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M168 168C190 120 250 118 292 162" />
          <path d="M214 148C250 126 310 140 338 196" />
          <path d="M188 236C210 280 280 286 304 246" />
          <path d="M246 248C280 220 320 210 338 196" />
        </g>
        <g fill="currentColor">
          <rect x="470" y="292" width="16" height="48" />
          <rect x="496" y="258" width="16" height="82" />
          <rect x="522" y="214" width="16" height="126" />
          <rect x="548" y="156" width="16" height="184" />
        </g>
        <path d="M462 318C500 250 540 188 572 132" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="572" cy="132" r="5" fill="currentColor" />
      </svg>
      <figcaption className="mt-3 text-[11px] font-bold uppercase tracking-[0.22em]">{label}</figcaption>
    </figure>
  );
}
