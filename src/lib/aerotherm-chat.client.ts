export const MAX_MESSAGE_CHARS = 1000;
export const MAX_CONTEXT_MESSAGES = 10;

export type ChatErrorKind =
  | "not_configured"
  | "rate_limited"
  | "quota"
  | "network"
  | "api"
  | "invalid"
  | "blocked";

export type ChatResult =
  | { ok: true; text: string; model: string }
  | { ok: false; error: ChatErrorKind; message: string };

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

export interface ChatRequestPayload {
  messages: ChatTurn[];
  simulationContext?: string;
}

export async function aerothermChat(payload: ChatRequestPayload): Promise<ChatResult> {
  try {
    const res = await fetch("/api/aerotherm-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => null)) as ChatResult | null;
    if (data && typeof data.ok === "boolean") return data;
    return {
      ok: false,
      error: "api",
      message: `Unexpected server response (HTTP ${res.status}).`,
    };
  } catch {
    return {
      ok: false,
      error: "network",
      message: "Network error: the request did not reach the server.",
    };
  }
}

export async function aerothermChatStatus(): Promise<{ configured: boolean }> {
  try {
    const res = await fetch("/api/aerotherm-chat/status");
    if (!res.ok) return { configured: false };
    const data = (await res.json()) as { configured?: boolean };
    return { configured: Boolean(data.configured) };
  } catch {
    return { configured: false };
  }
}
