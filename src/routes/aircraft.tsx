import { ArrowRight, Box, ShieldAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { SectionHeading, Tag } from "@/components/site/Labels";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_ASSUMPTIONS,
  coolantProps,
  defaultCoolantInlet,
  defaultInputs,
  runSimulation,
  type EngineType,
} from "@/lib/thermal-model";

interface AircraftVariant {
  id: EngineType;
  name: string;
  tagline: string;
  coolantLabel: string;
  layers: { name: string; active: boolean; detail: string }[];
  integrationNotes: string[];
}

const VARIANTS: AircraftVariant[] = [
  {
    id: "standard",
    name: "Standard Jet Turbine",
    tagline: "Conventional kerosene/Jet-A gas turbine retrofitted with AeroTherm liner & PCM protection.",
    coolantLabel: "Compressed bleed air / regular coolant",
    layers: [
      {
        name: "L1 · Nano-Ceramic TBC (+ MoSi₂ proposed)",
        active: true,
        detail: "Reduces direct heat conduction from 1400–1700 °C combustion gases into the superalloy wall.",
      },
      {
        name: "L2 · Bio-Inspired 3D Vascular Layer",
        active: true,
        detail: "Heat-load-graded Murray branching distributes coolant densely across peak-flux hot zones.",
      },
      {
        name: "L3 · Phase Change Material (PCM)",
        active: true,
        detail: "Absorbs transient latent-heat spikes to shield adjacent avionics and K-type sensor harnesses.",
      },
      {
        name: "LP-Shaft Electric Motor + Battery Pack",
        active: false,
        detail: "Not present in the standard gas-turbine configuration.",
      },
    ],
    integrationNotes: [
      "Targets structural wall temperatures ≤ 1000 K while cutting bleed-air penalties.",
      "Under default 80% load assumptions (300 K inlet, cp = 1005 J/kg·K), steady-state demand exceeds 150 g/s max flow—highlighting why cryogenic hydrogen or lower load is critical.",
      "Independent Hardware/PID Fail-Safe locks valve authority to 100% if wall prediction ≥ 1050 K or a thermocouple fails.",
    ],
  },
  {
    id: "hybrid",
    name: "Hybrid-Electric Aircraft",
    tagline: "Gas turbine core coupled with a low-pressure shaft electric motor/generator and battery thermal pack.",
    coolantLabel: "Regular liquid/air coolant + dedicated motor 3D lattice",
    layers: [
      {
        name: "L1 · Nano-Ceramic TBC",
        active: false,
        detail: "Omitted on the lower-temperature electric powertrain loop; core turbine uses standard shielding.",
      },
      {
        name: "L2 · 3D Vascular & Motor Lattice Cooling",
        active: true,
        detail: "Dedicated additively manufactured 3D lattice sleeve removes copper-winding Joule heat on the LP shaft.",
      },
      {
        name: "L3 · Dual PCM Thermal Buffers",
        active: true,
        detail: "Buffers both engine-nacelle transients and high-discharge takeoff spikes on the traction battery.",
      },
      {
        name: "LP-Shaft Electric Motor/Generator & Battery",
        active: true,
        detail: "Assists climb/takeoff thrust and regenerates electrical power during cruise descent.",
      },
    ],
    integrationNotes: [
      "Combines gas-turbine thermal protection with active electric-motor and battery spike management.",
      "Predictive controller anticipates takeoff power surges 30 s ahead to pre-cool the stator jacket.",
      "Hardware Fail-Safe monitors both combustion-wall and motor-stator thermocouples independently of AI.",
    ],
  },
  {
    id: "hydrogen",
    name: "Hydrogen-Propulsion Aircraft",
    tagline: "Cryogenic hydrogen acts as regenerative coolant inside the 3D vascular liner before combustion.",
    coolantLabel: "Cryogenic Hydrogen (H₂ at 150 K, cp = 14,000 J/kg·K)",
    layers: [
      {
        name: "L1 · Nano-Ceramic TBC (+ MoSi₂ proposed)",
        active: true,
        detail: "Thermal barrier coating shields metallic vascular channels from 1400–1700 °C flame zones.",
      },
      {
        name: "L2 · Regenerative 3D Vascular H₂ Layer",
        active: true,
        detail: "Cold hydrogen absorbs wall heat through aorta → artery → capillary channels, then routes directly to injectors.",
      },
      {
        name: "L3 · Phase Change Material (PCM)",
        active: true,
        detail: "Provides passive thermal inertia during rapid throttle transients and fuel-flow lags.",
      },
      {
        name: "Regenerative Fuel Pre-Heat Loop",
        active: true,
        detail: "Waste wall heat increases fuel enthalpy prior to injection, turning cooling into net cycle recovery.",
      },
    ],
    integrationNotes: [
      "Hydrogen's high specific heat (14,000 J/kg·K) and 150 K inlet reduce required mass flow to ~9.95 g/s at 80% load—well within the 15 g/s design budget.",
      "First-order 2-D simulation shows 1101 K peak wall temperature at 10 g/s vs 1667 K for 24 straight channels.",
      "Hardware/PID Fail-Safe guarantees immediate 100% H₂ cooling flow on over-temperature or sensor fault.",
    ],
  },
];

