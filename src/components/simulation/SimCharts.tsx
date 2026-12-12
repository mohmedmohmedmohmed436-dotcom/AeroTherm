import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ModeRun, ScenarioSummary } from "@/lib/thermal-model";

const axisTick = { fill: "var(--muted-foreground)", fontSize: 12 };
const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  color: "var(--foreground)",
  fontSize: 12,
};

function LimitLines({ tLimit, tCritical }: { tLimit: number; tCritical: number }) {
  return (
    <>
      <ReferenceLine
        y={tLimit}
        stroke="var(--caution)"
        strokeDasharray="6 4"
        ifOverflow="extendDomain"
        label={{ value: `T_limit ${tLimit} K`, fill: "var(--caution)", fontSize: 11, position: "insideTopLeft" }}
      />
      <ReferenceLine
        y={tCritical}
        stroke="var(--danger)"
        strokeDasharray="2 4"
        ifOverflow="extendDomain"
        label={{ value: `Critical ${tCritical} K`, fill: "var(--danger)", fontSize: 11, position: "insideTopRight" }}
      />
    </>
  );
}

const SCENARIO_COLORS: Record<ScenarioSummary["key"], string> = {
  none: "var(--heat)",
  recommended: "var(--primary)",
  half: "var(--caution)",
};

export function ScenarioChart({
  scenarios,
  tLimit,
  tCritical,
}: {
  scenarios: ScenarioSummary[];
  tLimit: number;
  tCritical: number;
}) {
  const len = Math.max(...scenarios.map((s) => s.trajectory.length), 0);
  const data = Array.from({ length: len }, (_, t) => {
    const row: Record<string, number> = { t };
    for (const s of scenarios) {
      const v = s.trajectory[t];
      if (v !== undefined) row[s.key] = Math.round(v * 10) / 10;
    }
    return row;
  });

  return (
    <div className="h-80 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={280} initialDimension={{ width: 640, height: 320 }}>
        <LineChart data={data} margin={{ top: 16, right: 16, left: 10, bottom: 20 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="t"
            type="number"
            domain={[0, Math.max(1, len - 1)]}
            tick={axisTick}
            stroke="var(--border)"
            label={{
              value: "Time (s)",
              position: "insideBottom",
              offset: -10,
              fill: "var(--muted-foreground)",
              fontSize: 12,
            }}
          />
          <YAxis
            tick={axisTick}
            stroke="var(--border)"
            domain={["auto", "auto"]}
            label={{
              value: "Wall temperature (K)",
              angle: -90,
              position: "insideLeft",
              fill: "var(--muted-foreground)",
              fontSize: 12,
              style: { textAnchor: "middle" },
            }}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(v) => `${v} K`}
            labelFormatter={(l) => `t = ${l} s`}
          />
          <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12 }} />
          <LimitLines tLimit={tLimit} tCritical={tCritical} />
          {scenarios
            .filter((s) => s.trajectory.length > 0)
            .map((s) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={SCENARIO_COLORS[s.key]}
                strokeWidth={2.2}
                dot={false}
                isAnimationActive={false}
              />
            ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const MODE_COLORS: Record<ModeRun["mode"], string> = {
  fixed: "var(--heat)",
  pid: "var(--caution)",
  ai: "var(--primary)",
};

export function ModeCharts({ modes, tLimit, tCritical }: { modes: ModeRun[]; tLimit: number; tCritical: number }) {
  const len = Math.max(...modes.map((m) => m.temps.length), 0);
  const data = Array.from({ length: len }, (_, t) => {
    const row: Record<string, number> = { t };
    for (const m of modes) {
      const temp = m.temps[t];
      const c = m.cooling[t];
      if (temp !== undefined) row[`${m.mode}_T`] = Math.round(temp * 10) / 10;
      if (c !== undefined) row[`${m.mode}_C`] = Math.round(c * 10) / 10;
    }
    return row;
  });

  const xAxis = (
    <XAxis
      dataKey="t"
      type="number"
      domain={[0, Math.max(1, len - 1)]}
      tick={axisTick}
      stroke="var(--border)"
      label={{
        value: "Time (s)",
        position: "insideBottom",
        offset: -10,
        fill: "var(--muted-foreground)",
        fontSize: 12,
      }}
    />
  );

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="min-w-0">
        <p className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">Wall temperature</p>
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240} initialDimension={{ width: 520, height: 288 }}>
            <LineChart data={data} margin={{ top: 16, right: 16, left: 10, bottom: 20 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
              {xAxis}
              <YAxis
                tick={axisTick}
                stroke="var(--border)"
                domain={["auto", "auto"]}
                label={{
                  value: "Wall temperature (K)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "var(--muted-foreground)",
                  fontSize: 12,
                  style: { textAnchor: "middle" },
                }}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v) => `${v} K`}
                labelFormatter={(l) => `t = ${l} s`}
              />
              <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12 }} />
              <LimitLines tLimit={tLimit} tCritical={tCritical} />
              {modes.map((m) => (
                <Line
                  key={m.mode}
                  type="monotone"
                  dataKey={`${m.mode}_T`}
                  name={m.label}
                  stroke={MODE_COLORS[m.mode]}
                  strokeWidth={2.2}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="min-w-0">
        <p className="mb-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">Cooling command</p>
        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240} initialDimension={{ width: 520, height: 288 }}>
            <LineChart data={data} margin={{ top: 16, right: 16, left: 10, bottom: 20 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
              {xAxis}
              <YAxis
                tick={axisTick}
                stroke="var(--border)"
                domain={[0, 100]}
                label={{
                  value: "Cooling (% of max flow)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "var(--muted-foreground)",
                  fontSize: 12,
                  style: { textAnchor: "middle" },
                }}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v) => `${v} %`}
                labelFormatter={(l) => `t = ${l} s`}
              />
              <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12 }} />
              {modes.map((m) => (
                <Line
                  key={m.mode}
                  type="stepAfter"
                  dataKey={`${m.mode}_C`}
                  name={m.label}
                  stroke={MODE_COLORS[m.mode]}
                  strokeWidth={2.2}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
