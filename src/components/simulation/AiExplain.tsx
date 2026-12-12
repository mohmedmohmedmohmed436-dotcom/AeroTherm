import { Bot, Loader2, RotateCcw } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useChatStatus } from "@/hooks/use-chat-status";
import { aerothermChat } from "@/lib/aerotherm-chat.client";

/** Sends the current numbers to aerotherm-chat ONLY when the button is clicked. */
export function AiExplain({ buildPayload }: { buildPayload: () => string }) {
  const { configured, loading: statusLoading } = useChatStatus();
  const [state, setState] = useState<
    { kind: "idle" } | { kind: "loading" } | { kind: "error"; message: string } | { kind: "done"; text: string }
  >({ kind: "idle" });

  async function explain() {
    setState({ kind: "loading" });
    try {
      const payload = buildPayload();
      const res = await aerothermChat({
        messages: [{ role: "user", text: "Explain the current AeroTherm simulation result." }],
        simulationContext: payload,
      });
      setState(res.ok ? { kind: "done", text: res.text } : { kind: "error", message: res.message });
    } catch {
      setState({ kind: "error", message: "Network error: the request did not reach the server." });
    }
  }

  if (configured === false) {
    return (
      <Button variant="panel" disabled>
        <Bot /> AI explanation: backend not connected yet
      </Button>
    );
  }

  return (
    <div className="space-y-4">
      <Button variant="hero" onClick={explain} disabled={statusLoading || state.kind === "loading"}>
        {state.kind === "loading" ? <Loader2 className="animate-spin" /> : <Bot />}
        {statusLoading ? "Checking AI backend…" : "Explain Result with AeroTherm AI"}
      </Button>
      {state.kind === "loading" && (
        <div className="panel flex items-center gap-2 p-4 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" /> AeroTherm AI is reading the numbers…
        </div>
      )}
      {state.kind === "error" && (
        <div className="rounded-lg border border-danger/50 bg-danger/10 p-4 text-sm text-danger" role="alert">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest">AI explanation failed</p>
          <p className="mt-1">{state.message}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={explain}>
            <RotateCcw /> Retry
          </Button>
        </div>
      )}
      {state.kind === "done" && (
        <div className="panel p-5">
          <p className="eyebrow">AeroTherm AI explanation</p>
          <p dir="auto" className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">
            {state.text}
          </p>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            AI-generated explanation of the numbers above. The numbers are calculated by the model, not by the AI.
          </p>
        </div>
      )}
    </div>
  );
}
