"use client";

import { type CSSProperties, memo, useEffect, useRef, useState } from "react";
import { InfoButton } from "@/components/ui/InfoButton";
import { watchVisible } from "@/components/ui/motion";
import { useNow } from "@/components/ui/useNow";
import { formatUsd } from "@/lib/format";
import { FixedResponse } from "@/lib/schemas";
import { type ClockTimes, costPerDay, formatDays, waitingAt } from "@/lib/waiting";

const TICK_MS = 200;

type Props = {
  reportId: string;
  monthlySavings: number;
  /** The day the report was made, for people. */
  since: string;
  /** Null until we know if the clock was stopped. It shows zero until then. */
  times: ClockTimes | null;
  onFixed: (fixedAt: number | null) => void;
};

/**
 * Counts the money lost since the report was made, until the team says "we fixed it".
 * Then it counts the money they keep. It stands still while it is not on screen.
 */
export function WaitingClock({ reportId, monthlySavings, since, times, onFixed }: Props) {
  const root = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const now = useNow(TICK_MS, visible && times !== null);

  useEffect(() => (root.current ? watchVisible(root.current, setVisible) : undefined), []);

  const fixed = times !== null && times.fixedAt !== null;
  const { lost, daysLost, kept } = times && now !== null ? waitingAt(monthlySavings, times, now) : { lost: 0, daysLost: 0, kept: 0 };
  const perDay = formatUsd(costPerDay(monthlySavings));

  async function save(next: boolean) {
    setBusy(true);
    setProblem("");
    try {
      const res = await fetch(`/api/reports/${reportId}/fixed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fixed: next }),
        signal: AbortSignal.timeout(10_000),
      });
      const answer = FixedResponse.parse(await res.json());
      if (answer.ok) onFixed(answer.fixedAt === null ? null : Date.parse(answer.fixedAt));
      else setProblem(answer.message);
    } catch {
      setProblem("We could not save this right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section ref={root} id="waiting" className="clock" data-fixed={fixed} aria-labelledby="waiting-title">
      <div className="clock-main">
        <h2 id="waiting-title">{fixed ? "You fixed it. Since then you have kept about" : "Waiting has already cost you about"} <InfoButton topic="waitingClock" /></h2>
        <Counter value={fixed ? kept : lost} />
      </div>
      <div className="clock-side">
        {fixed ? (
          <p>Well done. It took you <b>{formatDays(daysLost)}</b>, and waiting cost about <b>{formatUsd(lost)}</b>. Now you keep about <b>{perDay}</b> every day.</p>
        ) : (
          <p>The clock started on {since}, when this report was made. It grows by about <b>{perDay}</b> every day, until you make the changes.</p>
        )}
        <button type="button" className={fixed ? "clock-undo" : "btn btn-gold"} disabled={busy || !times} onClick={() => void save(!fixed)}>
          {busy ? "Saving…" : fixed ? "Not fixed yet? Start the clock again" : "We fixed it. Stop the clock"}
        </button>
        <p role="status" className="clock-problem">{problem}</p>
      </div>
    </section>
  );
}

/** Above this the cents already move fast, so the two extra small digits are left out. */
const MANY_DOLLARS = 100_000;

/** A mechanical counter. Each digit is a wheel that rolls to its place. */
function Counter({ value }: { value: number }) {
  const digits = value < MANY_DOLLARS ? 4 : 2;
  // Cut, not rounded: a counter must not show money that is not lost yet.
  const cut = Math.floor(value * 10 ** digits) / 10 ** digits;
  const text = `$${cut.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
  const point = text.indexOf(".");
  const style: CSSProperties & { "--letters": number } = { "--letters": text.length };
  return (
    <p className="counter">
      <span className="sr-only">{formatUsd(value)}</span>
      <span className="counter-wheels" aria-hidden="true" style={style}>
        {[...text].map((letter, i) => {
          // Counted from the right, so the cents keep their wheels when the number gets longer.
          const key = text.length - i;
          return /\d/.test(letter) ? <Wheel key={key} digit={Number(letter)} cents={i > point} /> : <span key={key} className="counter-sign">{letter}</span>;
        })}
      </span>
    </p>
  );
}

const Wheel = memo(function Wheel({ digit, cents }: { digit: number; cents: boolean }) {
  return (
    <span className="wheel" data-cents={cents || undefined}>
      <i style={{ transform: `translateY(${digit * -10}%)` }}>{"0\n1\n2\n3\n4\n5\n6\n7\n8\n9"}</i>
    </span>
  );
});
