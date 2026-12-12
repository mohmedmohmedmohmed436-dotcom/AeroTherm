// Server-only helpers for the aerotherm-chat backend (Google Gemini via @google/genai).
import { GoogleGenAI } from "@google/genai";

export const GEMINI_MODEL = "gemini-3.1-flash-lite";
export const GEMINI_FALLBACK_MODELS = ["gemini-4-hydrogen"] as const;
export const GEMINI_TEMPERATURE = 0.3;

export const MAX_MESSAGE_CHARS = 1000;
export const MAX_CONTEXT_MESSAGES = 10;

export const SYSTEM_INSTRUCTION =
  "You are the AeroTherm Engineering Assistant, a specialized AI technical guide for the AeroTherm integrated aircraft thermal protection and predictive cooling system. Knowledge base: (1) Protects Standard, Hybrid, and Hydrogen engines from 1400°C–1700°C combustion heat via a Triple-Layer Architecture + AI Predictive Control. (2) Layer 1: Self-Healing Nano-Ceramic TBC with MoSi2 particles that oxidize into a glassy silica layer to seal micro-cracks. (3) Layer 2: Bio-Inspired 3D Vascular/Lattice Cooling with branching tapered channels denser in high-heat zones; uses Hydrogen as regenerative coolant in Hydrogen engines. (4) Layer 3: Phase Change Materials (PCM) absorbing latent heat to buffer thermal spikes. (5) Hybrid System cools the electric motor/generator via 3D Lattice + PCM. (6) Predictive AI forecasts wall temperature seconds ahead from thermocouple rates and load to optimize cooling flow. (7) Mandatory Safety Rule: AI NEVER operates alone; an independent hardware/PID Fail-Safe overrides AI to 100% cooling if temperature exceeds safe thresholds or a sensor/connection fails. (8) Prototype Test Rig (metal chamber, copper coil, K-Type Thermocouple + MAX6675, Arduino) proves control logic safely at low cost, while 1700°C/liquid hydrogen conditions are modeled via simulation. Rules: Match user language (Arabic/English), distinguish combustion gas temp from wall temp, ask for missing operating conditions before quantitative estimates, and NEVER invent lab results or claim the concept is completely unprecedented.";

export const EXPLAIN_PREFIX =
  "Explain the following AeroTherm simulation result in plain engineering language. The numbers were calculated by a deterministic simplified lumped thermal model running in the browser with assumed parameters (not experimental data). Do NOT recalculate, change or add numbers; only explain what the given numbers mean, why the risk level and any fail-safe state follow from them, and which assumptions matter most. Keep it under 250 words.\n\nSimulation data (JSON):\n";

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

// Basic per-client throttling (per server instance): 12 requests / 60 s, min 1 s apart.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 12;
const MIN_GAP_MS = 1_000;
const hits = new Map<string, number[]>();

export function throttle(clientId: string, now = Date.now()): { allowed: true } | { allowed: false; retryInSec: number } {
  const recent = (hits.get(clientId) ?? []).filter((t) => now - t < WINDOW_MS);
  const lastHit = recent[recent.length - 1];
  if (lastHit !== undefined && now - lastHit < MIN_GAP_MS) {
    return { allowed: false, retryInSec: Math.max(1, Math.ceil((MIN_GAP_MS - (now - lastHit)) / 1000)) };
  }
  if (recent.length >= MAX_PER_WINDOW) {
    const oldest = recent[0] ?? now;
    return { allowed: false, retryInSec: Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000)) };
  }
  recent.push(now);
  hits.set(clientId, recent);
  if (hits.size > 5000) hits.clear();
  return { allowed: true };
}

export function resetThrottleForTests() {
  hits.clear();
}

export interface GeminiTurn {
  role: "user" | "model";
  text: string;
}

export async function callGemini(apiKey: string, turns: GeminiTurn[]): Promise<ChatResult> {
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  const modelsToTry = [GEMINI_MODEL, ...GEMINI_FALLBACK_MODELS];
  let lastError: unknown = null;

  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i]!;
    try {
      const response = await ai.models.generateContent({
        model,
        contents: turns.map((t) => ({
          role: t.role,
          parts: [{ text: t.text }],
        })),
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: GEMINI_TEMPERATURE,
        },
      });

      const text = (response.text ?? "").trim();
      if (!text) {
        const finishReason = response.candidates?.[0]?.finishReason;
        if (finishReason === "SAFETY") {
          return { ok: false, error: "blocked", message: "The AI service declined to answer this message." };
        }
        return { ok: false, error: "api", message: "The AI service returned an empty answer. Please retry." };
      }

      return { ok: true, text, model };
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const message = err instanceof Error ? err.message : String(err);
      const retryable = status === 404 || status === 503 || message.includes("UNAVAILABLE");
      if (retryable && i < modelsToTry.length - 1) {
        continue;
      }
      break;
    }
  }

  const message = lastError instanceof Error ? lastError.message : String(lastError);
  const status = (lastError as { status?: number })?.status;
  console.error("[aerotherm-chat] Gemini error", status, message.slice(0, 500));

  if (status === 429 || message.includes("RESOURCE_EXHAUSTED")) {
    return { ok: false, error: "quota", message: "The AI quota has been exceeded. Please wait a little and retry." };
  }
  if ((status === 400 && message.includes("API_KEY_INVALID")) || status === 401 || status === 403) {
    return {
      ok: false,
      error: "api",
      message: "The AI service rejected the configured API key. Please check GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (status === 404) {
    return { ok: false, error: "api", message: `The AI model "${GEMINI_MODEL}" was not found.` };
  }
  if (message.includes("fetch failed") || message.includes("ECONNREFUSED") || message.includes("ETIMEDOUT")) {
    return { ok: false, error: "network", message: "Could not reach the AI service. Check your connection and retry." };
  }
  return {
    ok: false,
    error: "api",
    message: `The AI service returned an error${status ? ` (HTTP ${status})` : ""}. Please retry.`,
  };
}
