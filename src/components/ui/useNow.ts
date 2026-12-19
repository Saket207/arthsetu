"use client";

import { useEffect, useState } from "react";

/** The current time, refreshed every `everyMs` while `active`. Null in the server's HTML, where "now" would already be old. */
export function useNow(everyMs: number, active = true): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!active) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick);
    const timer = setInterval(tick, everyMs);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [everyMs, active]);
  return now;
}