export default function AircraftPage() {
  const [selected, setSelected] = useState<EngineType>("hybrid");
  const variant = VARIANTS.find((v) => v.id === selected) ?? VARIANTS[1]!;

  const simSnapshot = useMemo(() => {
    const inp = defaultInputs(selected);
    const res = runSimulation(inp, DEFAULT_ASSUMPTIONS);
    const props = coolantProps(selected, DEFAULT_ASSUMPTIONS);
    return { inp, res, props };
  }, [selected]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <SectionHeading eyebrow="Aircraft Systems" title="Propulsion & airframe thermal integration">
        <p>
          Compare how AeroTherm&apos;s three-layer thermal protection, coolant loops, and independent Hard Fail-Safe
          integrate into Standard, Hybrid-Electric, and Hydrogen aircraft architectures.
        </p>
      </SectionHeading>

      {/* Architecture switcher */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Aircraft propulsion architecture">
        {VARIANTS.map((v) => (
          <Button
            key={v.id}
            role="tab"
            aria-selected={v.id === selected}
            variant={v.id === selected ? "selected" : "panel"}
            onClick={() => setSelected(v.id)}
          >
            {v.name}
          </Button>
        ))}
      </div>

      {/* Main split: Cutaway diagram + Live thermal model specs */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="panel overflow-hidden p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-2xl font-semibold">{variant.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{variant.tagline}</p>
            </div>
            <Tag kind="simulation">Conceptual airframe layout</Tag>
          </div>

          <figure className="mt-5 overflow-hidden rounded-md border border-border bg-background">
            <div className="p-4">
              <AircraftCutawaySvg engine={selected} />
            </div>
            <figcaption className="border-t border-border bg-surface/60 px-3.5 py-2 text-xs text-muted-foreground">
              Fig. A1 — Conceptual {variant.name.toLowerCase()} thermal layout (schematic placeholder, not to scale).
            </figcaption>
          </figure>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="font-mono text-xs text-muted-foreground">
              Coolant: <span className="text-foreground">{variant.coolantLabel}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="hero" size="sm">
                <Link to={`/simulation?engine=${selected}`}>
                  Simulate {variant.name.split(" ")[0]} <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="panel" size="sm">
                <Link to="/3d-studio">
                  <Box /> Inspect in 3D Studio
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Right column: Deterministic Thermal Envelope at 80% Load */}
        <div className="space-y-5">
          <div className="panel p-5">
            <p className="eyebrow">Model parameters at 80% load</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <MetricTile
                label="Coolant inlet"
                value={`${defaultCoolantInlet(selected)} K`}
              />
              <MetricTile
                label="Specific heat cp"
                value={`${simSnapshot.props.cp.toLocaleString()} J/kg·K`}
              />
              <MetricTile
                label="Max available flow"
                value={`${simSnapshot.props.mdotMaxGs} g/s`}
              />
              <MetricTile
                label="Required flow (1000 K)"
                value={
                  simSnapshot.res.mdotReqGs !== null
                    ? `${simSnapshot.res.mdotReqGs.toFixed(2)} g/s`
                    : "n/a"
                }
                highlight={simSnapshot.res.insufficientCapacity ? "danger" : "primary"}
              />
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              {simSnapshot.res.insufficientCapacity
                ? `At 80% load (${simSnapshot.res.qIn.toFixed(0)} W), required cooling is ${simSnapshot.res.requiredCoolingPct?.toFixed(1)}% of max flow — exceeding the ${simSnapshot.props.mdotMaxGs} g/s capacity.`
                : `At 80% load (${simSnapshot.res.qIn.toFixed(0)} W), required cooling is ${simSnapshot.res.requiredCoolingPct?.toFixed(1)}% of max flow — safely within the ${simSnapshot.props.mdotMaxGs} g/s regenerative capacity.`}
            </p>
          </div>

          <div className="panel p-5">
            <p className="eyebrow">Subsystem architecture</p>
            <ul className="mt-3 space-y-3">
              {variant.layers.map((layer) => (
                <li
                  key={layer.name}
                  className="rounded-lg border border-border bg-background/50 p-3.5 text-sm"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium text-foreground">{layer.name}</span>
                    <span
                      className={`font-mono text-[11px] uppercase ${
                        layer.active ? "text-safe" : "text-muted-foreground"
                      }`}
                    >
                      {layer.active ? "Active" : "Omitted"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{layer.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Integration notes & mandatory safety architecture */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="panel p-6">
          <p className="eyebrow">Engineering integration notes</p>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
            {variant.integrationNotes.map((note) => (
              <li key={note} className="rounded-md border border-border bg-background/40 px-3.5 py-2.5">
                {note}
              </li>
            ))}
          </ul>
        </div>
        <div className="panel border-danger/45 p-6">
          <div className="flex items-center gap-2 text-danger">
            <ShieldAlert className="size-5 shrink-0" />
            <h3 className="font-display text-lg font-semibold">Mandatory Fail-Safe Rule</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Across all three aircraft configurations, the predictive AI controller never holds sole authority over
            propulsion cooling. An independent hardware/PID threshold circuit continuously reads wall thermocouples and
            overrides cooling valves to <strong className="text-foreground">100% flow</strong> whenever temperature
            approaches critical limits (T_limit + 50 K) or a sensor/communication fault occurs.
          </p>
        </div>
      </div>
    </div>
  );
}

function MetricTile({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: "primary" | "danger";
}) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
          highlight === "danger"
            ? "text-danger"
            : highlight === "primary"
              ? "text-primary"
              : "text-foreground"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function AircraftCutawaySvg({ engine }: { engine: EngineType }) {
  const isHydrogen = engine === "hydrogen";
  const isHybrid = engine === "hybrid";

  return (
    <svg
      viewBox="0 0 640 310"
      className="w-full"
      role="img"
      aria-label={`Conceptual ${engine} aircraft thermal protection layout`}
    >
      {/* Aircraft fuselage silhouette (top-down technical drawing) */}
      <path
        d="M55 155 C75 130 140 124 220 124 L495 128 C550 130 585 144 595 155 C585 166 550 180 495 182 L220 186 C140 186 75 180 55 155 Z"
        fill="#EAF4FB"
        stroke="#0B1F3A"
        strokeWidth="1.4"
      />
      {/* Swept wings */}
      <path
        d="M250 124 L355 24 L405 24 L355 126 Z"
        fill="#FFFFFF"
        stroke="#0B1F3A"
        strokeWidth="1.2"
      />
      <path
        d="M250 186 L355 286 L405 286 L355 184 Z"
        fill="#FFFFFF"
        stroke="#0B1F3A"
        strokeWidth="1.2"
      />
      {/* Tailplane */}
      <path
        d="M520 132 L575 76 L595 76 L565 136 Z"
        fill="#FFFFFF"
        stroke="#8C9AAB"
        strokeWidth="1.1"
      />
      <path
        d="M520 178 L575 234 L595 234 L565 174 Z"
        fill="#FFFFFF"
        stroke="#8C9AAB"
        strokeWidth="1.1"
      />

      {/* Fuselage internal subsystem: Hydrogen Cryo Tank OR Hybrid Battery+PCM Pack */}
      {isHydrogen && (
        <g>
          <rect
            x="385"
            y="135"
            width="115"
            height="40"
            rx="16"
            fill="#CFE6F7"
            stroke="#3E9BE0"
            strokeWidth="1.5"
          />
          <text x="442" y="159" textAnchor="middle" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="9.5" fontWeight="600">
            CRYO H₂ TANK
          </text>
          {/* Regenerative coolant feed lines to both nacelles */}
          <path
            d="M385 145 L335 145 L305 86"
            stroke="#3E9BE0"
            strokeWidth="2.2"
            fill="none"
            className="animate-flow"
          />
          <path
            d="M385 165 L335 165 L305 224"
            stroke="#3E9BE0"
            strokeWidth="2.2"
            fill="none"
            className="animate-flow"
          />
        </g>
      )}

      {isHybrid && (
        <g>
          <rect
            x="365"
            y="136"
            width="125"
            height="38"
            rx="4"
            fill="#CFE6F7"
            stroke="#0B1F3A"
            strokeWidth="1.4"
          />
          <text x="427" y="159" textAnchor="middle" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="9.5" fontWeight="600">
            BATTERY + PCM PACK
          </text>
          {/* High-voltage power + cooling bus to wing motors */}
          <path d="M365 146 L315 146 L295 86" stroke="#3E9BE0" strokeWidth="1.8" fill="none" />
          <path d="M365 164 L315 164 L295 224" stroke="#3E9BE0" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {/* Cockpit AI + Independent Hardware Fail-Safe Controller */}
      <rect
        x="115"
        y="138"
        width="105"
        height="34"
        rx="4"
        fill="#FFFFFF"
        stroke="#B8332A"
        strokeWidth="1.3"
      />
      <text x="167" y="153" textAnchor="middle" fill="#0B1F3A" fontFamily="var(--font-sans)" fontSize="8.5" fontWeight="600">
        AI + HARD FAIL-SAFE
      </text>
      <text x="167" y="165" textAnchor="middle" fill="#B8332A" fontFamily="var(--font-sans)" fontSize="8" fontWeight="600">
        PID OVERRIDE BUS
      </text>

      {/* Sensor bus lines from cockpit to nacelles */}
      <path d="M220 148 L255 148 L272 86" stroke="#B8332A" strokeWidth="1.1" strokeDasharray="4 3" fill="none" />
      <path d="M220 162 L255 162 L272 224" stroke="#B8332A" strokeWidth="1.1" strokeDasharray="4 3" fill="none" />

      {/* Port & Starboard Wing Engine Nacelles with Triple-Layer AeroTherm cutaway */}
      {[72, 210].map((y, idx) => (
        <g key={y}>
          <rect
            x="252"
            y={y}
            width="92"
            height="28"
            rx="8"
            fill="#FFFFFF"
            stroke="#0B1F3A"
            strokeWidth="1.5"
          />
          {/* Combustion hot core — orange strictly for heat */}
          <rect x="276" y={y + 8} width="46" height="12" rx="3" fill="#E8863A" fillOpacity="0.82" />
          {/* L1 TBC dashed outline */}
          {!isHybrid && (
            <rect
              x="272"
              y={y + 5}
              width="54"
              height="18"
              rx="4"
              fill="none"
              stroke="#0B1F3A"
              strokeWidth="1.1"
              strokeDasharray="3 2"
            />
          )}
          {/* Hybrid LP-shaft motor coil */}
          {isHybrid && (
            <rect
              x="258"
              y={y + 6}
              width="20"
              height="16"
              rx="2"
              fill="#CFE6F7"
              stroke="#3E9BE0"
              strokeWidth="1.2"
            />
          )}
          {/* L3 PCM outer shield */}
          <line x1="264" y1={y - 3} x2="334" y2={y - 3} stroke="#3E9BE0" strokeWidth="2.2" />
          <line x1="264" y1={y + 31} x2="334" y2={y + 31} stroke="#3E9BE0" strokeWidth="2.2" />
          <text
            x="298"
            y={idx === 0 ? y - 10 : y + 44}
            textAnchor="middle"
            fill="#0B1F3A"
            fontFamily="var(--font-sans)"
            fontSize="9"
            fontWeight="600"
          >
            {isHybrid ? "TURBINE + MOTOR 3D LATTICE" : isHydrogen ? "REGENERATIVE H₂ 3D VASCULAR" : "L1 TBC + L2 3D + L3 PCM"}
          </text>
        </g>
      ))}
    </svg>
  );
}
