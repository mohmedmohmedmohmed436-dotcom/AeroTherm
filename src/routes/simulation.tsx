import { AlertOctagon, ChevronDown, Gauge, Info } from "lucide-react";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";

import { AiExplain } from "@/components/simulation/AiExplain";
import { NumberSlider } from "@/components/simulation/NumberSlider";
import { ModeCharts, ScenarioChart } from "@/components/simulation/SimCharts";
import { Tag } from "@/components/site/Labels";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Switch } from "@/components/ui/switch";
import {
  DEFAULT_ASSUMPTIONS,
  DEFAULT_CONTROL,
  EXPERIMENT_PRESETS,
  defaultCoolantInlet,
  defaultInputs,
  runAllModes,
  runSimulation,
  type Assumptions,
  type ControlAssumptions,
  type EngineType,
  type RiskLevel,
  type SimInputs,
} from "@/lib/thermal-model";
import { cn } from "@/lib/utils";

const ENGINES: { id: EngineType; label: string }[] = [
  { id: "standard", label: "Standard" },
  { id: "hybrid", label: "Hybrid" },
  { id: "hydrogen", label: "Hydrogen" },
];

const fmt = (n: number | null | undefined, digits = 1) =>
  n === null || n === undefined || !Number.isFinite(n) ? "—" : n.toFixed(digits);
const fmtTime = (t: number | null) => (t === null ? "never" : t === 0 ? "already at limit (0 s)" : `${t} s`);

const RISK_STYLES: Record<RiskLevel, { label: string; className: string; code: string }> = {
  green: { label: "GREEN · Normal", className: "border-safe/60 bg-safe/10 text-safe", code: "OK" },
  yellow: { label: "YELLOW · Caution", className: "border-caution/60 bg-caution/10 text-caution", code: "WARN" },
  red: { label: "RED · Warning", className: "border-danger/60 bg-danger/10 text-danger", code: "CRIT" },
};

function parseInitialEngine(raw: string | null): EngineType {
  if (raw === "standard" || raw === "hybrid" || raw === "hydrogen") return raw;
  return "hybrid";
}

