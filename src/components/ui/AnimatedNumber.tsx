"use client";

import { useEffect, useRef, useState } from "react";
import { formatUsd, formatWholeUsd } from "@/lib/format";
import { wantsLessMotion } from "./motion";

const DURATION_MS = 450;

/** Dollars that count up or down to a new value. Screen readers only hear the final number. */
export function AnimatedNumber({ value, whole = false }: { value: number; whole?: boolean }) {
  const format = whole ? formatWholeUsd : formatUsd;
  const text = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  // React writes the first text. After that this component does, without a render per frame.
  const [first] = useState(() => format(value));

  useEffect(() => {
    const from = shown.current;
    if (from === value) return;
    const write = (n: number) => {
      shown.current = n;
      if (text.current) text.current.textContent = format(n);
    };
    if (wantsLessMotion()) return write(value);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(time) {
      const done = Math.min(1, (time - start) / DURATION_MS);
      write(done === 1 ? value : from + (value - from) * (1 - (1 - done) ** 3));
      if (done < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, format]);

  return (
    <>
      <span ref={text} aria-hidden="true">{first}</span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}
