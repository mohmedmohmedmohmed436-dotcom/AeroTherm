import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const tagVariants = cva(
  "inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold tracking-wider uppercase",
  {
    variants: {
      kind: {
        simulation: "text-[#1E6BA5]",
        planned: "text-[#465B73]",
        proposed: "text-[#465B73]",
        measured: "text-safe",
        neutral: "text-muted-foreground",
      },
    },
    defaultVariants: { kind: "neutral" },
  },
);

export function Tag({
  kind,
  children,
  className,
}: VariantProps<typeof tagVariants> & { children: ReactNode; className?: string }) {
  return <span className={cn(tagVariants({ kind }), className)}>{children}</span>;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  children,
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-8 max-w-3xl">
      <div className="eyebrow flex items-center gap-3">
        {index && <span className="font-mono text-xs font-semibold tabular-nums text-navy">{index}</span>}
        {eyebrow && <span>{eyebrow}</span>}
        <span className="h-px w-10 bg-border" aria-hidden />
      </div>
      <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h2>
      {children && <div className="mt-2.5 text-muted-foreground">{children}</div>}
    </div>
  );
}

export type SchematicKind = "tbc" | "vascular" | "pcm" | "prototype";

/** Thin engineering-drawing schematic placeholder on cloud-white drafting paper. */
export function TechnicalSchematic({
  kind,
  caption,
  className,
}: {
  kind: SchematicKind;
  caption: string;
  className?: string;
}) {
  return (
    <figure className={cn("overflow-hidden rounded-md border border-border bg-card", className)}>
      <div className="aspect-video w-full bg-background p-3">
        {kind === "tbc" && (
          <svg viewBox="0 0 320 160" className="h-full w-full" role="img" aria-label={caption}>
            <rect x="10" y="14" width="300" height="28" fill="#E8863A" fillOpacity="0.14" stroke="#E8863A" strokeWidth="1" />
            <text x="20" y="32" fill="#A65814" fontFamily="var(--font-sans)" fontSize="9.5" fontWeight="600">
              O₂ + HOT GAS (1400–1700 °C)
            </text>
            <rect x="10" y="48" width="300" height="58" fill="#EAF4FB" stroke="#0B1F3A" strokeWidth="1" />
            <path d="M160 48 L154 70 L166 86 L158 106" stroke="#E8863A" strokeWidth="1.8" fill="none" />
            <circle cx="159" cy="76" r="14" fill="#CFE6F7" fillOpacity="0.7" stroke="#3E9BE0" strokeWidth="1" strokeDasharray="3 2" />
            {[42, 85, 122, 200, 240, 278].map((x, idx) => (
              <circle key={x} cx={x} cy={66 + (idx % 2) * 20} r="3.5" fill="none" stroke="#0B1F3A" strokeWidth="1.1" />
            ))}
            <text x="180" y="74" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="9" fontWeight="600">
              MoSi₂ + O₂ → SiO₂
            </text>
            <text x="180" y="88" fill="#465B73" fontFamily="var(--font-sans)" fontSize="8.5">
              glassy crack seal (proposed)
            </text>
            <rect x="10" y="112" width="300" height="34" fill="#FFFFFF" stroke="#8C9AAB" strokeWidth="1" />
            <text x="20" y="133" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="9.5" fontWeight="500">
              SUPERALLOY WALL · TARGET ≤ 1000 K
            </text>
          </svg>
        )}
        {kind === "vascular" && (
          <svg viewBox="0 0 320 160" className="h-full w-full" role="img" aria-label={caption}>
            <rect x="8" y="8" width="304" height="144" fill="#FFFFFF" stroke="#D5DCE4" strokeWidth="1" />
            <path d="M14 80 H64" stroke="#3E9BE0" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M64 80 L108 42 M64 80 L108 118" stroke="#3E9BE0" strokeWidth="3.6" strokeLinecap="round" />
            <path d="M108 42 L152 26 M108 42 L152 60 M108 118 L152 100 M108 118 L152 134" stroke="#3E9BE0" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M152 26 H204 M152 60 H204 M152 100 H204 M152 134 H204 M168 26 V134 M188 26 V134" stroke="#3E9BE0" strokeWidth="1.2" />
            <path d="M204 26 L248 60 M204 60 L248 60 M204 100 L248 100 M204 134 L248 100" stroke="#0B1F3A" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M248 60 L282 80 M248 100 L282 80 M282 80 H306" stroke="#E8863A" strokeWidth="3.5" strokeLinecap="round" />
            <text x="16" y="22" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="8.5" fontWeight="600">
              AORTA IN (150 K H₂)
            </text>
            <text x="122" y="146" fill="#465B73" fontFamily="var(--font-sans)" fontSize="8.5">
              MURRAY BRANCHING ≤ 45°
            </text>
            <text x="232" y="22" fill="#A65814" fontFamily="var(--font-sans)" fontSize="8.5" fontWeight="600">
              TO INJECTORS
            </text>
          </svg>
        )}
        {kind === "pcm" && (
          <svg viewBox="0 0 320 160" className="h-full w-full" role="img" aria-label={caption}>
            <line x1="36" y1="132" x2="300" y2="132" stroke="#0B1F3A" strokeWidth="1" />
            <line x1="36" y1="18" x2="36" y2="132" stroke="#0B1F3A" strokeWidth="1" />
            <path d="M36 116 L112 72 H226 L292 34" stroke="#3E9BE0" strokeWidth="2.2" fill="none" />
            <path d="M36 116 L178 24" stroke="#E8863A" strokeWidth="1.6" strokeDasharray="5 4" fill="none" />
            <rect x="112" y="64" width="114" height="16" fill="#CFE6F7" fillOpacity="0.6" />
            <text x="116" y="56" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="8.5" fontWeight="600">
              LATENT HEAT PLATEAU
            </text>
            <text x="184" y="34" fill="#A65814" fontFamily="var(--font-sans)" fontSize="8.5" fontWeight="600">
              WITHOUT PCM
            </text>
            <text x="44" y="28" fill="#465B73" fontFamily="var(--font-sans)" fontSize="8.5">
              TEMP (K)
            </text>
            <text x="232" y="148" fill="#465B73" fontFamily="var(--font-sans)" fontSize="8.5">
              HEAT SPIKE (t)
            </text>
          </svg>
        )}
        {kind === "prototype" && (
          <svg viewBox="0 0 320 160" className="h-full w-full" role="img" aria-label={caption}>
            <rect x="20" y="34" width="118" height="82" rx="4" fill="#EAF4FB" stroke="#0B1F3A" strokeWidth="1" />
            <rect x="36" y="48" width="86" height="54" rx="3" fill="#E8863A" fillOpacity="0.16" stroke="#E8863A" strokeWidth="1" />
            {[46, 62, 78, 94, 110].map((x) => (
              <ellipse key={x} cx={x} cy="75" rx="4" ry="34" fill="none" stroke="#0B1F3A" strokeWidth="1.4" />
            ))}
            <text x="22" y="24" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="8.5" fontWeight="600">
              COPPER COIL + CHAMBER
            </text>
            <line x1="138" y1="62" x2="188" y2="62" stroke="#3E9BE0" strokeWidth="1.4" />
            <line x1="138" y1="88" x2="188" y2="88" stroke="#3E9BE0" strokeWidth="1.4" />
            <rect x="188" y="38" width="112" height="74" rx="4" fill="#FFFFFF" stroke="#0B1F3A" strokeWidth="1" />
            <text x="198" y="57" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="9.5" fontWeight="600">
              ARDUINO UNO
            </text>
            <text x="198" y="74" fill="#465B73" fontFamily="var(--font-sans)" fontSize="8.5">
              2× K-Type + MAX6675
            </text>
            <text x="198" y="89" fill="#465B73" fontFamily="var(--font-sans)" fontSize="8.5">
              16×2 LCD · 2-Ch Relay
            </text>
            <text x="198" y="104" fill="#1D6F4B" fontFamily="var(--font-sans)" fontSize="8.5" fontWeight="600">
              THRESHOLD SAFETY LOGIC
            </text>
            <text x="22" y="142" fill="#465B73" fontFamily="var(--font-sans)" fontSize="8.5">
              LPG / 12 V 30 W HEATER · LOW-COST RIG SCHEMATIC
            </text>
          </svg>
        )}
      </div>
      <figcaption className="border-t border-border bg-surface/60 px-3 py-2 text-xs text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}
