import { Download } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { STUDIO_MODELS, type StudioModelId } from "./models";
import { ProceduralViewport } from "./ProceduralViewport";

export function ModelStudio() {
  const [activeId, setActiveId] = useState<StudioModelId>(STUDIO_MODELS[0]!.id);
  const model = STUDIO_MODELS.find((m) => m.id === activeId) ?? STUDIO_MODELS[0]!;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Models">
        {STUDIO_MODELS.map((m) => (
          <Button
            key={m.id}
            role="tab"
            aria-selected={m.id === activeId}
            variant={m.id === activeId ? "selected" : "panel"}
            onClick={() => setActiveId(m.id)}
          >
            {m.label}
          </Button>
        ))}
      </div>

      <div className="panel overflow-hidden">
        <ProceduralViewport model={model} />

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-surface px-5 py-3.5">
          <div>
            <p className="font-display text-lg font-bold text-navy">{model.label}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {model.layers.join(" · ")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {model.driveUrl ? (
              <Button asChild variant="hero" size="sm">
                <a href={model.driveUrl} target="_blank" rel="noreferrer">
                  <Download /> Download original file
                </a>
              </Button>
            ) : (
              <span className="font-mono text-xs text-muted-foreground">
                CAD reference: {model.file}
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs font-medium text-muted-foreground">
        Conceptual 3D model placeholder, not to engineering scale. Drag to rotate, scroll or pinch to zoom, use Explode to inspect internal layers.
      </p>

      <div className="divide-y divide-border overflow-hidden rounded-md border border-border bg-card">
        {STUDIO_MODELS.map((m, idx) => (
          <button
            type="button"
            key={m.id}
            onClick={() => setActiveId(m.id)}
            className={cn(
              "grid w-full cursor-pointer grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 px-5 py-4 text-left transition-colors hover:bg-surface",
              m.id === activeId && "bg-surface",
            )}
          >
            <span className="font-mono text-xs tabular-nums text-silver">0{idx + 1}</span>
            <div>
              <p className="font-display text-lg font-bold text-navy">{m.label}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{m.description}</p>
            </div>
            <span className="text-xs font-semibold text-[#1E6BA5]">
              {m.id === activeId ? "Active" : "Inspect"}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