export default function SimulationPage() {
  const [searchParams] = useSearchParams();
  const [inputs, setInputs] = useState<SimInputs>(() => defaultInputs(parseInitialEngine(searchParams.get("engine"))));
  const [assumptions, setAssumptions] = useState<Assumptions>(DEFAULT_ASSUMPTIONS);
  const [control, setControl] = useState<ControlAssumptions>(DEFAULT_CONTROL);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const result = useMemo(() => runSimulation(inputs, assumptions), [inputs, assumptions]);
  const modes = useMemo(() => runAllModes(inputs, assumptions, control), [inputs, assumptions, control]);

  const set = <K extends keyof SimInputs>(k: K) => (v: SimInputs[K]) => {
    setActivePreset(null);
    setInputs((p) => ({ ...p, [k]: v }));
  };
  const setA = <K extends keyof Assumptions>(k: K) => (v: number) => setAssumptions((p) => ({ ...p, [k]: v }));
  const setC = <K extends keyof ControlAssumptions>(k: K) => (v: number) => setControl((p) => ({ ...p, [k]: v }));

  const hydrogen = inputs.engine === "hydrogen";
  const flowLabel = hydrogen ? "Recommended hydrogen flow" : "Recommended coolant flow";
  const risk = RISK_STYLES[result.risk];

  const buildPayload = useCallback(
    () =>
      JSON.stringify({
        label: "Simplified engineering simulation model - assumed parameters, not experimental data",
        inputs,
        assumptions: { ...assumptions, criticalThresholdK: result.tCritical },
        outputs: {
          temperatureChangeRate_K_per_s: +fmt(result.rate, 2),
          heatInput_W: +fmt(result.qIn, 0),
          wallHeatCapacity_J_per_K: result.capacity,
          coolingLevelUsedInCalculation_pct: result.effectiveCooling,
          predictedTempNoCooling_K: +fmt(result.predictedNoCooling),
          predictedTempWithCurrentCooling_K: +fmt(result.predictedWithCooling),
          requiredCooling_pct: result.requiredCoolingPct === null ? null : +fmt(result.requiredCoolingPct),
          recommendedFlow_g_per_s: result.mdotReqGs === null ? null : +fmt(result.mdotReqGs, 2),
          maxAvailableFlow_g_per_s: result.mdotMaxGs,
          insufficientCoolingCapacity: result.insufficientCapacity,
          timeToLimitNoCooling_s: result.timeToLimitNoCooling,
          timeToLimitWithCurrentCooling_s: result.timeToLimitWithCooling,
          riskLevel: result.risk,
          hardFailSafeActive: result.failSafe,
          hardFailSafeReasons: result.failSafeReasons,
          scenarios: result.scenarios.map((s) => ({
            scenario: s.label,
            flow_g_per_s: s.mdotGs === null ? null : +fmt(s.mdotGs, 2),
            maxTemp_K: +fmt(s.maxTemp),
            timeToLimit_s: s.timeToLimit,
          })),
          controlModeComparison: modes.map((m) => ({
            mode: m.label,
            meanCooling_pct: +fmt(m.meanCooling),
            maxTemp_K: +fmt(m.maxTemp),
            secondsAtOrAboveLimit: m.secondsAtOrAboveLimit,
          })),
        },
      }),
    [inputs, assumptions, result, modes],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Deterministic browser model</p>
          <h1 className="mt-2 text-4xl font-bold text-navy sm:text-5xl">
            AeroTherm AI Simulation
          </h1>
        </div>
        <Tag kind="planned">Simplified Engineering Simulation Model · Assumed Parameters</Tag>
      </div>
      <p className="mt-4 flex items-start gap-2.5 rounded-lg border border-border bg-surface p-3.5 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" />
        Simulation based on assumed parameters, not experimental data. All numbers on this page are calculated in your
        browser with the deterministic equations listed under Assumptions; no AI or server is used for the physics
        calculations.
      </p>

      {/* Reference Experiments E1–E7 quick selector */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Reference cases:
        </span>
        {EXPERIMENT_PRESETS.map((preset) => (
          <Button
            key={preset.id}
            size="sm"
            variant={activePreset === preset.id ? "selected" : "panel"}
            title={preset.name}
            onClick={() => {
              setActivePreset(preset.id);
              setInputs({
                ...defaultInputs(preset.engine),
                load: preset.load,
                coolingLevel: preset.coolingLevel,
                sensorFault: Boolean(preset.sensorFault),
              });
              setAssumptions(DEFAULT_ASSUMPTIONS);
            }}
          >
            {preset.id}
          </Button>
        ))}
        {activePreset && (
          <span className="ml-1 font-mono text-xs text-primary">
            {EXPERIMENT_PRESETS.find((p) => p.id === activePreset)?.name}
          </span>
        )}
      </div>

      {result.failSafe && (
        <div
          role="alert"
          className="mt-6 flex flex-col gap-2 rounded-lg border-2 border-danger bg-danger/15 p-4 text-danger sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <AlertOctagon className="size-6 shrink-0" />
            <p className="font-display text-lg font-bold tracking-wide">
              HARD FAIL-SAFE OVERRIDE — cooling locked at 100%
            </p>
          </div>
          <p className="font-mono text-xs uppercase tracking-widest">
            {result.failSafeReasons
              .map((r) =>
                r === "sensor-fault"
                  ? "Sensor fault"
                  : `Prediction with requested cooling ≥ critical (${result.tCritical} K)`,
              )
              .join(" · ")}
          </p>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        {/* Inputs */}
        <div className="space-y-6">
          <div className="panel space-y-6 p-5">
            <p className="eyebrow">Inputs</p>
            <div>
              <p className="mb-2 text-sm font-medium">Engine type</p>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Engine type">
                {ENGINES.map((e) => (
                  <Button
                    key={e.id}
                    role="radio"
                    aria-checked={inputs.engine === e.id}
                    variant={inputs.engine === e.id ? "selected" : "panel"}
                    onClick={() => {
                      setActivePreset(null);
                      setInputs((p) => ({ ...p, engine: e.id, coolantInlet: defaultCoolantInlet(e.id) }));
                    }}
                  >
                    {e.label}
                  </Button>
                ))}
              </div>
            </div>
            <NumberSlider
              label="Previous wall temperature"
              unit="K"
              value={inputs.tPrevious}
              onChange={set("tPrevious")}
              min={100}
              max={2000}
            />
            <NumberSlider
              label="Current wall temperature"
              unit="K"
              value={inputs.tCurrent}
              onChange={set("tCurrent")}
              min={100}
              max={2000}
            />
            <NumberSlider
              label="Sample interval"
              unit="s"
              value={inputs.sampleInterval}
              onChange={set("sampleInterval")}
              min={0.1}
              max={60}
              step={0.1}
            />
            <NumberSlider label="Engine load" unit="%" value={inputs.load} onChange={set("load")} min={0} max={100} />
            <NumberSlider
              label="Coolant inlet temperature"
              unit="K"
              value={inputs.coolantInlet}
              onChange={set("coolantInlet")}
              min={20}
              max={900}
              hint={`Default ${defaultCoolantInlet(inputs.engine)} K for ${hydrogen ? "Hydrogen" : "Standard/Hybrid"}.`}
            />
            <NumberSlider
              label="Current cooling level"
              unit="% max"
              value={result.failSafe ? 100 : inputs.coolingLevel}
              onChange={set("coolingLevel")}
              min={0}
              max={100}
              disabled={result.failSafe}
              hint={result.failSafe ? "Locked at 100% by the hard fail-safe." : undefined}
            />
            <NumberSlider
              label="Prediction horizon"
              unit="s"
              value={inputs.horizon}
              onChange={set("horizon")}
              min={1}
              max={600}
            />
            <div className="flex items-center justify-between rounded-md border border-border bg-background/50 p-3">
              <label htmlFor="sensor-fault" className="cursor-pointer text-sm font-medium">
                Simulated sensor fault
              </label>
              <Switch id="sensor-fault" checked={inputs.sensorFault} onCheckedChange={set("sensorFault")} />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setActivePreset(null);
                setInputs(defaultInputs(inputs.engine));
                setAssumptions(DEFAULT_ASSUMPTIONS);
                setControl(DEFAULT_CONTROL);
              }}
            >
              Reset to defaults
            </Button>
          </div>

          <Collapsible className="panel p-5">
            <CollapsibleTrigger className="group flex w-full items-center justify-between">
              <span className="eyebrow">Advanced assumptions</span>
              <ChevronDown className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-5 space-y-4">
              <NumberSlider
                slider={false}
                label="Wall temperature limit T_limit"
                unit="K"
                value={assumptions.tLimit}
                onChange={setA("tLimit")}
                min={300}
                max={3000}
              />
              <NumberSlider
                slider={false}
                label="Critical margin above T_limit"
                unit="K"
                value={assumptions.criticalMargin}
                onChange={setA("criticalMargin")}
                min={0}
                max={500}
                hint={`Critical threshold = ${result.tCritical} K`}
              />
              <NumberSlider
                slider={false}
                label="Peak heat flux at 100% load q_peak"
                unit="MW/m²"
                value={assumptions.qPeak}
                onChange={setA("qPeak")}
                min={0}
                max={20}
                step={0.01}
              />
              <NumberSlider
                slider={false}
                label="Heated area A"
                unit="m²"
                value={assumptions.area}
                onChange={setA("area")}
                min={0.001}
                max={10}
                step={0.001}
              />
              <NumberSlider
                slider={false}
                label="Wall mass"
                unit="kg"
                value={assumptions.wallMass}
                onChange={setA("wallMass")}
                min={0.1}
                max={1000}
                step={0.1}
              />
              <NumberSlider
                slider={false}
                label="Wall specific heat"
                unit="J/kg·K"
                value={assumptions.wallCp}
                onChange={setA("wallCp")}
                min={50}
                max={5000}
              />
              <NumberSlider
                slider={false}
                label="Coolant cp — Hydrogen"
                unit="J/kg·K"
                value={assumptions.cpHydrogen}
                onChange={setA("cpHydrogen")}
                min={100}
                max={50000}
              />
              <NumberSlider
                slider={false}
                label="Coolant cp — Standard/Hybrid"
                unit="J/kg·K"
                value={assumptions.cpStandard}
                onChange={setA("cpStandard")}
                min={100}
                max={50000}
              />
              <NumberSlider
                slider={false}
                label="Heat exchange effectiveness ε"
                unit="–"
                value={assumptions.eps}
                onChange={setA("eps")}
                min={0.01}
                max={1}
                step={0.01}
              />
              <NumberSlider
                slider={false}
                label="Max coolant flow — Hydrogen"
                unit="g/s"
                value={assumptions.mdotMaxHydrogen}
                onChange={setA("mdotMaxHydrogen")}
                min={0.1}
                max={5000}
                step={0.1}
              />
              <NumberSlider
                slider={false}
                label="Max coolant flow — Standard/Hybrid"
                unit="g/s"
                value={assumptions.mdotMaxStandard}
                onChange={setA("mdotMaxStandard")}
                min={0.1}
                max={5000}
                step={0.1}
              />
              <div className="border-t border-border pt-4">
                <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  Control-mode comparison
                </p>
                <div className="space-y-4">
                  <NumberSlider
                    slider={false}
                    label="Controller target below T_limit"
                    unit="K"
                    value={control.targetBelowLimit}
                    onChange={setC("targetBelowLimit")}
                    min={0}
                    max={500}
                    hint={`Set-point = ${assumptions.tLimit - control.targetBelowLimit} K`}
                  />
                  <NumberSlider
                    slider={false}
                    label="PID Kp"
                    unit="%/K"
                    value={control.kp}
                    onChange={setC("kp")}
                    min={0}
                    max={100}
                    step={0.1}
                  />
                  <NumberSlider
                    slider={false}
                    label="PID Ki"
                    unit="%/K·s"
                    value={control.ki}
                    onChange={setC("ki")}
                    min={0}
                    max={10}
                    step={0.01}
                  />
                  <NumberSlider
                    slider={false}
                    label="PID Kd"
                    unit="%·s/K"
                    value={control.kd}
                    onChange={setC("kd")}
                    min={0}
                    max={100}
                    step={0.1}
                  />
                  <NumberSlider
                    slider={false}
                    label="Predictive look-ahead"
                    unit="s"
                    value={control.lookahead}
                    onChange={setC("lookahead")}
                    min={1}
                    max={300}
                  />
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>

        {/* Outputs */}
        <div className="space-y-6">
          <PilotPanel
            risk={result.risk}
            failSafe={result.failSafe}
            sensorFault={inputs.sensorFault}
            cooling={result.effectiveCooling}
            rate={result.rate}
            insufficient={result.insufficientCapacity}
            predicted={result.predictedWithCooling}
            horizon={inputs.horizon}
            tLimit={assumptions.tLimit}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <OutputCard label="Temperature change rate" value={`${fmt(result.rate, 2)} K/s`} />
            <OutputCard
              label={`Predicted temp. without cooling (${inputs.horizon} s)`}
              value={`${fmt(result.predictedNoCooling)} K`}
              tone="heat"
            />
            <OutputCard
              label={`Predicted temp. with current cooling (${result.effectiveCooling}%)`}
              value={`${fmt(result.predictedWithCooling)} K`}
              tone="coolant"
            />
            <OutputCard
              label="Required cooling"
              value={result.requiredCoolingPct === null ? "n/a" : `${fmt(result.requiredCoolingPct)} %`}
              tone={result.insufficientCapacity ? "danger" : undefined}
            >
              {result.insufficientCapacity && (
                <p className="mt-1 text-xs font-semibold text-danger">Insufficient cooling capacity at this load</p>
              )}
              {result.requiredCoolingPct === null && (
                <p className="mt-1 text-xs text-muted-foreground">
                  T_limit must be above the coolant inlet temperature.
                </p>
              )}
            </OutputCard>
            <OutputCard
              label={flowLabel}
              value={result.mdotReqGs === null ? "n/a" : `${fmt(result.mdotReqGs, 2)} g/s`}
            >
              <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                Maximum available: {result.mdotMaxGs} g/s
              </p>
            </OutputCard>
            <OutputCard label="Time to limit" value={fmtTime(result.timeToLimitWithCooling)}>
              <p className="mt-1 text-xs text-muted-foreground">
                With current cooling. Without cooling: {fmtTime(result.timeToLimitNoCooling)}
              </p>
            </OutputCard>
          </div>

          <div className={cn("flex items-center justify-between rounded-md border-2 p-4", risk.className)}>
            <span className="text-xs font-semibold uppercase tracking-wider">Thermal risk status</span>
            <span className="flex items-center gap-2 font-display text-lg font-bold">
              <span className="font-mono text-xs">{risk.code}</span>
              {risk.label}
            </span>
          </div>

          <AssumptionsPanel inputs={inputs} a={assumptions} control={control} result={result} />
        </div>
      </div>

      {/* Scenario comparison */}
      <section className="panel mt-8 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-semibold">Scenario comparison</h2>
          <Tag kind="simulation">Simulation · assumed parameters</Tag>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Wall temperature over the {inputs.horizon} s horizon for no cooling, recommended cooling (ṁ_req), and 50% of
          recommended cooling.
        </p>
        <div className="mt-4">
          <ScenarioChart scenarios={result.scenarios} tLimit={assumptions.tLimit} tCritical={result.tCritical} />
        </div>
        <SummaryTable
          head={["Scenario", "Coolant flow", "Max temperature", "Time to limit"]}
          rows={result.scenarios.map((s) => [
            s.label,
            s.mdotGs === null
              ? "n/a"
              : `${fmt(s.mdotGs, 2)} g/s${s.mdotGs > result.mdotMaxGs ? " (above max available)" : ""}`,
            s.trajectory.length ? `${fmt(s.maxTemp)} K` : "n/a",
            s.trajectory.length ? fmtTime(s.timeToLimit) : "n/a",
          ])}
        />
      </section>

      {/* Control mode comparison */}
      <section className="panel mt-8 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-semibold">Control-mode comparison</h2>
          <Tag kind="simulation">Simulation · assumed parameters</Tag>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          The same wall model under three cooling strategies. Fixed: 100% all the time. PID: reacts to the error from
          the set-point. AI predictive: a model-based look-ahead stand-in that picks the lowest cooling keeping the
          predicted temperature at the set-point (the project&apos;s trained gradient-boosting model does not run in the
          browser). PID and AI predictive share the hard safety rule: at or above T_limit, or on a sensor fault,
          cooling is forced to 100%.
        </p>
        <div className="mt-4">
          <ModeCharts modes={modes} tLimit={assumptions.tLimit} tCritical={result.tCritical} />
        </div>
        <SummaryTable
          head={["Mode", "Mean cooling", "Max temperature", "Time at/above limit", "Safety overrides"]}
          rows={modes.map((m) => [
            m.label,
            `${fmt(m.meanCooling)} %`,
            `${fmt(m.maxTemp)} K`,
            `${m.secondsAtOrAboveLimit} s`,
            m.mode === "fixed" ? "—" : `${m.safetyOverrides} s`,
          ])}
        />
        <p className="mt-3 text-xs text-muted-foreground">
          These live values come from this simplified browser model and are not the project&apos;s reported Python
          controller results.
        </p>
      </section>

      {/* AI explanation */}
      <section className="panel mt-8 p-5">
        <h2 className="text-2xl font-semibold">Explain the result</h2>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">
          Sends the current inputs, assumptions, and calculated outputs to AeroTherm AI only when you click. The AI
          explains the numbers; it never calculates them.
        </p>
        <AiExplain buildPayload={buildPayload} />
      </section>
    </div>
  );
}

function OutputCard({
  label,
  value,
  tone,
  children,
}: {
  label: string;
  value: string;
  tone?: "heat" | "coolant" | "danger";
  children?: ReactNode;
}) {
  return (
    <div className="panel p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 font-mono text-2xl font-semibold tabular-nums",
          tone === "heat" && "text-heat",
          tone === "coolant" && "text-primary",
          tone === "danger" && "text-danger",
        )}
      >
        {value}
      </p>
      {children}
    </div>
  );
}

