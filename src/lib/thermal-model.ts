/**
 * AeroTherm simplified lumped wall model.
 * Deterministic, runs in the browser. Equations follow the project brief exactly.
 * Units: temperatures in K, power in W, flow in kg/s internally (g/s for display).
 */

export type EngineType = "standard" | "hybrid" | "hydrogen";
export type RiskLevel = "green" | "yellow" | "red";

export interface SimInputs {
  engine: EngineType;
  tPrevious: number; // K
  tCurrent: number; // K
  sampleInterval: number; // s
  load: number; // %
  coolantInlet: number; // K
  coolingLevel: number; // % of maximum flow
  horizon: number; // s
  sensorFault: boolean;
}

export interface Assumptions {
  tLimit: number; // K
  criticalMargin: number; // K above T_limit
  qPeak: number; // MW/m² at 100% load
  area: number; // m²
  wallMass: number; // kg
  wallCp: number; // J/kg·K
  cpHydrogen: number; // J/kg·K
  cpStandard: number; // J/kg·K (Standard / Hybrid coolant)
  eps: number; // heat-exchange effectiveness
  mdotMaxHydrogen: number; // g/s
  mdotMaxStandard: number; // g/s
}

export const DEFAULT_ASSUMPTIONS: Assumptions = {
  tLimit: 1000,
  criticalMargin: 50,
  qPeak: 0.8,
  area: 0.037,
  wallMass: 5,
  wallCp: 500,
  cpHydrogen: 14000,
  cpStandard: 1005,
  eps: 0.2,
  mdotMaxHydrogen: 15,
  mdotMaxStandard: 150,
};

export interface ExperimentPreset {
  id: string;
  name: string;
  engine: EngineType;
  load: number;
  coolingLevel: number;
  sensorFault?: boolean;
}

/** Fixed reference experiments E1–E7 from aerotherm_engine.py */
export const EXPERIMENT_PRESETS: ExperimentPreset[] = [
  { id: "E1", name: "Hydrogen, 80% load, no cooling", engine: "hydrogen", load: 80, coolingLevel: 0 },
  { id: "E2", name: "Hydrogen, 80% load, 50% of max flow", engine: "hydrogen", load: 80, coolingLevel: 50 },
  { id: "E3", name: "Hydrogen, 80% load, 70% of max flow", engine: "hydrogen", load: 80, coolingLevel: 70 },
  { id: "E4", name: "Hydrogen, 100% load, 70% of max flow", engine: "hydrogen", load: 100, coolingLevel: 70 },
  { id: "E5", name: "Standard, 60% load, 100% of max flow", engine: "standard", load: 60, coolingLevel: 100 },
  { id: "E6", name: "Standard, 80% load, 100% of max flow", engine: "standard", load: 80, coolingLevel: 100 },
  { id: "E7", name: "Hydrogen, 80% load, sensor fault", engine: "hydrogen", load: 80, coolingLevel: 0, sensorFault: true },
];

export function defaultCoolantInlet(engine: EngineType): number {
  return engine === "hydrogen" ? 150 : 300;
}

export function defaultInputs(engine: EngineType = "hybrid"): SimInputs {
  return {
    engine,
    tPrevious: 700,
    tCurrent: 720,
    sampleInterval: 1,
    load: 80,
    coolantInlet: defaultCoolantInlet(engine),
    coolingLevel: 50,
    horizon: 60,
    sensorFault: false,
  };
}

/** 1. Measured rate [K/s] */
export function temperatureRate(tPrevious: number, tCurrent: number, sampleInterval: number) {
  if (!(sampleInterval > 0)) return 0;
  return (tCurrent - tPrevious) / sampleInterval;
}

/** 2. Heat input [W]; qPeak given in MW/m² */
export function heatInput(qPeakMW: number, load: number, area: number) {
  return qPeakMW * 1e6 * (load / 100) * area;
}

/** 3. Wall heat capacity [J/K] */
export function wallCapacity(mass: number, cp: number) {
  return mass * cp;
}

/** 4. Cooling power [W]; mdot in kg/s */
export function coolingPower(eps: number, mdot: number, cp: number, t: number, tCoolant: number) {
  return eps * mdot * cp * (t - tCoolant);
}

export interface WallRun {
  t0: number;
  qIn: number;
  capacity: number;
  eps: number;
  mdot: number; // kg/s
  cp: number;
  tCoolant: number;
  horizon: number; // s
}

/** 5. Euler integration with a 1 s step. Returns T at t = 0..horizon. */
export function simulateWall(run: WallRun): number[] {
  const steps = Math.max(0, Math.round(run.horizon));
  const out: number[] = [run.t0];
  let t = run.t0;
  for (let i = 0; i < steps; i++) {
    t = t + (run.qIn - coolingPower(run.eps, run.mdot, run.cp, t, run.tCoolant)) / run.capacity;
    out.push(t);
  }
  return out;
}

/** 8. Required flow to hold T_limit [kg/s]; null when T_limit <= coolant inlet. */
export function requiredFlow(qIn: number, eps: number, cp: number, tLimit: number, tCoolant: number) {
  const denom = eps * cp * (tLimit - tCoolant);
  if (!(denom > 0)) return null;
  return qIn / denom;
}

