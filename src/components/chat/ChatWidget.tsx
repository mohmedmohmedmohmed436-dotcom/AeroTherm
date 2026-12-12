import { Bot, Loader2, RotateCcw, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useChatStatus } from "@/hooks/use-chat-status";
import { aerothermChat, MAX_CONTEXT_MESSAGES, MAX_MESSAGE_CHARS } from "@/lib/aerotherm-chat.client";
import { cn } from "@/lib/utils";

interface Msg {
  id: number;
  role: "user" | "model";
  text: string;
}

interface ChatError {
  message: string;
}

const SUGGESTIONS = [
  "What are the three layers?",
  "How does the hard fail-safe work?",
  "ما الفرق بين حرارة الغاز وحرارة الجدار؟",
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  const idRef = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const { configured } = useChatStatus();

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, error]);

  async function request(history: Msg[]) {
    setLoading(true);
    setError(null);
    try {
      const res = await aerothermChat({
        messages: history.slice(-MAX_CONTEXT_MESSAGES).map((m) => ({ role: m.role, text: m.text })),
      });
      if (res.ok) {
        setMessages((prev) => [...prev, { id: ++idRef.current, role: "model", text: res.text }]);
      } else {
        setError({ message: res.message });
      }
    } catch {
      setError({ message: "Network error: the request did not reach the server." });
    } finally {
      setLoading(false);
    }
  }

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > MAX_MESSAGE_CHARS || loading) return;
    const next = [...messages, { id: ++idRef.current, role: "user" as const, text: trimmed }];
    setMessages(next);
    setDraft("");
    void request(next);
  }

  const over = draft.length > MAX_MESSAGE_CHARS;
  const notConnected = configured === false;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close AeroTherm AI Assistant" : "Open AeroTherm AI Assistant"}
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-50 flex size-13 cursor-pointer items-center justify-center rounded-full border border-[#3E9BE0] bg-navy text-[#F7FAFD] shadow-md transition-colors duration-150 hover:bg-[#153156]"
      >
        {open ? <X className="size-5" /> : <Bot className="size-5" />}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="AeroTherm AI Assistant"
          className="fixed inset-x-3 bottom-22 z-50 flex max-h-[75vh] flex-col overflow-hidden rounded-lg border border-border bg-card shadow-lg sm:inset-x-auto sm:right-5 sm:w-[400px]"
        >
          <div className="flex items-center justify-between border-b border-[#1D3554] bg-navy px-4 py-3 text-[#F7FAFD]">
            <div>
              <p className="font-display text-lg font-bold tracking-wide text-[#F7FAFD]">AeroTherm AI Assistant</p>
              <p className="text-[11px] text-[#CFE6F7]">
                Engineering guide · English / العربية
              </p>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setError(null);
                  }}
                  className="cursor-pointer rounded px-2 py-1 text-xs text-[#CFE6F7] transition-colors hover:bg-white/10 hover:text-white"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded text-[#CFE6F7] transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Minimize assistant"
                onClick={() => setOpen(false)}
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-background px-4 py-4" aria-live="polite">
            {notConnected && (
              <p className="rounded-md border border-caution/40 bg-caution/10 p-3 text-xs text-caution">
                AI assistant: backend not connected yet. Configure GEMINI_API_KEY in Settings &gt; Secrets.
              </p>
            )}
            {messages.length === 0 && !notConnected && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Ask about the three thermal layers, the predictive controller, the hard fail-safe, or the prototype rig.
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      dir="auto"
                      onClick={() => send(s)}
                      className="cursor-pointer rounded-md border border-border bg-card px-3 py-1.5 text-left text-xs text-navy transition-colors hover:border-primary hover:bg-surface"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  dir="auto"
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap rounded-md px-3 py-2 text-sm leading-relaxed",
                    m.role === "user"
                      ? "bg-navy text-[#F7FAFD]"
                      : "border border-border bg-card text-foreground",
                  )}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-primary" /> AeroTherm AI is thinking…
              </div>
            )}
            {error && (
              <div className="rounded-md border border-danger/50 bg-danger/10 p-3 text-xs text-danger" role="alert">
                <p className="text-xs font-semibold uppercase tracking-wider">Error — no answer</p>
                <p className="mt-1">{error.message}</p>
                <Button size="sm" variant="outline" className="mt-2" onClick={() => void request(messages)}>
                  <RotateCcw /> Retry
                </Button>
              </div>
            )}
          </div>

          <form
            className="border-t border-border bg-surface p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <Textarea
              dir="auto"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(draft);
                }
              }}
              placeholder={notConnected ? "Assistant not connected yet" : "Ask AeroTherm AI…"}
              disabled={notConnected}
              rows={2}
              className="resize-none bg-background"
              aria-label="Message"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className={cn("font-mono text-xs tabular-nums", over ? "text-danger" : "text-muted-foreground")}>
                {draft.length} / {MAX_MESSAGE_CHARS}
              </span>
              <Button
                type="submit"
                size="sm"
                variant="hero"
                disabled={loading || notConnected || over || !draft.trim()}
              >
                <Send /> Send
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
