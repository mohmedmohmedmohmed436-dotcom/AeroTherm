import { useEffect, useId, useState } from "react";

import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export function NumberSlider({
  label,
  unit,
  value,
  onChange,
  min,
  max,
  step = 1,
  disabled,
  hint,
  slider = true,
}: {
  label: string;
  unit: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  hint?: string;
  slider?: boolean;
}) {
  const id = useId();
  const [text, setText] = useState(String(value));
  useEffect(() => {
    setText(String(value));
  }, [value]);

  function commit(raw: string) {
    const n = Number(raw);
    if (raw.trim() === "" || !Number.isFinite(n)) {
      setText(String(value));
      return;
    }
    const clamped = Math.min(max, Math.max(min, n));
    onChange(clamped);
    setText(String(clamped));
  }

  return (
    <div className={cn("space-y-2", disabled && "opacity-60")}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <Input
            id={id}
            type="number"
            inputMode="decimal"
            value={text}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            onChange={(e) => {
              setText(e.target.value);
              const n = Number(e.target.value);
              if (e.target.value.trim() !== "" && Number.isFinite(n) && n >= min && n <= max) onChange(n);
            }}
            onBlur={(e) => commit(e.target.value)}
            className="h-8 w-24 bg-background text-right font-mono text-sm tabular-nums"
          />
          <span className="w-14 font-mono text-xs text-muted-foreground">{unit}</span>
        </div>
      </div>
      {slider && (
        <Slider
          value={[Math.min(max, Math.max(min, value))]}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onValueChange={(v) => v[0] !== undefined && onChange(v[0])}
          aria-label={label}
        />
      )}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