/** 9. First second at which T reaches T_limit, or null ("never") within the horizon. */
export function timeToLimit(trajectory: number[], tLimit: number): number | null {
  const idx = trajectory.findIndex((t) => t >= tLimit);
  return idx === -1 ? null : idx;
}

/** 10. Risk from predicted temperature with current cooling. */
export function riskLevel(predicted: number, tLimit: number): RiskLevel {
  if (predicted >= tLimit) return "red";
  if (predicted >= 0.9 * tLimit) return "yellow";
  return "green";
}

export function coolantProps(engine: EngineType, a: Assumptions) {
  const hydrogen = engine === "hydrogen";
  return {
    cp: hydrogen ? a.cpHydrogen : a.cpStandard,
    mdotMaxGs: hydrogen ? a.mdotMaxHydrogen : a.mdotMaxStandard,
  };
}

export type FailSafeReason = "sensor-fault" | "critical-prediction";

export interface ScenarioSummary {
  key: "none" | "recommended" | "half";
  label: string;
  mdotGs: number | null;
  trajectory: number[];
  maxTemp: number;
  timeToLimit: number | null;
}

export interface SimResult {
  rate: number;
  qIn: number;
  capacity: number;
  cp: number;
  mdotMaxGs: number;
  tCritical: number;
  /** Cooling level actually used in the calculation (forced to 100 under fail-safe). */
  effectiveCooling: number;
  failSafe: boolean;
  failSafeReasons: FailSafeReason[];
  noCooling: number[];
  withCooling: number[];
  predictedNoCooling: number;
  predictedWithCooling: number;
  /** Prediction at the horizon with the operator's requested cooling level (before any override). */
  predictedRequested: number;
  mdotReqGs: number | null;
  requiredCoolingPct: number | null;
  insufficientCapacity: boolean;
  timeToLimitNoCooling: number | null;
  timeToLimitWithCooling: number | null;
  risk: RiskLevel;
  scenarios: ScenarioSummary[];
}

const last = (arr: number[]) => arr[arr.length - 1] ?? Number.NaN;

export function runSimulation(inputs: SimInputs, a: Assumptions): SimResult {
  const { cp, mdotMaxGs } = coolantProps(inputs.engine, a);
  const rate = temperatureRate(inputs.tPrevious, inputs.tCurrent, inputs.sampleInterval);
  const qIn = heatInput(a.qPeak, inputs.load, a.area);
  const capacity = wallCapacity(a.wallMass, a.wallCp);
  const tCritical = a.tLimit + a.criticalMargin;
  const mdotMax = mdotMaxGs / 1000;

  const base = {
    t0: inputs.tCurrent,
    qIn,
    capacity,
    eps: a.eps,
    cp,
    tCoolant: inputs.coolantInlet,
    horizon: inputs.horizon,
  };

  // Prediction with the operator's requested cooling, used only to decide the fail-safe.
  const requested = simulateWall({ ...base, mdot: (inputs.coolingLevel / 100) * mdotMax });
  const predictedRequested = last(requested);

  // HARD FAIL-SAFE: plain deterministic rule, independent of any AI.
  const failSafeReasons: FailSafeReason[] = [];
  if (inputs.sensorFault) failSafeReasons.push("sensor-fault");
  if (predictedRequested >= tCritical) failSafeReasons.push("critical-prediction");
  const failSafe = failSafeReasons.length > 0;
  const effectiveCooling = failSafe ? 100 : inputs.coolingLevel;

  const noCooling = simulateWall({ ...base, mdot: 0 });
  const withCooling = failSafe
    ? simulateWall({ ...base, mdot: mdotMax })
    : requested;

  const mdotReq = requiredFlow(qIn, a.eps, cp, a.tLimit, inputs.coolantInlet);
  const mdotReqGs = mdotReq === null ? null : mdotReq * 1000;
  const requiredCoolingPct = mdotReqGs === null || !(mdotMaxGs > 0) ? null : (mdotReqGs / mdotMaxGs) * 100;

  const predictedWithCooling = last(withCooling);

  const scenario = (
    key: ScenarioSummary["key"],
    label: string,
    mdotGs: number | null,
  ): ScenarioSummary => {
    const trajectory = mdotGs === null ? [] : simulateWall({ ...base, mdot: mdotGs / 1000 });
    return {
      key,
      label,
      mdotGs,
      trajectory,
      maxTemp: trajectory.length ? Math.max(...trajectory) : Number.NaN,
      timeToLimit: timeToLimit(trajectory, a.tLimit),
    };
  };

  const scenarios: ScenarioSummary[] = [
    scenario("none", "No cooling", 0),
    scenario("recommended", "Recommended cooling", mdotReqGs),
    scenario("half", "50% of recommended", mdotReqGs === null ? null : mdotReqGs / 2),
  ];

  return {
    rate,
    qIn,
    capacity,
    cp,
    mdotMaxGs,
    tCritical,
    effectiveCooling,
    failSafe,
    failSafeReasons,
    noCooling,
    withCooling,
    predictedNoCooling: last(noCooling),
    predictedWithCooling,
    predictedRequested,
    mdotReqGs,
    requiredCoolingPct,
    insufficientCapacity: requiredCoolingPct !== null && requiredCoolingPct > 100,
    timeToLimitNoCooling: timeToLimit(noCooling, a.tLimit),
    timeToLimitWithCooling: timeToLimit(withCooling, a.tLimit),
    risk: riskLevel(predictedWithCooling, a.tLimit),
    scenarios,
  };
}

