import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_ASSUMPTIONS,
  DEFAULT_CONTROL,
  EXPERIMENT_PRESETS,
  defaultInputs,
  heatInput,
  requiredFlow,
  riskLevel,
  runControlMode,
  runSimulation,
  simulateWall,
  temperatureRate,
  timeToLimit,
} from "./thermal-model";

function assertCloseTo(actual: number | null | undefined, expected: number, tolerance: number, label: string) {
  assert.ok(typeof actual === "number" && Number.isFinite(actual), `${label}: expected finite number, got ${actual}`);
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: got ${actual.toFixed(4)}, expected ${expected} ± ${tolerance}`,
  );
}

test("measured rate is (T_current - T_previous) / interval", () => {
  assert.equal(temperatureRate(700, 720, 1), 20);
  assert.equal(temperatureRate(700, 720, 4), 5);
  assert.equal(temperatureRate(700, 720, 0), 0);
});

test("heat input at 80% load with 0.8 MW/m² over 0.037 m² is 23,680 W", () => {
  assertCloseTo(heatInput(0.8, 80, 0.037), 23680, 1e-6, "Q_in at 80% load");
});

test("one Euler step with no cooling adds Q_in / C", () => {
  const traj = simulateWall({
    t0: 720,
    qIn: 23680,
    capacity: 2500,
    eps: 0.2,
    mdot: 0,
    cp: 1005,
    tCoolant: 300,
    horizon: 1,
  });
  assertCloseTo(traj[1], 729.472, 1e-6, "T(1) with no cooling");
});

test("required flow for default Hybrid case is ~168.32 g/s (above 150 g/s max)", () => {
  const r = runSimulation(defaultInputs("hybrid"), DEFAULT_ASSUMPTIONS);
  assertCloseTo(r.mdotReqGs, 168.32, 0.1, "Hybrid required flow");
  assertCloseTo(r.requiredCoolingPct, 112.2, 0.1, "Hybrid required cooling %");
  assert.equal(r.insufficientCapacity, true);
});

test("default Hydrogen case uses 150 K inlet and needs ~9.95 g/s (under 15 g/s)", () => {
  const inputs = defaultInputs("hydrogen");
  assert.equal(inputs.coolantInlet, 150);
  const r = runSimulation(inputs, DEFAULT_ASSUMPTIONS);
  assertCloseTo(r.mdotReqGs, 9.95, 0.01, "Hydrogen required flow");
  assertCloseTo(r.requiredCoolingPct, 66.3, 0.1, "Hydrogen required cooling %");
  assert.equal(r.insufficientCapacity, false);
});

test("Hydrogen 80% load scenarios match Python golden numbers", () => {
  const r = runSimulation(defaultInputs("hydrogen"), DEFAULT_ASSUMPTIONS);
  assertCloseTo(r.predictedNoCooling, 1288.32, 0.5, "No cooling at 60 s");
  assert.equal(r.timeToLimitNoCooling, 30);
  const rec = r.scenarios.find((s) => s.key === "recommended")!;
  const half = r.scenarios.find((s) => s.key === "half")!;
  assertCloseTo(rec.trajectory[60], 857.1, 1.0, "Recommended T at 60 s");
  assert.equal(rec.timeToLimit, null);
  assert.equal(half.timeToLimit, 51);
  assertCloseTo(half.trajectory[60], 1041.8, 1.0, "Half recommended T at 60 s");
  assertCloseTo(r.predictedWithCooling, 941.4, 1.0, "Current 50% T at 60 s");
  assert.equal(r.risk, "yellow");
  assert.equal(r.failSafe, false);
});

test("required flow is null when T_limit is not above coolant inlet", () => {
  assert.equal(requiredFlow(1000, 0.2, 1005, 300, 300), null);
});

test("risk thresholds: green < 900 K, yellow 900..999.9 K, red >= 1000 K", () => {
  assert.equal(riskLevel(899.9, 1000), "green");
  assert.equal(riskLevel(900.0, 1000), "yellow");
  assert.equal(riskLevel(999.9, 1000), "yellow");
  assert.equal(riskLevel(1000.0, 1000), "red");
});

test("timeToLimit returns first second reaching T_limit or null", () => {
  assert.equal(timeToLimit([990, 995, 1000, 1010], 1000), 2);
  assert.equal(timeToLimit([900, 950], 1000), null);
});

test("Hard Fail-Safe overrides cooling to 100% on sensor fault", () => {
  const r = runSimulation(
    { ...defaultInputs("hydrogen"), sensorFault: true, coolingLevel: 20 },
    DEFAULT_ASSUMPTIONS,
  );
  assert.equal(r.failSafe, true);
  assert.equal(r.effectiveCooling, 100);
  assert.ok(r.failSafeReasons.includes("sensor-fault"));
});

test("Hard Fail-Safe overrides cooling to 100% when prediction >= T_limit + 50 K", () => {
  const r = runSimulation({ ...defaultInputs("hybrid"), coolingLevel: 0 }, DEFAULT_ASSUMPTIONS);
  assert.ok(r.predictedRequested >= 1050);
  assert.equal(r.failSafe, true);
  assert.equal(r.effectiveCooling, 100);
  assert.ok(r.failSafeReasons.includes("critical-prediction"));
});

test("No Fail-Safe when requested cooling stays below critical threshold", () => {
  const r = runSimulation({ ...defaultInputs("hydrogen"), coolingLevel: 100 }, DEFAULT_ASSUMPTIONS);
  assert.equal(r.failSafe, false);
  assert.equal(r.effectiveCooling, 100);
});

test("Control modes: Fixed=100%, AI & PID obey hard safety rule", () => {
  const fixedRun = runControlMode("fixed", defaultInputs("hydrogen"), DEFAULT_ASSUMPTIONS, DEFAULT_CONTROL);
  assert.equal(fixedRun.meanCooling, 100);

  const aiHot = runControlMode(
    "ai",
    { ...defaultInputs("hydrogen"), tCurrent: 1010, load: 0 },
    DEFAULT_ASSUMPTIONS,
    DEFAULT_CONTROL,
  );
  assert.equal(aiHot.cooling[0], 100);

  const pidFault = runControlMode(
    "pid",
    { ...defaultInputs("hydrogen"), tCurrent: 300, load: 10, sensorFault: true },
    DEFAULT_ASSUMPTIONS,
    DEFAULT_CONTROL,
  );
  assert.equal(pidFault.meanCooling, 100);
});

test("Experiment presets E1–E7 cover 7 cases and E7 triggers sensor-fault fail-safe", () => {
  assert.equal(EXPERIMENT_PRESETS.length, 7);
  const e7 = EXPERIMENT_PRESETS.find((e) => e.id === "E7")!;
  const r = runSimulation(
    {
      ...defaultInputs(e7.engine),
      load: e7.load,
      coolingLevel: e7.coolingLevel,
      sensorFault: Boolean(e7.sensorFault),
    },
    DEFAULT_ASSUMPTIONS,
  );
  assert.equal(r.failSafe, true);
  assert.equal(r.effectiveCooling, 100);
});