function PilotPanel(props: {
  risk: RiskLevel;
  failSafe: boolean;
  sensorFault: boolean;
  cooling: number;
  rate: number;
  insufficient: boolean;
  predicted: number;
  horizon: number;
  tLimit: number;
}) {
  const lamps: { label: string; value: string; state: "ok" | "caution" | "warning" | "info" }[] = [
    {
      label: "THERMAL",
      value: props.risk === "green" ? "NORMAL" : props.risk === "yellow" ? "CAUTION" : "WARNING",
      state: props.risk === "green" ? "ok" : props.risk === "yellow" ? "caution" : "warning",
    },
    { label: "FAIL-SAFE", value: props.failSafe ? "ENGAGED" : "ARMED", state: props.failSafe ? "warning" : "ok" },
    { label: "SENSOR", value: props.sensorFault ? "FAULT" : "OK", state: props.sensorFault ? "warning" : "ok" },
    { label: "COOLING CMD", value: `${props.cooling}%`, state: "info" },
    {
      label: "TREND",
      value: `${props.rate > 0 ? "+" : props.rate < 0 ? "-" : ""}${fmt(Math.abs(props.rate), 1)} K/s`,
      state: props.rate > 0 ? "caution" : "ok",
    },
    { label: "CAPACITY", value: props.insufficient ? "INSUFF" : "OK", state: props.insufficient ? "warning" : "ok" },
  ];
  const stateClass = {
    ok: "border-safe/40 bg-card text-safe",
    caution: "border-caution/50 bg-card text-caution",
    warning: "border-danger/60 bg-danger/10 text-danger",
    info: "border-primary/50 bg-card text-navy",
  };
  const message = props.failSafe
    ? "FAIL-SAFE ENGAGED — MAX COOLING COMMANDED"
    : props.risk === "red"
      ? `WALL TEMP ≥ ${props.tLimit} K PREDICTED IN ${props.horizon} s — INCREASE COOLING`
      : props.risk === "yellow"
        ? "APPROACHING WALL LIMIT — MONITOR"
        : "ALL SYSTEMS NORMAL";

  return (
    <div className="rounded-md border border-border bg-surface p-4">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy">
          <Gauge className="size-4 text-primary" /> Pilot status panel
        </p>
        <p className="font-mono text-xs font-semibold tabular-nums text-navy">PRED {fmt(props.predicted, 0)} K</p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {lamps.map((l) => (
          <div key={l.label} className={cn("rounded border px-3 py-2", stateClass[l.state])}>
            <p className="text-[10px] font-semibold tracking-wider text-muted-foreground">{l.label}</p>
            <p className="font-mono text-sm font-semibold tabular-nums">{l.value}</p>
          </div>
        ))}
      </div>
      <p
        className={cn(
          "mt-3 rounded border bg-card px-3 py-2 text-xs font-semibold tracking-wider",
          props.failSafe || props.risk === "red"
            ? "border-danger/70 text-danger"
            : props.risk === "yellow"
              ? "border-caution/60 text-caution"
              : "border-safe/50 text-safe",
        )}
      >
        {message}
      </p>
    </div>
  );
}

