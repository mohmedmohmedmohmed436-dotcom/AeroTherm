/** Conceptual cross-section of the three AeroTherm layers (not to scale). */
export function LayerDiagram() {
  return (
    <figure className="overflow-hidden rounded-md border border-border bg-card p-4 text-navy">
      <svg
        viewBox="0 0 420 300"
        className="w-full"
        role="img"
        aria-label="Conceptual cross-section of the three AeroTherm layers"
      >
        <defs>
          <linearGradient id="ld-gas-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E8863A" stopOpacity="0.34" />
            <stop offset="1" stopColor="#E8863A" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        {/* hot gas */}
        <rect x="0" y="0" width="420" height="70" fill="url(#ld-gas-light)" stroke="#E8863A" strokeWidth="0.8" />
        {[40, 120, 200, 280, 360].map((x) => (
          <path
            key={x}
            d={`M${x} 12 q10 14 0 28 q-10 14 0 28`}
            stroke="#E8863A"
            strokeWidth="1.5"
            fill="none"
            opacity="0.7"
          />
        ))}
        <text x="12" y="23" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600">
          HOT GAS · 1400–1700 °C
        </text>
        {/* Layer 1 TBC */}
        <rect x="0" y="70" width="420" height="34" fill="#F7FAFD" stroke="#0B1F3A" strokeWidth="0.9" />
        {Array.from({ length: 36 }).map((_, i) => (
          <circle
            key={i}
            cx={10 + i * 11.4}
            cy={87 + (i % 3) * 4 - 4}
            r="1.3"
            fill="#8C9AAB"
          />
        ))}
        <text x="12" y="91" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="600">
          L1 · NANO-CERAMIC TBC (+ MoSi₂ proposed)
        </text>
        {/* wall */}
        <rect x="0" y="104" width="420" height="16" fill="#D5DCE4" stroke="#8C9AAB" strokeWidth="0.6" />
        {/* Layer 2 vascular */}
        <rect x="0" y="120" width="420" height="96" fill="#EAF4FB" stroke="#0B1F3A" strokeWidth="0.9" />
        <path d="M0 168 H70" stroke="#3E9BE0" strokeWidth="5.5" />
        <path
          d="M70 168 C110 168 110 140 150 140 M70 168 C110 168 110 196 150 196"
          stroke="#3E9BE0"
          strokeWidth="3.5"
          fill="none"
        />
        <path
          d="M150 140 C175 140 175 130 200 130 M150 140 C175 140 175 152 200 152 M150 196 C175 196 175 184 200 184 M150 196 C175 196 175 206 200 206"
          stroke="#3E9BE0"
          strokeWidth="2.2"
          fill="none"
        />
        <path
          d="M200 130 H300 M200 152 H300 M200 184 H300 M200 206 H300 M220 130 V206 M245 130 V206 M270 130 V206 M295 130 V206"
          stroke="#3E9BE0"
          strokeWidth="1.1"
          fill="none"
        />
        <path
          d="M300 130 C340 130 340 168 380 168 M300 206 C340 206 340 168 380 168 M380 168 H420"
          stroke="#0B1F3A"
          strokeWidth="2.4"
          fill="none"
        />
        <path
          d="M0 168 H70 M70 168 C110 168 110 140 150 140 M380 168 H420"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          fill="none"
          className="animate-flow"
          opacity="0.75"
        />
        <text x="12" y="138" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="600">
          L2 · 3D VASCULAR COOLING
        </text>
        <text x="12" y="208" fill="#465B73" fontFamily="var(--font-sans)" fontSize="9">
          aorta → arteries → capillaries → vein
        </text>
        {/* Layer 3 PCM */}
        <rect x="0" y="216" width="420" height="40" fill="#CFE6F7" stroke="#0B1F3A" strokeWidth="0.9" />
        {Array.from({ length: 14 }).map((_, i) => (
          <rect
            key={i}
            x={10 + i * 29}
            y="226"
            width="18"
            height="20"
            rx="2"
            fill="#F7FAFD"
            stroke="#8C9AAB"
            strokeWidth="0.8"
          />
        ))}
        <text x="12" y="240" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="600">
          L3 · PHASE CHANGE MATERIAL
        </text>
        <rect x="0" y="256" width="420" height="44" fill="#F7FAFD" stroke="#D5DCE4" strokeWidth="0.8" />
        <text x="12" y="282" fill="#465B73" fontFamily="var(--font-sans)" fontSize="10" fontWeight="500">
          PROTECTED STRUCTURE · SENSORS · ELECTRONICS
        </text>
      </svg>
      <figcaption className="mt-3 border-t border-border pt-2.5 text-xs text-muted-foreground">
        Fig. 1 — Conceptual cross-section of the three AeroTherm layers (schematic placeholder, not to scale).
      </figcaption>
    </figure>
  );
}
