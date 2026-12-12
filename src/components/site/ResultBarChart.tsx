import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Tag } from "./Labels";

export interface BarDatum {
  name: string;
  value: number;
  highlight?: boolean;
}

export function ResultBarChart({
  title,
  data,
  unit,
  yLabel,
  reference,
  figureCaption,
  baselineTone = "neutral",
}: {
  title: string;
  data: BarDatum[];
  unit: string;
  yLabel: string;
  reference?: { value: number; label: string };
  figureCaption?: string;
  baselineTone?: "heat" | "neutral";
}) {
  const baselineFill = baselineTone === "heat" ? "var(--heat)" : "var(--silver)";

  return (
    <figure className="panel min-w-0 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <figcaption className="font-display text-lg font-bold text-navy">{title}</figcaption>
        <Tag kind="simulation">Computer simulation · not experimental data</Tag>
      </div>
      <div className="mt-4 h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240} initialDimension={{ width: 520, height: 256 }}>
          <BarChart data={data} margin={{ top: 24, right: 12, left: 10, bottom: 8 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} stroke="var(--border)" />
            <YAxis
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              stroke="var(--border)"
              label={{
                value: yLabel,
                angle: -90,
                position: "insideLeft",
                fill: "var(--muted-foreground)",
                fontSize: 12,
                style: { textAnchor: "middle" },
              }}
            />
            <Tooltip
              cursor={{ fill: "var(--surface)", opacity: 0.7 }}
              contentStyle={{
                background: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: 6,
                color: "var(--foreground)",
              }}
              formatter={(v) => [v != null ? `${v} ${unit}` : "—", title]}
            />
            {reference && (
              <ReferenceLine
                y={reference.value}
                stroke="var(--danger)"
                strokeDasharray="6 4"
                label={{ value: reference.label, fill: "var(--danger)", fontSize: 11, position: "insideTopRight" }}
              />
            )}
            <Bar dataKey="value" radius={[3, 3, 0, 0]} maxBarSize={68}>
              {data.map((d) => (
                <Cell
                  key={d.name}
                  fill={d.highlight ? "var(--primary)" : baselineFill}
                  fillOpacity={d.highlight ? 1 : 0.88}
                />
              ))}
              <LabelList
                dataKey="value"
                position="top"
                formatter={(v) => (v != null ? `${v} ${unit}` : "")}
                style={{ fill: "var(--navy)", fontSize: 12, fontFamily: "var(--font-mono)" }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {figureCaption && (
        <p className="mt-3 border-t border-border pt-2 text-xs text-muted-foreground">{figureCaption}</p>
      )}
    </figure>
  );
}