function AssumptionsPanel({
  inputs,
  a,
  control,
  result,
}: {
  inputs: SimInputs;
  a: Assumptions;
  control: ControlAssumptions;
  result: ReturnType<typeof runSimulation>;
}) {
  const rows: [string, string][] = [
    ["Wall temperature limit T_limit", `${a.tLimit} K`],
    ["Critical threshold (fail-safe)", `${result.tCritical} K (T_limit + ${a.criticalMargin} K)`],
    ["Peak heat flux at 100% load q_peak", `${a.qPeak} MW/m²`],
    ["Heated area A", `${a.area} m²`],
    ["Wall mass × specific heat", `${a.wallMass} kg × ${a.wallCp} J/kg·K = ${result.capacity} J/K`],
    [
      "Coolant cp (used)",
      `${result.cp} J/kg·K (${inputs.engine === "hydrogen" ? "Hydrogen" : "Standard/Hybrid coolant"})`,
    ],
    ["Heat exchange effectiveness ε", `${a.eps}`],
    ["Maximum coolant flow ṁ_max (used)", `${result.mdotMaxGs} g/s`],
    ["Heat input Q_in = q_peak · load · A", `${fmt(result.qIn, 0)} W`],
    ["Time step", "Euler, 1 s"],
    [
      "Control set-point / Kp / Ki / Kd",
      `${a.tLimit - control.targetBelowLimit} K / ${control.kp} / ${control.ki} / ${control.kd}`,
    ],
    ["Predictive look-ahead", `${control.lookahead} s`],
  ];
  return (
    <div className="panel p-5">
      <p className="eyebrow">Assumptions</p>
      <dl className="mt-3 divide-y divide-border text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="font-mono tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <details className="mt-3 text-xs text-muted-foreground">
        <summary className="cursor-pointer font-medium text-primary">Equations</summary>
        <ul className="mt-2 space-y-1 font-mono">
          <li>dT/dt = (T_current − T_previous) / Δt</li>
          <li>Q_in = q_peak · (load/100) · A</li>
          <li>C = m_wall · cp_wall</li>
          <li>Q_cool = ε · ṁ · cp · (T − T_coolant_in)</li>
          <li>T(t+1) = T(t) + (Q_in − Q_cool) / C</li>
          <li>ṁ_req = Q_in / (ε · cp · (T_limit − T_coolant_in))</li>
          <li>Risk: green &lt; 0.9·T_limit ≤ yellow &lt; T_limit ≤ red</li>
        </ul>
      </details>
    </div>
  );
}

function SummaryTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead className="bg-surface-raised font-mono text-xs uppercase tracking-widest text-muted-foreground">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-2">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-t border-border">
              {r.map((c, i) => (
                <td key={i} className={cn("px-4 py-2", i > 0 && "font-mono tabular-nums")}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
