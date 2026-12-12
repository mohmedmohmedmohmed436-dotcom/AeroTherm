import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Tag, TechnicalSchematic } from "@/components/site/Labels";
import { LayerDiagram } from "@/components/site/LayerDiagram";
import { ResultBarChart } from "@/components/site/ResultBarChart";
import { Button } from "@/components/ui/button";

const SECTIONS = [
  ["problem", "Problem"],
  ["goals", "Goals"],
  ["layers", "Three layers"],
  ["comparison", "Standard vs Hybrid"],
  ["prototype", "Prototype"],
  ["results", "Results"],
  ["discussion", "Discussion"],
  ["limitations", "Limitations"],
  ["conclusion", "Conclusion"],
  ["novelty", "Novelty"],
  ["future", "Future work"],
  ["references", "References"],
  ["acknowledgements", "Acknowledgements"],
] as const;

function Ref({ n }: { n: number }) {
  return (
    <a href={`#ref-${n}`} className="font-mono text-xs text-[#1E6BA5] hover:underline">
      [{n}]
    </a>
  );
}

/**
 * Editorial technical section with a left numbered rail (desktop) and alternating light surfaces.
 */
function RailSection({
  id,
  index,
  eyebrow,
  title,
  subtitle,
  band = "cloud",
  children,
}: {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  band?: "cloud" | "pale";
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-32 border-t border-border py-14 sm:py-18 ${
        band === "pale" ? "bg-surface" : "bg-background"
      }`}
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12">
        {/* Left numbered section rail */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <div className="flex items-baseline gap-3 lg:flex-col lg:gap-1">
            <span className="font-mono text-2xl font-semibold tabular-nums text-navy">{index}</span>
            <span className="eyebrow">{eyebrow}</span>
          </div>
          <div className="mt-3 hidden h-px w-12 bg-border lg:block" aria-hidden />
        </div>

        {/* Section body */}
        <div className="min-w-0">
          <h2 className="text-3xl font-bold text-navy sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-7">{children}</div>
        </div>
      </div>
    </section>
  );
}

export default function ProjectPage() {
  return (
    <div>
      <Hero />
      <nav
        aria-label="Sections"
        className="sticky top-16 z-30 border-y border-border bg-surface"
      >
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
          {SECTIONS.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="shrink-0 whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-raised hover:text-navy"
            >
              {label}
            </a>
          ))}
        </div>
      </nav>
      <Problem />
      <Goals />
      <Layers />
      <Comparison />
      <Prototype />
      <Results />
      <Discussion />
      <Limitations />
      <ConclusionAndNovelty />
      <FutureWork />
      <References />
      <Acknowledgements />
    </div>
  );
}

function Hero() {
  const headlineMetrics = [
    {
      big: "1101 K vs 1667 K",
      text: "Peak wall temperature, 3D vascular layer vs 24 straight channels, same coolant flow (10 g/s)",
      tag: "2-D simulation",
      heat: true,
    },
    {
      big: "12.3 g/s vs 30.0 g/s",
      text: "Coolant needed to stay below 1000 K, 3D layer vs 24 straight channels",
      tag: "2-D simulation",
      heat: false,
    },
    {
      big: "35% vs 40%",
      text: "Cooling used by the predictive controller vs a tuned PID",
      tag: "Simulation",
      heat: false,
    },
  ];

  return (
    <section className="bg-hero-sky">
      {/* Upper deep-navy hero band */}
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 pt-12 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:pt-16">
        <div className="text-[#F7FAFD]">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-[#3E9BE0]">
            Engineering Project
          </p>
          <h1 className="mt-2 text-5xl font-bold leading-[1.02] text-[#F7FAFD] sm:text-6xl lg:text-7xl">
            AeroTherm
          </h1>
          <p className="mt-3 font-display text-xl font-semibold text-[#CFE6F7] sm:text-2xl">
            A Triple-Hybrid Thermal Protection System for Hybrid-Electric Aircraft
          </p>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#EAF4FB]">
            A 3-layer thermal protection system with a 3D vascular cooling layer and predictive cooling control.
            Results from first-order 2-D simulations.
          </p>
          <p className="mt-5 border-l-2 border-[#3E9BE0] pl-3.5 text-sm text-[#CFE6F7]">
            Triple-Hybrid = 3 protective layers + a hybrid-electric version + predictive control.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="hero" size="lg">
              <Link to="/simulation">
                Open AI Simulation <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-[#8C9AAB] bg-[#0B1F3A]/40 text-[#F7FAFD] hover:border-[#3E9BE0] hover:bg-[#153156] hover:text-white"
            >
              <Link to="/3d-studio">3D Studio</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-[#8C9AAB] bg-[#0B1F3A]/40 text-[#F7FAFD] hover:border-[#3E9BE0] hover:bg-[#153156] hover:text-white"
            >
              <Link to="/aircraft">Aircraft Systems</Link>
            </Button>
          </div>
        </div>
        <LayerDiagram />
      </div>

      {/* Lower sky-blue transition: unified horizontal simulation readout strip */}
      <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        <div className="grid divide-y divide-border overflow-hidden rounded-md border border-border bg-card md:grid-cols-3 md:divide-x md:divide-y-0">
          {headlineMetrics.map((m) => (
            <div key={m.big} className="p-5 sm:p-6">
              <Tag kind="simulation">{m.tag}</Tag>
              <p
                className={`mt-2 font-mono text-2xl font-semibold tabular-nums sm:text-3xl ${
                  m.heat ? "text-heat" : "text-navy"
                }`}
              >
                {m.big}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs font-medium text-navy/80">
          All figures come from first-order 2-D simulations, not CFD and not experimental data.
        </p>
      </div>
    </section>
  );
}

function Problem() {
  return (
    <RailSection
      id="problem"
      index="01"
      eyebrow="Problem statement"
      title="Turbines run hotter than their metal can survive"
      band="cloud"
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)]">
        <div className="space-y-4 text-sm leading-relaxed text-foreground">
          <p>
            Modern turbines run at gas temperatures above the melting limits of their metal parts; they survive only
            because of ceramic thermal barrier coatings and internal cooling <Ref n={1} />.
          </p>
          <p className="border-t border-border pt-4">
            Cooling uses a large share of compressed air: about{" "}
            <span className="font-mono tabular-nums font-medium">20–25%</span> of high-pressure compressor flow in
            modern aircraft engines <Ref n={2} />, and up to{" "}
            <span className="font-mono tabular-nums font-medium">20–30%</span> in some designs <Ref n={1} />. This air
            does no work in the engine, so cooling directly affects engine performance <Ref n={2} />.
          </p>
          <p className="border-t border-border pt-4">
            Coatings reduce the cooling air needed. Cutting vane cooling from{" "}
            <span className="font-mono tabular-nums font-medium">10%</span> to{" "}
            <span className="font-mono tabular-nums font-medium">5%</span> of mainstream air can reduce NOx by almost{" "}
            <span className="font-mono tabular-nums font-medium">25%</span> at the same turbine inlet temperature{" "}
            <Ref n={3} />.
          </p>
        </div>

        {/* Margin side note — orange left border used strictly for temperature data */}
        <aside className="self-start border-l-2 border-heat bg-surface p-5">
          <p className="font-display text-lg font-bold text-navy">Gas temperature is not metal temperature</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Combustion gas temperature (<span className="font-mono tabular-nums text-heat">1400–1700 °C</span>) is not
            metal temperature. The design target is to keep the structural wall below{" "}
            <span className="font-mono tabular-nums font-semibold text-navy">1000 K</span>.
          </p>
        </aside>
      </div>
    </RailSection>
  );
}

function Goals() {
  const goals = [
    "Keep wall temperature at or below 1000 K.",
    "Reduce coolant flow compared with fixed cooling, using predictive control.",
    "Distribute flow evenly across channels (manifold-to-channel pressure-drop ratio ≤ 0.10).",
    "Design the cooling layer for additive manufacturing.",
    "Keep an independent hard safety layer that does not depend on the AI.",
  ];
  return (
    <RailSection id="goals" index="02" eyebrow="Engineering goals" title="Measurable goals" band="pale">
      <ol className="divide-y divide-border border-y border-border bg-card">
        {goals.map((g, i) => (
          <li key={g} className="grid grid-cols-[3rem_1fr] items-baseline gap-4 px-5 py-4 text-sm leading-relaxed">
            <span className="font-mono text-sm font-semibold tabular-nums text-[#1E6BA5]">
              G{String(i + 1).padStart(2, "0")}
            </span>
            <span className="text-foreground">{g}</span>
          </li>
        ))}
      </ol>
    </RailSection>
  );
}

function Layers() {
  return (
    <RailSection
      id="layers"
      index="03"
      eyebrow="Three-layer architecture"
      title="Three protective layers"
      band="cloud"
    >
      <div className="divide-y divide-border border-y border-border">
        {/* Layer 1 */}
        <article className="grid items-start gap-6 py-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div>
            <p className="eyebrow">Layer 1 · Thermal barrier</p>
            <h3 className="mt-1 text-2xl font-bold">Nano-ceramic thermal barrier coating</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              Reduces heat conduction into the structural wall.
            </p>
            <div className="mt-4 border-l-2 border-border pl-4 text-sm">
              <Tag kind="proposed">Proposed · not built</Tag>
              <p className="mt-1.5 leading-relaxed text-muted-foreground">
                A self-healing MoSi₂ additive: when a crack lets oxygen in, MoSi₂ oxidizes into glassy silica (SiO₂)
                that softens and flows to fill the crack.
              </p>
            </div>
          </div>
          <TechnicalSchematic
            kind="tbc"
            caption="Fig. 2 — Conceptual schematic placeholder: Layer 1 TBC & MoSi₂ self-healing mechanism (not to scale)."
          />
        </article>

        {/* Layer 2 */}
        <article className="grid items-start gap-6 py-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className="lg:order-2">
            <p className="eyebrow">Layer 2 · Active heat removal</p>
            <h3 className="mt-1 text-2xl font-bold">Bio-inspired 3D vascular cooling layer</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              Coolant enters an inlet manifold (aorta), splits into primary channels (arteries), secondary channels
              (arterioles) and a fine cross-linked network (capillaries), is collected by venules and an outlet manifold
              (vein), then goes to the injectors.
            </p>
            <dl className="mt-4 space-y-2 border-t border-border pt-3 text-sm text-muted-foreground">
              <div>
                <dt className="inline font-semibold text-navy">Hydrogen version: </dt>
                <dd className="inline">
                  hydrogen is the regenerative coolant—it absorbs heat, then burns as fuel, recovering thermal energy.
                </dd>
              </div>
              <div>
                <dt className="inline font-semibold text-navy">Graded: </dt>
                <dd className="inline">
                  vessel size and density peak where heat flux is highest; branching follows Murray&apos;s law.
                </dd>
              </div>
              <div>
                <dt className="inline font-semibold text-navy">Additive manufacturing: </dt>
                <dd className="inline">
                  hollow channels with branches <span className="font-mono tabular-nums">≤ 45°</span>.
                </dd>
              </div>
            </dl>
          </div>
          <div className="lg:order-1">
            <TechnicalSchematic
              kind="vascular"
              caption="Fig. 3 — Conceptual schematic placeholder: graded 3D vascular branching network (not to scale)."
            />
          </div>
        </article>

        {/* Layer 3 */}
        <article className="grid items-start gap-6 py-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div>
            <p className="eyebrow">Layer 3 · Transient buffer</p>
            <h3 className="mt-1 text-2xl font-bold">Phase change material (PCM)</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              Absorbs latent heat at near-constant temperature to buffer thermal spikes and protect sensors and
              electronics. The melting point must be chosen to match the protected component&apos;s thermal limit.
            </p>
          </div>
          <TechnicalSchematic
            kind="pcm"
            caption="Fig. 4 — Conceptual schematic placeholder: PCM latent-heat spike buffering curve (not to scale)."
          />
        </article>
      </div>
    </RailSection>
  );
}

function Comparison() {
  const rows: [string, string, string][] = [
    ["Nano-ceramic layer", "Yes", "No"],
    ["3D layer coolant", "Liquid hydrogen", "Regular coolant"],
    ["PCM layer", "Yes", "Yes"],
    ["Electric motor/generator on the low-pressure shaft", "No", "Yes"],
    ["Motor cooling", "—", "Own 3D lattice + PCM layer"],
    ["Battery", "No", "Yes"],
  ];
  return (
    <RailSection id="comparison" index="04" eyebrow="Configurations" title="Standard vs Hybrid" band="pale">
      <div className="overflow-x-auto rounded-md border border-border bg-card">
        <table className="w-full min-w-[540px] text-left text-sm">
          <thead className="border-b border-border bg-surface-raised/60 text-xs font-semibold uppercase tracking-wider text-navy">
            <tr>
              <th className="px-5 py-3">Feature</th>
              <th className="px-5 py-3">Standard</th>
              <th className="px-5 py-3 text-[#1E6BA5]">Hybrid</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([f, s, h]) => (
              <tr key={f} className="border-t border-border">
                <td className="px-5 py-3 font-medium text-navy">{f}</td>
                <td className="px-5 py-3 text-muted-foreground">{s}</td>
                <td className="px-5 py-3 text-muted-foreground">{h}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </RailSection>
  );
}

function Prototype() {
  const parts = [
    "Nested soda-can combustion chamber",
    "Small front/rear turbine blades",
    "Copper helical regenerative coil",
    "LPG gas instead of liquid hydrogen (liquid hydrogen is unavailable and unsafe)",
    "3D-printer cartridge heater 12V 30W as thermal load",
    "Two K-type thermocouples (chamber core and coil) with MAX6675 modules (up to ~1024 °C)",
    "Arduino Uno",
    "16×2 I2C LCD",
    "2-channel relay",
  ];
  return (
    <RailSection id="prototype" index="05" eyebrow="Prototype test rig" title="Low-cost test rig" band="cloud">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.95fr)]">
        <div>
          <h3 className="text-xl font-bold text-navy">Bill of components</h3>
          <ol className="mt-3 divide-y divide-border border-y border-border bg-card">
            {parts.map((p, idx) => (
              <li key={p} className="flex items-baseline gap-3 px-4 py-2.5 text-sm">
                <span className="font-mono text-xs tabular-nums text-silver">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 space-y-2 text-sm text-muted-foreground">
            <p>
              The ceramic and PCM layers are <strong className="text-navy">NOT built</strong> in the prototype. The rig
              runs threshold-based control, not the AI model.
            </p>
            <p>Design inspired by the AB Tech Gexpo YouTube channel.</p>
          </div>
        </div>

        {/* Margin column: planned protocol, safety, schematic */}
        <div className="space-y-5">
          <div className="border-l-2 border-primary bg-surface p-4">
            <Tag kind="planned">Planned experiment</Tag>
            <p className="mt-2 text-sm leading-relaxed text-foreground">
              Compare no cooling, copper coil, and coil + thermal layer, 3 repetitions each, reporting mean and standard
              deviation.
            </p>
          </div>
          <div className="border-l-2 border-danger bg-card p-4 border-y border-r border-border">
            <p className="text-xs font-semibold uppercase tracking-wider text-danger">Safety</p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Working with adult supervision, leak testing, and a fire extinguisher on hand.
            </p>
          </div>
          <TechnicalSchematic
            kind="prototype"
            caption="Fig. 5 — Conceptual schematic placeholder: Arduino Uno + MAX6675 + copper coil rig (not to scale)."
          />
        </div>
      </div>
    </RailSection>
  );
}

function Results() {
  return (
    <RailSection
      id="results"
      index="06"
      eyebrow="Results"
      title="Results (all from simulation)"
      subtitle="Nothing here is experimentally measured on the final system."
      band="pale"
    >
      <div className="space-y-10">
        {/* Part A: 3D vascular layer */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <h3 className="text-2xl font-bold text-navy">a) 3D vascular layer</h3>
            <Tag kind="simulation">First-order 2-D wall simulation · not CFD</Tag>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Assumptions: hydrogen gas <span className="font-mono tabular-nums">~150 K</span> at{" "}
            <span className="font-mono tabular-nums">3 MPa</span>,{" "}
            <span className="font-mono tabular-nums">10 g/s</span>, peak heat flux{" "}
            <span className="font-mono tabular-nums">0.8 MW/m²</span>.
          </p>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <ResultBarChart
              title="Peak wall temperature at 10 g/s"
              unit="K"
              yLabel="Peak wall temperature (K)"
              baselineTone="heat"
              figureCaption="Fig. 6 — First-order 2-D simulation: peak wall temperature at 10 g/s hydrogen flow."
              reference={{ value: 1000, label: "1000 K limit" }}
              data={[
                { name: "3D layer", value: 1101, highlight: true },
                { name: "24 straight", value: 1667 },
                { name: "48 straight", value: 1128 },
              ]}
            />
            <ResultBarChart
              title="Coolant needed to stay below 1000 K"
              unit="g/s"
              yLabel="Coolant flow (g/s)"
              baselineTone="neutral"
              figureCaption="Fig. 7 — First-order 2-D simulation: mass flow required to hold wall below 1000 K."
              data={[
                { name: "3D layer", value: 12.3, highlight: true },
                { name: "24 straight", value: 30.0 },
                { name: "48 straight", value: 12.4 },
              ]}
            />
          </div>

          <div className="mt-5 grid divide-y divide-border rounded-md border border-border bg-card md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Hot-zone temperature spread
              </p>
              <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-navy">
                126 K <span className="font-sans text-sm font-normal text-muted-foreground">(3D layer)</span> vs 181 K{" "}
                <span className="font-sans text-sm font-normal text-muted-foreground">(straight channels)</span>
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pressure drop</p>
              <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-navy">
                580 Pa <span className="font-sans text-sm font-normal text-muted-foreground">(3D layer)</span> vs 185
                Pa <span className="font-sans text-sm font-normal text-muted-foreground">(straight channels)</span>
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-2 border-l-2 border-border pl-4 text-sm text-muted-foreground">
            <li>
              Against 48 channels the gain is small; the main benefit is a more uniform temperature at the cost of
              higher pressure drop.
            </li>
            <li className="font-medium text-heat">1101 K at 10 g/s is still above the 1000 K limit.</li>
            <li>
              Sensitivity: results depend on the assumed wall conduction thickness (at 2 mm the 48-channel design is
              better, at 3 mm they are equal, at 5 mm the 3D layer is better).
            </li>
          </ul>
        </div>

        {/* Part B: Predictive control */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <h3 className="text-2xl font-bold text-navy">b) Predictive control</h3>
            <Tag kind="simulation">Simulation</Tag>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Python, gradient boosting, <span className="font-mono tabular-nums">30 s</span> look-ahead, trained on
            simulated data. Target <span className="font-mono tabular-nums">330 °C</span>.
          </p>
          <div className="mt-5 grid items-start gap-6 lg:grid-cols-[1.25fr_0.95fr]">
            <ResultBarChart
              title="Mean cooling used"
              unit="%"
              yLabel="Mean cooling (% of max)"
              baselineTone="neutral"
              figureCaption="Fig. 8 — Control simulation: mean cooling command across Fixed, Tuned PID, and AI predictive."
              data={[
                { name: "Fixed", value: 100 },
                { name: "Tuned PID", value: 40 },
                { name: "AI", value: 35, highlight: true },
              ]}
            />
            <aside className="space-y-4">
              <div className="border-l-2 border-heat bg-card p-4 text-sm">
                The AI exceeded the target by up to{" "}
                <strong className="font-mono tabular-nums text-navy">3 °C for 78 s</strong>; the PID did not.
              </div>
              <div className="border-l-2 border-border bg-card p-4 text-sm text-muted-foreground">
                This does not show that the AI is better than the PID. Rig validation is future work.
              </div>
            </aside>
          </div>
        </div>
      </div>
    </RailSection>
  );
}

function Discussion() {
  return (
    <RailSection
      id="discussion"
      index="07"
      eyebrow="Discussion"
      title="What the simulations suggest"
      band="cloud"
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-bold text-navy">3D layer vs 24 and 48 channels</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              With 24 straight channels, coolant passages are spaced far apart, so heat must travel further through the
              wall between channels, and the peak rises (<span className="font-mono tabular-nums">1667 K</span>). The
              graded 3D network places more, finer passages where heat flux is highest, which lowered the peak to{" "}
              <span className="font-mono tabular-nums">1101 K</span>. With 48 channels the passages are already close
              together, so the difference shrinks (<span className="font-mono tabular-nums">1128 K</span> vs{" "}
              <span className="font-mono tabular-nums">1101 K</span>). The 3D layer&apos;s main advantage then is a more
              uniform hot zone, paid for with a higher pressure drop.
            </p>
          </div>
          <div className="border-t border-border pt-6">
            <h3 className="text-xl font-bold text-navy">Why the AI saved cooling but overshot</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              The predictive controller looks <span className="font-mono tabular-nums">30 s</span> ahead, so it can
              reduce cooling when it expects the temperature to stay below target, which lowered mean cooling to{" "}
              <span className="font-mono tabular-nums">35%</span>. When its prediction is slightly wrong, the correction
              comes late, which explains the <span className="font-mono tabular-nums">3 °C</span> overshoot for{" "}
              <span className="font-mono tabular-nums">78 s</span>. The PID reacts to the measured error, used a little
              more cooling (<span className="font-mono tabular-nums">40%</span>), and did not overshoot.
            </p>
          </div>
        </div>

        {/* Margin architectural note */}
        <aside className="self-start border-l-2 border-navy bg-surface p-5">
          <h3 className="text-xl font-bold text-navy">Why a PID safety layer</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            A learned model can be wrong outside its training data or when a sensor fails. An independent, deterministic
            PID / threshold layer keeps working regardless of the AI and forces{" "}
            <span className="font-mono tabular-nums font-medium text-navy">100%</span> cooling when temperature exceeds
            the safe threshold or a sensor fails. The AI may only optimize inside the limits that this layer enforces.
          </p>
        </aside>
      </div>
    </RailSection>
  );
}

function Limitations() {
  const items = [
    "First-order models, not CFD.",
    "Assumed operating conditions.",
    "Prototype uses LPG, not hydrogen.",
    "Ceramic and PCM layers not built or tested.",
    "AI not yet run on the rig.",
    "PLA/PETG printed model is for display only and not for heat.",
  ];
  return (
    <RailSection id="limitations" index="08" eyebrow="Limitations" title="Limitations" band="pale">
      <ol className="grid divide-y divide-border border-y border-border bg-card sm:grid-cols-2 sm:divide-y-0">
        {items.map((item, idx) => (
          <li
            key={item}
            className="flex items-baseline gap-3 border-b border-border px-5 py-3.5 text-sm sm:odd:border-r"
          >
            <span className="font-mono text-xs font-semibold tabular-nums text-heat">0{idx + 1}</span>
            <span className="text-foreground">{item}</span>
          </li>
        ))}
      </ol>
    </RailSection>
  );
}

function ConclusionAndNovelty() {
  return (
    <RailSection
      id="conclusion"
      index="09–10"
      eyebrow="Conclusion & novelty"
      title="Conclusion"
      band="cloud"
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)]">
        <ol className="divide-y divide-border border-y border-border">
          <li className="py-4 text-sm leading-relaxed">
            <span className="mr-2 font-mono font-semibold tabular-nums text-navy">1)</span>
            In simulation, a vascular heat-load-graded cooling layer lowered the peak wall temperature by{" "}
            <span className="font-mono tabular-nums">566 K</span> versus 24 straight channels (
            <span className="font-mono tabular-nums">1667 K</span> to{" "}
            <span className="font-mono tabular-nums">1101 K</span>) and was comparable to 48 channels, with a higher
            pressure drop.
          </li>
          <li className="py-4 text-sm leading-relaxed">
            <span className="mr-2 font-mono font-semibold tabular-nums text-navy">2)</span>A predictive controller used{" "}
            <span className="font-mono tabular-nums">35%</span> of maximum cooling versus{" "}
            <span className="font-mono tabular-nums">40%</span> for a tuned PID, with a{" "}
            <span className="font-mono tabular-nums">3 °C</span> overshoot; an independent PID safety layer is
            recommended.
          </li>
          <li className="py-4 text-sm leading-relaxed">
            <span className="mr-2 font-mono font-semibold tabular-nums text-navy">3)</span>These are first-order
            simulations; rig validation, CFD, and high-temperature PCM selection are the next steps.
          </li>
        </ol>

        <div id="novelty" className="scroll-mt-32 self-start border-l-2 border-primary bg-surface p-6">
          <p className="eyebrow">10 · Novelty statement</p>
          <blockquote className="mt-3 text-base leading-relaxed text-navy">
            “Hydrogen regenerative cooling, additively manufactured lattice liners, leaf-vein cooling channels and
            machine-learning cooling control each exist separately. AeroTherm&apos;s contribution is their integration:
            a heat-load-graded 3D cooling layer, predictive control with an independent safety layer, and comparison
            data.”
          </blockquote>
        </div>
      </div>
    </RailSection>
  );
}

function FutureWork() {
  const items = [
    "Run the control logic on the rig.",
    "CFD and thermal-structural validation.",
    "Water-flow test of the printed layer.",
    "PCM selection with a suitable melting point.",
  ];
  return (
    <RailSection id="future" index="11" eyebrow="Future work" title="Next steps" band="pale">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.7fr)]">
        <ol className="divide-y divide-border border-y border-border bg-card">
          {items.map((item, idx) => (
            <li key={item} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
              <span className="flex items-baseline gap-3">
                <span className="font-mono text-xs tabular-nums text-silver">0{idx + 1}</span>
                <span>{item}</span>
              </span>
              <Tag kind="planned">Planned</Tag>
            </li>
          ))}
        </ol>
        <p className="self-start border-l-2 border-border pl-4 text-sm text-muted-foreground">
          Flight testing is a long-term vision only.
        </p>
      </div>
    </RailSection>
  );
}

const REFERENCES: { text: string; url: string }[] = [
  {
    text: "Bunker, R.S. Gas Turbine Handbook, section 4.2.1, NETL/US DOE.",
    url: "https://www.netl.doe.gov/File%20Library/Research/Coal/energy%20systems/turbines/handbook/4-2-1.pdf",
  },
  {
    text: "Aircraft cooling-air estimation methods, CEAS Aeronautical Journal (2024).",
    url: "https://link.springer.com/article/10.1007/s13272-024-00776-0",
  },
  {
    text: "NASA, Effects of Thermal Barrier Coatings on Approaches to Turbine Blade Cooling.",
    url: "https://ntrs.nasa.gov/citations/20080002104",
  },
  {
    text: "Yeranee, K., & Rao, Y. (2025). A review of recent research on flow and heat transfer analysis in additively manufactured transpiration cooling for gas turbines. Energies, 18(13), 3282.",
    url: "https://www.mdpi.com/1996-1073/18/13/3282",
  },
  {
    text: "Fan, L., & Khodadadi, J. M. (2011). Thermal conductivity enhancement of phase change materials for thermal energy storage: a review. Renewable and Sustainable Energy Reviews, 15(1), 24-46.",
    url: "https://www.sciencedirect.com/science/article/abs/pii/S1364032110002595",
  },
  {
    text: "Bhattacharya, A., & Majumdar, P. (2024). Artificial intelligence-machine learning algorithms for the simulation of combustion thermal analysis. Heat Transfer Engineering, 45(2), 176-193.",
    url: "https://www.tandfonline.com/doi/abs/10.1080/01457632.2023.2178282",
  },
  {
    text: "Yao, Z., Hu, K., & Li, R. (2019). Enhanced high-temperature thermal fatigue property of aluminum alloy piston with nano PYSZ thermal barrier coatings. Journal of Alloys and Compounds, 790, 466-479.",
    url: "https://www.sciencedirect.com/science/article/abs/pii/S0925838819309909",
  },
  {
    text: "DFG project (closest related German project).",
    url: "https://gepris.dfg.de/project/523792378",
  },
];

function References() {
  return (
    <RailSection id="references" index="12" eyebrow="References" title="References" band="cloud">
      <ol className="divide-y divide-border border-y border-border">
        {REFERENCES.map((r, i) => (
          <li key={r.url} id={`ref-${i + 1}`} className="flex scroll-mt-32 gap-4 py-3.5 text-sm">
            <span className="font-mono text-xs tabular-nums text-navy">[{i + 1}]</span>
            <span>
              {r.text}{" "}
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="break-all text-[#1E6BA5] underline-offset-2 hover:underline"
              >
                {r.url}
              </a>
            </span>
          </li>
        ))}
      </ol>
    </RailSection>
  );
}

function Acknowledgements() {
  return (
    <RailSection
      id="acknowledgements"
      index="13"
      eyebrow="Acknowledgements"
      title="Acknowledgements"
      band="pale"
    >
      <div className="max-w-2xl space-y-2.5 text-sm leading-relaxed text-muted-foreground">
        <p>Grateful to our faculty advisor and supervising engineering mentors for review and safety oversight.</p>
        <p>Thanks to the school workshop and lab staff for fabrication tools and test space.</p>
        <p>Prototype design inspired by the AB Tech Gexpo YouTube channel.</p>
      </div>
    </RailSection>
  );
}
