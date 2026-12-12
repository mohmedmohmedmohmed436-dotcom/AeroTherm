import "dotenv/config";
import express from "express";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  callGemini,
  EXPLAIN_PREFIX,
  MAX_CONTEXT_MESSAGES,
  MAX_MESSAGE_CHARS,
  throttle,
} from "./src/lib/aerotherm-chat.server.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === "production";
const PORT = Number(process.env.PORT) || 3000;

const chatInputSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        text: z.string().min(1).max(4000),
      }),
    )
    .min(1)
    .max(40),
  simulationContext: z.string().max(8000).optional(),
});

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: "64kb" }));

  // Status check without exposing the API key
  app.get("/api/aerotherm-chat/status", (_req, res) => {
    res.json({ configured: Boolean(process.env["GEMINI_API_KEY"]) });
  });

  // Main Gemini-backed AeroTherm Engineering Assistant endpoint
  app.post("/api/aerotherm-chat", async (req, res) => {
    const parsed = chatInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: "invalid",
        message: "Invalid request format. Provide at least one user message.",
      });
      return;
    }

    const apiKey = process.env["GEMINI_API_KEY"];
    if (!apiKey) {
      res.json({
        ok: false,
        error: "not_configured",
        message: "The AI backend is not connected yet: the GEMINI_API_KEY secret is missing.",
      });
      return;
    }

    const data = parsed.data;
    const recent = data.messages.slice(-MAX_CONTEXT_MESSAGES);
    const latest = recent[recent.length - 1];
    if (!latest || latest.role !== "user") {
      res.status(400).json({
        ok: false,
        error: "invalid",
        message: "The last message must come from the user.",
      });
      return;
    }
    if (!data.simulationContext && recent.some((m) => m.role === "user" && m.text.length > MAX_MESSAGE_CHARS)) {
      res.status(400).json({
        ok: false,
        error: "invalid",
        message: `Messages are limited to ${MAX_MESSAGE_CHARS} characters.`,
      });
      return;
    }

    const forwarded = req.headers["x-forwarded-for"];
    const clientIp =
      (typeof req.headers["cf-connecting-ip"] === "string" && req.headers["cf-connecting-ip"]) ||
      (typeof forwarded === "string" ? forwarded.split(",")[0]?.trim() : undefined) ||
      req.ip ||
      "anonymous";

    const gate = throttle(clientIp);
    if (!gate.allowed) {
      res.status(429).json({
        ok: false,
        error: "rate_limited",
        message: `Too many requests. Please wait ${gate.retryInSec} s and retry.`,
      });
      return;
    }

    const turns = data.simulationContext
      ? [{ role: "user" as const, text: EXPLAIN_PREFIX + data.simulationContext }]
      : recent;

    const result = await callGemini(apiKey, turns);
    res.json(result);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === "true" ? false : { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output not found. Run npm run build first.");
      }
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`[AeroTherm] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("[AeroTherm] Failed to start server:", err);
  process.exit(1);
});
