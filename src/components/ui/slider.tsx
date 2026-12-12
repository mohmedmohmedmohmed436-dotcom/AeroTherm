import { cn } from "@/lib/utils";

export interface SliderProps {
  value: number[];
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  onValueChange: (val: number[]) => void;
  className?: string;
  "aria-label"?: string;
}

export function Slider({
  value,
  min,
  max,
  step = 1,
  disabled,
  onValueChange,
  className,
  "aria-label": ariaLabel,
}: SliderProps) {
  const current = value[0] ?? min;
  const pct = max > min ? Math.min(100, Math.max(0, ((current - min) / (max - min)) * 100)) : 0;

  return (
    <div className={cn("relative flex w-full items-center py-1.5", className)}>
      <div className="pointer-events-none relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full bg-primary transition-all duration-100"
          style={{ width: `${pct}%` }}
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={(e) => onValueChange([Number(e.target.value)])}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <div
        className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-background shadow-sm transition-transform"
        style={{ left: `${pct}%` }}
        aria-hidden
      />
    </div>
  );
}