/* ------------------------------------------------------------------ */
/* Control-mode comparison: Fixed 100%, PID, AI predictive (stand-in) */
/* ------------------------------------------------------------------ */

export type ControlMode = "fixed" | "pid" | "ai";

export interface ControlAssumptions {
  targetBelowLimit: number; // K below T_limit for the controller set-point
  kp: number; // % per K
  ki: number; // % per K·s
  kd: number; // % per K/s
  lookahead: number; // s, predictive controller look-ahead
}

export const DEFAULT_CONTROL: ControlAssumptions = {
  targetBelowLimit: 50,
  kp: 2,
  ki: 0.05,
  kd: 0,
  lookahead: 30,
};

export interface ModeRun {
  mode: ControlMode;
  label: string;
  temps: number[]; // t = 0..horizon
  cooling: number[]; // % commanded during each second, t = 0..horizon
  meanCooling: number;
  maxTemp: number;
  secondsAtOrAboveLimit: number;
  timeToLimit: number | null;
  safetyOverrides: number; // seconds where the hard safety rule forced 100%
}

export const MODE_LABELS: Record<ControlMode, string> = {
  fixed: "Fixed 100%",
  pid: "PID",
  ai: "AI predictive",
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Hard safety rule shared by PID and AI modes: plain code, independent of the controller. */
export function hardSafetyRule(t: number, tLimit: number, sensorFault: boolean) {
  return sensorFault || t >= tLimit;
}

export function runControlMode(
  mode: ControlMode,
  inputs: SimInputs,
  a: Assumptions,
  ctrl: ControlAssumptions,
): ModeRun {
  const { cp, mdotMaxGs } = coolantProps(inputs.engine, a);
  const mdotMax = mdotMaxGs / 1000;
  const qIn = heatInput(a.qPeak, inputs.load, a.area);
  const capacity = wallCapacity(a.wallMass, a.wallCp);
  const target = a.tLimit - ctrl.targetBelowLimit;
  const steps = Math.max(0, Math.round(inputs.horizon));

  const step = (t: number, pct: number) =>
    t + (qIn - coolingPower(a.eps, (pct / 100) * mdotMax, cp, t, inputs.coolantInlet)) / capacity;

  const predictAhead = (t0: number, pct: number) => {
    let t = t0;
    for (let i = 0; i < Math.max(1, Math.round(ctrl.lookahead)); i++) t = step(t, pct);
    return t;
  };

  const temps: number[] = [inputs.tCurrent];
  const cooling: number[] = [];
  let integral = 0;
  let prevErr: number | null = null;
  let overrides = 0;

  for (let i = 0; i < steps; i++) {
    const t = temps[i] ?? inputs.tCurrent;
    let u: number;
    if (mode === "fixed") {
      u = 100;
    } else if (mode === "pid") {
      const err = t - target;
      const deriv = prevErr === null ? 0 : err - prevErr;
      const raw = ctrl.kp * err + ctrl.ki * (integral + err) + ctrl.kd * deriv;
      // conditional integration (anti-windup)
      if (raw > 0 && raw < 100) integral += err;
      prevErr = err;
      u = clamp(raw, 0, 100);
    } else {
      // Model-based look-ahead: lowest cooling that keeps the predicted temperature at the target.
      if (predictAhead(t, 100) > target) {
        u = 100;
      } else {
        let lo = 0;
        let hi = 100;
        for (let k = 0; k < 12; k++) {
          const mid = (lo + hi) / 2;
          if (predictAhead(t, mid) > target) lo = mid;
          else hi = mid;
        }
        u = hi;
      }
    }
    if (mode !== "fixed" && hardSafetyRule(t, a.tLimit, inputs.sensorFault)) {
      if (u < 100) overrides++;
      u = 100;
    }
    cooling.push(u);
    temps.push(step(t, u));
  }
  cooling.push(cooling[cooling.length - 1] ?? (mode === "fixed" ? 100 : 0));

  const commanded = cooling.slice(0, steps);
  return {
    mode,
    label: MODE_LABELS[mode],
    temps,
    cooling,
    meanCooling: commanded.length ? commanded.reduce((s, v) => s + v, 0) / commanded.length : 0,
    maxTemp: Math.max(...temps),
    secondsAtOrAboveLimit: temps.slice(1).filter((t) => t >= a.tLimit).length,
    timeToLimit: timeToLimit(temps, a.tLimit),
    safetyOverrides: overrides,
  };
}

export function runAllModes(inputs: SimInputs, a: Assumptions, ctrl: ControlAssumptions) {
  return (["fixed", "pid", "ai"] as const).map((m) => runControlMode(m, inputs, a, ctrl));
}
