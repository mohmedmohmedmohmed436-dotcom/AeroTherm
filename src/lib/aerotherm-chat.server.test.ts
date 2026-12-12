import test from "node:test";
import assert from "node:assert/strict";

import {
  resetThrottleForTests,
  throttle,
  SYSTEM_INSTRUCTION,
  GEMINI_MODEL,
  GEMINI_FALLBACK_MODELS,
  GEMINI_TEMPERATURE,
} from "./aerotherm-chat.server";

test("throttle enforces minimum 1s gap and 12 requests per 60s window", () => {
  resetThrottleForTests();
  const base = 1_000_000;

  assert.deepEqual(throttle("client-a", base), { allowed: true });
  const tooSoon = throttle("client-a", base + 500);
  assert.equal(tooSoon.allowed, false);

  for (let i = 1; i < 12; i++) {
    assert.deepEqual(throttle("client-a", base + i * 1500), { allowed: true });
  }

  const thirteenth = throttle("client-a", base + 12 * 1500);
  assert.equal(thirteenth.allowed, false);

  // Separate client is unaffected
  assert.deepEqual(throttle("client-b", base + 12 * 1500), { allowed: true });

  // After 60s window passes, client-a is allowed again
  assert.deepEqual(throttle("client-a", base + 61_000), { allowed: true });
});

test("system instruction, models, and temperature are configured properly", () => {
  assert.equal(GEMINI_MODEL, "gemini-3.1-flash-lite");
  assert.deepEqual([...GEMINI_FALLBACK_MODELS], ["gemini-4-hydrogen"]);
  assert.equal(GEMINI_TEMPERATURE, 0.3);
  assert.ok(SYSTEM_INSTRUCTION.includes("Hard Fail-Safe") || SYSTEM_INSTRUCTION.includes("Fail-Safe"));
  assert.ok(SYSTEM_INSTRUCTION.includes("1400°C–1700°C"));
});
