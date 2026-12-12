import { useEffect, useState } from "react";
import { aerothermChatStatus } from "@/lib/aerotherm-chat.client";

let cachedStatus: { configured: boolean; fetchedAt: number } | null = null;
const STALE_MS = 60_000;

/** configured: true / false once known, undefined while loading. */
export function useChatStatus() {
  const [configured, setConfigured] = useState<boolean | undefined>(() => {
    if (cachedStatus && Date.now() - cachedStatus.fetchedAt < STALE_MS) {
      return cachedStatus.configured;
    }
    return undefined;
  });
  const [loading, setLoading] = useState<boolean>(configured === undefined);

  useEffect(() => {
    if (cachedStatus && Date.now() - cachedStatus.fetchedAt < STALE_MS) {
      setConfigured(cachedStatus.configured);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    aerothermChatStatus().then((res) => {
      if (cancelled) return;
      cachedStatus = { configured: res.configured, fetchedAt: Date.now() };
      setConfigured(res.configured);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { configured, loading };
}
